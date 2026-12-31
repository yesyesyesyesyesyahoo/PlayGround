// Guards the Field Wiki Weapons tab: every weapon in the live catalog must
// have a dossier, a player-facing fire mode and complete stats, with no leak of
// the engine's internal fireType tokens as fire-mode labels.
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(resolve(root, 'index.html'), 'utf8')
const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1]
if (!source) throw new Error('Module script not found in index.html')

function between(start, end) {
  const from = source.indexOf(start)
  const to = source.indexOf(end, from + start.length)
  if (from < 0 || to < 0) throw new Error(`Could not extract block: ${start}`)
  return source.slice(from, to)
}

const specs = source.match(/const weaponSpecs=\{([\s\S]*?)\n\};/)?.[1]
if (!specs) throw new Error('weaponSpecs table not found')
const wikiData = between('const WIKI_WEAPON_ACTIONS=', 'const wikiModal=')
const actionFn = between('function wikiWeaponAction(type){', 'function wikiWeaponFoundIn(type){')
const statFns = between('function wikiWeaponSpread(spec){', 'function renderWikiWeaponFilters(){')
const knifeDamage = source.match(/const KNIFE_DAMAGE=\{([^\n]*)\};/)?.[0]
if (!knifeDamage) throw new Error('KNIFE_DAMAGE table not found')

const context = vm.createContext({})
vm.runInContext(`const weaponSpecs={${specs}\n};`, context)
vm.runInContext(knifeDamage, context)
const specialsBody = source.match(/const WEAPON_SPECIALS=\{([\s\S]*?)\n\};/)?.[1]
if (!specialsBody) throw new Error('WEAPON_SPECIALS table not found')
const overridesLine = source.match(/const MODE_SPECIAL_OVERRIDES=(\{[^\n]*\});/)?.[1]
if (!overridesLine) throw new Error('MODE_SPECIAL_OVERRIDES table not found')
vm.runInContext(`const WEAPON_SPECIALS={${specialsBody}\n};`, context)
vm.runInContext(`const MODE_SPECIAL_OVERRIDES=${overridesLine};`, context)
vm.runInContext(wikiData, context)
vm.runInContext(actionFn, context)
vm.runInContext(statFns, context)

const enemyBlock = source.match(/const WIKI_ENEMIES=\[([\s\S]*?)\n\];/)?.[1]
if (!enemyBlock) throw new Error('WIKI_ENEMIES table not found')
const enemyIds = [...enemyBlock.matchAll(/^\s*id:'([^']+)'/gm)].map(match => match[1])

// Run the live catalog ordering against the extracted era loadouts and the
// WIKI_ENEMIES sequence so the roster order cannot drift from either table.
const orderContext = vm.createContext({})
const archetypes = source.match(/const archetypes=\{([\s\S]*?)\n\};/)?.[1]
if (!archetypes) throw new Error('archetypes table not found')
vm.runInContext(`const archetypes={${archetypes}\n};`, orderContext)
for (const name of ['TUNDRA', 'DUNGEON', 'FIELDS', 'DESERT', 'TRENCHES', 'ISLAND', 'BUILDING', 'SPACE']) {
  const body = source.match(new RegExp(`const ${name}_LOADOUT=\\{([\\s\\S]*?)\\n\\};`))?.[1]
  if (!body) throw new Error(`${name}_LOADOUT table not found`)
  vm.runInContext(`const ${name}_LOADOUT={${body}\n};`, orderContext)
}
vm.runInContext(`
  const JUNGLE_LOADOUT = Object.fromEntries(Object.keys(archetypes).map(type => [type, { drop: archetypes[type].drop }]));
  const MODE_LOADOUTS = { 1: TUNDRA_LOADOUT, 2: DUNGEON_LOADOUT, 3: FIELDS_LOADOUT, 4: DESERT_LOADOUT, 5: TRENCHES_LOADOUT, 6: ISLAND_LOADOUT, 7: JUNGLE_LOADOUT, 8: BUILDING_LOADOUT, 9: SPACE_LOADOUT };
  const WIKI_MODE_LABELS = { 1: 'TUNDRA', 2: 'DUNGEON', 3: 'FIELDS', 4: 'DESERT', 5: 'TRENCHES', 6: 'ISLAND', 7: 'JUNGLE', 8: 'BUILDING', 9: 'SPACE' };
  const WIKI_ENEMIES = ${JSON.stringify(enemyIds.map(id => ({ id })))};
  let wikiWeaponCatalogCache = null;
`, orderContext)
vm.runInContext(`const WEAPON_SPECIALS={${specialsBody}\n};`, orderContext)
vm.runInContext(`const MODE_SPECIAL_OVERRIDES=${overridesLine};`, orderContext)
vm.runInContext(`const weaponSpecs={${specs}\n};`, orderContext)
vm.runInContext(knifeDamage, orderContext)
vm.runInContext(wikiData, orderContext)
vm.runInContext(between('const WIKI_WEAPON_ERA_ORDER=', 'function wikiWeaponAction(type){'), orderContext)
vm.runInContext(actionFn, orderContext)
vm.runInContext(between('function wikiWeaponFoundIn(type){', 'function wikiWeaponSpread(spec){'), orderContext)
const orderedCatalog = vm.runInContext(`wikiWeaponCatalog().map(item => ({ id: item.id, special: item.special, foundIn: item.foundIn }))`, orderContext)
const orderedIds = orderedCatalog.map(item => item.id)
const orderedById = new Map(orderedCatalog.map(item => [item.id, item]))

