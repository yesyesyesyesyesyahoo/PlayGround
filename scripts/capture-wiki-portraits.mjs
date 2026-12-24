import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const started = performance.now()
const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
if (process.platform === 'linux' && !process.env.DISPLAY) {
  const displayFile = join(runtime, 'display')
  process.env.DISPLAY = existsSync(displayFile) ? ':' + readFileSync(displayFile, 'utf8').trim() : ':99'
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const url = process.env.STUDIO_URL || 'http://127.0.0.1:4173/scripts/wiki-studio.html'
const outDir = join(root, 'assets/wiki/enemies')
mkdirSync(outDir, { recursive: true })

const subjects = ['Scout', 'Ranger', 'Sapper', 'Assault', 'Heavy', 'Breacher', 'Infantry', 'Sniper', 'Medic', 'Officer']

let browser
let exitCode = 0
try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  const page = await browser.newPage({ viewport: { width: 720, height: 900 }, deviceScaleFactor: 1 })
  page.setDefaultTimeout(60000)
  const errors = []
  page.on('pageerror', error => { errors.push(error.message); console.error('[studio pageerror]', error.message) })
  page.on('console', msg => { if (msg.type() === 'error') console.error('[studio console]', msg.text()) })
  await page.goto(url, { waitUntil: 'load', timeout: 60000 })
  await page.waitForFunction(() => window.__studioReady === true, null, { timeout: 120000, polling: 250 })
  for (const subject of subjects) {
    await page.evaluate(async name => { await window.studioShow(name) }, subject)
    await sleep(280)
    const file = join(outDir, `${subject.toLowerCase()}.jpg`)
    await page.locator('#stage').screenshot({ path: file, type: 'jpeg', quality: 88, timeout: 30000 })
    console.log(`Captured ${subject} -> ${file}`)
  }
  if (errors.length) throw new Error(`Studio page errors: ${errors.join('; ')}`)
} catch (error) {
  console.error(error?.stack || error)
  exitCode = 1
} finally {
  if (browser) await browser.close().catch(() => {})
}
console.log(`Portrait capture finished in ${Math.round(performance.now() - started)} ms with exit code ${exitCode}`)
process.exit(exitCode)
