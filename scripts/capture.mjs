import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const startedAt = Date.now()
const phase = (name, from) => console.log(`[capture] ${name}: ${((Date.now() - from) / 1000).toFixed(2)}s`)
const transient = error => Object.assign(error, { exitCode: 75 })
const defect = error => Object.assign(error, { exitCode: 1 })

const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
if (!url || !output) {
  console.error('Set CAPTURE_URL and CAPTURE_DIR.')
  process.exit(1)
}

let browser
let exitCode = 0
try {
  const runtime = process.env.OMGITHUB_PLAYWRIGHT_DIR || join(process.env.HOME || '', '.local/share/omgithub-playwright')
  let chromium
  let config
  try {
    const require = createRequire(join(runtime, 'package.json'))
    ;({ chromium } = require('playwright'))
    const configFile = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
    config = JSON.parse(readFileSync(configFile, 'utf8'))
    if (process.platform === 'linux') {
      process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
    }
  } catch (error) {
    throw transient(new Error(`Playwright runtime unavailable: ${error.message}`))
  }

  const tOutput = Date.now()
  mkdirSync(output, { recursive: true })
  phase('create output directory', tOutput)

  const tLaunch = Date.now()
  browser = await chromium.launch({ ...(config.browser?.launchOptions || {}), timeout: 30000 }).catch(error => {
    throw transient(new Error(`Browser launch failed: ${error.message}`))
  })
  phase('launch browser', tLaunch)

  const tPage = Date.now()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }).catch(error => {
    throw transient(new Error(`Page creation failed: ${error.message}`))
  })
  page.setDefaultTimeout(120000)

  const failures = []
  page.on('pageerror', error => {
    console.error(`[capture] page error: ${error.message}`)
    failures.push(defect(new Error(`Page error: ${error.message}`)))
  })
  page.on('response', response => {
    if (response.status() < 400) return
    let sameOrigin = false
    try { sameOrigin = new URL(response.url()).origin === new URL(url).origin } catch {}
    if (!sameOrigin) return
    const message = `HTTP ${response.status()}: ${response.url()}`
    console.error(`[capture] ${message}`)
    const temporary = [408, 429, 500, 502, 503, 504].includes(response.status())
    failures.push(temporary ? transient(new Error(message)) : defect(new Error(message)))
  })
  page.on('requestfailed', request => {
    const failure = request.failure()?.errorText || 'request failed'
    if (failure === 'net::ERR_ABORTED') return
    console.error(`[capture] request failed: ${request.url()} (${failure})`)
    failures.push(transient(new Error(`Request failed: ${request.url()} (${failure})`)))
  })

  const tGoto = Date.now()
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(error => {
    throw transient(new Error(`Navigation failed: ${error.message}`))
  })
  if (!response) throw transient(new Error('Navigation returned no response'))
  if (!response.ok()) {
    const temporary = [408, 429, 500, 502, 503, 504].includes(response.status())
    throw (temporary ? transient : defect)(new Error(`HTTP ${response.status()} loading ${url}`))
  }
  phase('navigate', tGoto)

  // The game loads its character GLBs asynchronously and enables #start only
  // after all models are prepared. Waiting for that avoids evaluating while
  // the main thread is busy parsing assets.
  const tReady = Date.now()
  await page.locator('#start:not([disabled])').waitFor({ state: 'visible', timeout: 180000 }).catch(error => {
    const infrastructureFailure = failures.find(failure => failure.exitCode === 75)
    if (infrastructureFailure) throw infrastructureFailure
    throw defect(new Error(`Rendered app did not become ready: ${error.message}`))
  })
  await page.waitForFunction(() => document.fonts.status === 'loaded').catch(error => {
    const infrastructureFailure = failures.find(failure => failure.exitCode === 75)
    if (infrastructureFailure) throw infrastructureFailure
    throw defect(new Error(`Fonts did not finish loading: ${error.message}`))
  })
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const state = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')
    const menu = document.getElementById('menu')
    return {
      title: document.title,
      canvas: !!canvas && canvas.width > 0 && canvas.height > 0,
      menuVisible: !!menu && getComputedStyle(menu).display !== 'none',
      startLabel: document.getElementById('start')?.textContent?.trim() || ''
    }
  })
  if (!state.canvas || !state.menuVisible) throw defect(new Error(`App did not render expected content: ${JSON.stringify(state)}`))
  await page.waitForTimeout(800)
  phase('wait for rendered content', tReady)

  const desktopPath = join(output, 'final-desktop.png')
  const tDesktop = Date.now()
  await page.screenshot({ path: desktopPath, timeout: 120000 }).catch(error => {
    if (error.name === 'TimeoutError' || !browser.isConnected()) throw transient(new Error(`Desktop screenshot failed: ${error.message}`))
    throw defect(new Error(`Desktop screenshot failed: ${error.message}`))
  })
  phase('capture desktop', tDesktop)

  const tMobile = Date.now()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(800)
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const mobilePath = join(output, 'final-mobile.png')
  await page.screenshot({ path: mobilePath, timeout: 120000 }).catch(error => {
    if (error.name === 'TimeoutError' || !browser.isConnected()) throw transient(new Error(`Mobile screenshot failed: ${error.message}`))
    throw defect(new Error(`Mobile screenshot failed: ${error.message}`))
  })
  phase('capture mobile', tMobile)

  if (failures.length) throw failures.find(f => f.exitCode === 75) || failures[0]
  console.log(`[capture] wrote ${desktopPath} and ${mobilePath}`)
} catch (error) {
  console.error(error?.stack || String(error))
  exitCode = error?.exitCode || 1
  if (!error?.exitCode) {
    const message = `${error?.name || ''} ${error?.message || error || ''}`
    if (/Target (?:page, context or browser )?closed|browser has been closed|Protocol error|Socket closed|ECONNRESET|ECONNREFUSED|net::ERR_/i.test(message)) exitCode = 75
  }
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) {
      console.error(`[capture] browser close failed: ${error.message}`)
      if (!exitCode) exitCode = 75
    }
  }
  console.log(`[capture] total: ${((Date.now() - startedAt) / 1000).toFixed(2)}s`)
}
process.exit(exitCode)