const EXPECTED_WEAPON_GROUPS = [
  // Tundra: starter, then Scout, Ranger, Sapper, Assault, Heavy, Breacher, Infantry, Sniper, Medic, Officer.
  ['knife', 'slingshot', 'blowdart', 'handaxe', 'tomahawk', 'rock', 'spear', 'club', 'shortbow', 'dart', 'woodensword'],
  ['falchion', 'crossbow', 'battleaxe', 'pike', 'longsword', 'javelin', 'sword', 'longbow', 'dagger', 'halberd'],
  ['carbine', 'musket', 'axe', 'musketoon', 'nockgun', 'blunderbuss', 'musketbayonet', 'rifle', 'briquet', 'flintlock'],
  ['derringer', 'coltcarbine', 'winchester', 'tabatiere', 'steyr1912', 'madsen', 'dbwild', 'martini', 'sharps', 'c96', 'adams'],
  ['m1911', 'rsc1917', 'trenchgun', 'mp18', 'chauchat', 'dbshotgun', 'lebel', 'springfield', 'smle', 'webley'],
  // Island shares the Trenches roster and swaps in its own period arms.
  ['kolibri', 'tt33', 'svt40', 'mp40', 'm1a1', 'mg34', 'winchester1912', 'm1garand', 'kar98k', 'delisle', 'luger'],
  // Jungle carries the former Island roster.
  ['deserteagle', 'sks', 'famas', 'mp5', 'm60', 'm1014', 'ak47', 'steyrscout', 'uzi', 'python'],
  ['glock', 'dragunov', 'ump45', 'p90', 'm249', 'aa12', 'm4', 'awm', 'mac10', 'sw500'],
  ['lightpistol', 'technosniper', 'steelgun', 'electrozapper', 'plasmacannon', 'pulsemachine', 'laserrifle', 'railgun', 'syringegun', 'goldenrevolver'],
  ['fists', 'bat', 'rapier', 'revolver']
]
const expectedOrder = EXPECTED_WEAPON_GROUPS.flat()
const orderIssues = []
if (orderedIds.length !== expectedOrder.length) orderIssues.push(`expected ${expectedOrder.length} ordered weapons, got ${orderedIds.length}`)
for (let i = 0; i < Math.max(orderedIds.length, expectedOrder.length); i++) {
  if (orderedIds[i] !== expectedOrder[i]) {
    orderIssues.push(`position ${i + 1}: got ${orderedIds[i] ?? '(none)'}, expected ${expectedOrder[i] ?? '(none)'}`)
    if (orderIssues.length >= 5) break
  }
}

const report = vm.runInContext(`(() => {
  const ids = Object.keys(weaponSpecs);
  const items = ids.map(id => {
    const action = wikiWeaponAction(id);
    const meta = WIKI_WEAPON_FILES[id] || null;
    const stats = wikiWeaponStats({ id, action });
    return { id, action, meta, stats };
  });
  return {
    ids,
    items,
    order: [...WIKI_WEAPON_ACTION_ORDER],
    labels: Object.entries(WIKI_WEAPON_ACTIONS).map(([key, value]) => [key, value.label]),
    extraFiles: Object.keys(WIKI_WEAPON_FILES).filter(id => !weaponSpecs[id])
  };
})()`, context)

