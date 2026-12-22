import { cp, mkdir, readFile, rm, stat } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const started = performance.now()
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'dist')

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const htmlPath = join(root, 'index.html')
const html = (await readFile(htmlPath)).toString()
await cp(htmlPath, join(outDir, 'index.html'))

// Copy every local asset referenced by the page. This keeps the deployment
// directory self-contained without copying unused source/test files.
const refs = new Set()
for (const match of html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) refs.add(match[1])
for (const match of html.matchAll(/["'`]([^"'`\s]+\.(?:glb|gltf|vrm|bin|png|jpe?g|webp|svg|wasm|mp3|ogg|wav))["'`]/gi)) refs.add(match[1])

let copied = 1
for (const ref of refs) {
  if (!ref || ref.startsWith('#') || /^(?:[a-z]+:)?\/\//i.test(ref) || /^data:/i.test(ref)) continue
  const clean = ref.split(/[?#]/, 1)[0]
  const source = resolve(root, clean)
  const within = relative(root, source)
  if (!within || within.startsWith('..') || isAbsolute(within)) continue
  try {
    const info = await stat(source)
    if (!info.isFile()) continue
  } catch {
    continue
  }
  const target = join(outDir, within)
  await mkdir(dirname(target), { recursive: true })
  await cp(source, target)
  copied++
}

console.log(`Built static site in ${outDir} (${copied} files, ${Math.round(performance.now() - started)} ms)`)