const ALLOWED_LABELS = ['Melee', 'Semi-auto', 'Single-shot', 'Full-auto', 'Manual action', 'Charge & release']
const EXPECTED_ORDER = ['melee', 'semi', 'single', 'full', 'manual', 'charge']
const RAW_TOKENS = new Set(['throwable', 'bolt', 'knife'])
const EXPECTED = {
  railgun: ['Charge & release', 'Charged shot'],
  adams: ['Manual action', 'Single-action revolver'],
  crossbow: ['Manual action', 'Crossbow'],
  blowdart: ['Semi-auto', 'One dart per puff'],
  slingshot: ['Charge & release', 'Sling shot'],
  shortbow: ['Charge & release', 'Drawn bow'],
  longbow: ['Charge & release', 'Drawn bow'],
  javelin: ['Charge & release', 'Thrown spear'],
  tomahawk: ['Charge & release', 'Thrown axe'],
  dart: ['Charge & release', 'Thrown dart'],
  awm: ['Manual action', 'Bolt-action'],
  steyrscout: ['Manual action', 'Bolt-action'],
  springfield: ['Manual action', 'Bolt-action'],
  lebel: ['Manual action', 'Bolt-action'],
  kar98k: ['Manual action', 'Bolt-action'],
  smle: ['Manual action', 'Bolt-action'],
  delisle: ['Manual action', 'Bolt-action'],
  trenchgun: ['Manual action', 'Pump-action'],
  winchester1912: ['Manual action', 'Pump-action'],
  coltcarbine: ['Manual action', 'Revolving cylinder'],
  winchester: ['Manual action', 'Lever-action'],
  tabatiere: ['Manual action', 'Breech-loading'],
  martini: ['Manual action', 'Falling-block'],
  sharps: ['Manual action', 'Falling-block'],
  musket: ['Single-shot', 'Single-round feed'],
  flintlock: ['Single-shot', 'Single-round feed'],
  glock: ['Semi-auto', 'One shot per press'],
  mp5: ['Full-auto', 'Hold to keep firing'],
  fists: ['Melee', 'Close-range swing'],
  knife: ['Melee', 'Close-range swing']
}

const issues = [...orderIssues]
const fail = message => issues.push(message)
const byId = new Map(report.items.map(item => [item.id, item]))

if (JSON.stringify(report.order) !== JSON.stringify(EXPECTED_ORDER)) fail(`action order: ${report.order.join(',')}`)
const labelMap = new Map(report.labels)
for (const key of EXPECTED_ORDER) {
  if (!ALLOWED_LABELS.includes(labelMap.get(key))) fail(`bad action label for ${key}: ${labelMap.get(key)}`)
}
const labels = new Set(report.labels.map(([, label]) => label))
for (const label of ALLOWED_LABELS) if (!labels.has(label)) fail(`missing action label: ${label}`)
for (const id of report.extraFiles) fail(`WIKI_WEAPON_FILES has stale weapon: ${id}`)

const counts = {}
for (const item of report.items) {
  const { id, action, meta, stats } = item
  counts[action.label] = (counts[action.label] || 0) + 1
  if (!EXPECTED_ORDER.includes(action.key)) fail(`${id}: unknown action key ${action.key}`)
  if (!ALLOWED_LABELS.includes(action.label)) fail(`${id}: non-player-facing label ${action.label}`)
  if (RAW_TOKENS.has(String(action.label).toLowerCase())) fail(`${id}: raw engine label ${action.label}`)
  if (!action.detail || RAW_TOKENS.has(String(action.detail).toLowerCase())) fail(`${id}: bad action detail ${action.detail}`)
  if (!meta || !meta.kind || !meta.note) fail(`${id}: missing weapon dossier`)
  if (!Array.isArray(stats) || stats.length !== 4) fail(`${id}: expected 4 stats, got ${stats?.length}`)
  for (const stat of stats || []) {
    if (!stat.label || !stat.value || /undefined|NaN/.test(`${stat.label} ${stat.value}`)) fail(`${id}: invalid stat ${stat.label}=${stat.value}`)
  }
  if (action.key === 'charge' && !(stats || []).some(stat => stat.label === 'Charge' && /ms$/.test(stat.value))) fail(`${id}: charge timing missing`)
  if (action.key === 'manual' && !(stats || []).some(stat => stat.label === 'Cycle' && /ms$/.test(stat.value))) fail(`${id}: cycle timing missing`)
  if (action.key === 'melee' && !(stats || []).some(stat => stat.label === 'Reach')) fail(`${id}: melee reach missing`)
  if (action.key === 'single' && !(stats || []).some(stat => stat.label === 'Capacity' && stat.value === '1')) fail(`${id}: single-shot capacity should be 1`)
}

for (const [id, [label, detail]] of Object.entries(EXPECTED)) {
  const action = byId.get(id)?.action
  if (!action) { fail(`expected weapon missing: ${id}`); continue }
  if (action.label !== label || action.detail !== detail) fail(`${id}: got ${action.label} / ${action.detail}; expected ${label} / ${detail}`)
}

const aa12 = byId.get('aa12')
if (aa12) {
  const aa12Special = orderedById.get('aa12')?.special
  if (aa12Special?.name !== 'BEST FOR LAST') fail(`AA-12 wiki special should be BEST FOR LAST, got ${aa12Special?.name || '(none)'}`)
  if (aa12.meta.note.match(/island|adrenaline/i)) fail('AA-12 wiki note must not reference its former Island loadout or Adrenaline')
  if (aa12.meta.variants) fail('AA-12 wiki entry should not carry a redundant mode-variant note')
} else fail('expected weapon missing: aa12')
const expectFoundIn = (id, required, forbidden = []) => {
  const found = orderedById.get(id)?.foundIn || []
  for (const label of required) if (!found.includes(label)) fail(`${id}: found-in labels missing ${label} (got ${found.join(', ')})`)
  for (const label of forbidden) if (found.includes(label)) fail(`${id}: found-in labels should not include ${label} (got ${found.join(', ')})`)
}
expectFoundIn('aa12', ['BUILDING', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'SPACE'])
expectFoundIn('glock', ['BUILDING', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'SPACE'])
expectFoundIn('lightpistol', ['SPACE', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING'])
expectFoundIn('deserteagle', ['JUNGLE', 'MISSION', 'ENDLESS'], ['ISLAND', 'BUILDING', 'SPACE'])
expectFoundIn('m1911', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('mp18', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('chauchat', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('lebel', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('springfield', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('smle', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('delisle', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('luger', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('webley', ['TRENCHES', 'MISSION', 'ENDLESS'], ['ISLAND', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('tt33', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('svt40', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('mp40', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('winchester1912', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('m1garand', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('m1a1', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('mg34', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('kar98k', ['ISLAND', 'MISSION', 'ENDLESS'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
expectFoundIn('knife', ['STARTER · MODES 1–3, 5, 7–9'], ['BUILDING', 'SPACE'])
expectFoundIn('kolibri', ['ISLAND · STARTER'], ['TRENCHES', 'JUNGLE', 'BUILDING', 'SPACE'])
for (const [id, word] of [['bat', /Tundra/i], ['rapier', /Dungeon/i], ['rock', /Tundra/i]]) {
  const item = byId.get(id)
  if (item && word.test(item.meta.note)) fail(`${id}: wiki note should not reference an unissued or redundant mode (${word})`)
}

const adams = byId.get('adams')
if (adams && (/\bbolt-action\b/i.test(adams.meta.note) || /\bbolt\b/i.test(adams.action.detail))) fail('Adams Mk III is described as bolt-action')
const railgun = byId.get('railgun')
if (railgun) {
  if (!/Charged/i.test(railgun.action.detail)) fail('Railgun should be presented as a charged shot')
  if (/thrown/i.test(railgun.action.detail) || /thrown/i.test(railgun.meta.note)) fail('Railgun must not be presented as a thrown weapon')
  if (!railgun.stats.some(stat => stat.label === 'Capacity' && stat.value === '1')) fail('Railgun capacity should be 1')
  if (!railgun.stats.some(stat => stat.label === 'Charge' && stat.value === '500 ms')) fail('Railgun charge time should be 500 ms')
}
const nonRailCharge = report.items.filter(item => item.action.label === 'Charge & release' && item.id !== 'railgun')
for (const item of nonRailCharge) {
  if (!/Thrown|Slung|Sling|Drawn/i.test(item.action.detail)) fail(`${item.id}: thrown weapon detail should identify the weapon`)
}

if (!html.includes('id="wikiWeaponRoster"') || !html.includes('id="wikiWeaponDetail"')) fail('Weapons tab markup missing')
if (/COMING SOON/.test(html)) fail('Weapons tab placeholder still present')

if (issues.length) {
  console.error(`Field Wiki weapon catalog FAILED (${issues.length} issue${issues.length === 1 ? '' : 's'}):`)
  for (const issue of issues) console.error(`  - ${issue}`)
  process.exit(1)
}

console.log(`Field Wiki weapon catalog OK: ${report.items.length} weapons across ${ALLOWED_LABELS.length} player-facing fire modes, ordered by era then WIKI_ENEMIES carrier`)
console.log(Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([label, count]) => `${label}: ${count}`).join(' | '))
