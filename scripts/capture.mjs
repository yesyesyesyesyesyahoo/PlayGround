import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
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

const url = process.env.CAPTURE_URL
const outputDir = process.env.CAPTURE_DIR
if (!url || !outputDir) {
  console.error('CAPTURE_URL and CAPTURE_DIR are required.')
  process.exit(1)
}
let targetUrl
try {
  targetUrl = new URL(url)
  if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') throw new Error('unsupported protocol')
} catch (error) {
  console.error(`Invalid CAPTURE_URL: ${error.message}`)
  process.exit(1)
}
try {
  mkdirSync(outputDir, { recursive: true })
} catch (error) {
  console.error(`Could not create CAPTURE_DIR: ${error.message}`)
  process.exit(1)
}

const defect = (message, code = 1) => Object.assign(new Error(message), { exitCode: code })
const transientNavigation = error => error?.name === 'TimeoutError' || /net::ERR_|ECONNRESET|ECONNREFUSED|ETIMEDOUT|socket hang up|Target crashed/i.test(error?.message || '')
const transientStatus = status => !status || status === 408 || status === 429 || status >= 500

async function captureView(browser, name, width, height) {
  const viewStarted = performance.now()
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(30000)
  const failures = []
  const pageErrors = []
  page.on('pageerror', error => {
    console.error(`[${name}] pageerror: ${error.message}`)
    pageErrors.push(error.message)
  })
  page.on('response', response => {
    try {
      if (response.status() >= 400 && new URL(response.url()).origin === targetUrl.origin) {
        failures.push(`HTTP ${response.status()}: ${response.url()}`)
      }
    } catch {}
  })

  try {
    let response
    let lastTransient = ''
    for (let attempt = 1; attempt <= 3; attempt++) {
      failures.length = 0
      pageErrors.length = 0
      try {
        response = await page.goto(url, { waitUntil: 'load', timeout: 45000 })
      } catch (error) {
        if (transientNavigation(error)) {
          lastTransient = error.message
          if (attempt < 3) {
            console.warn(`[${name}] navigation attempt ${attempt} failed transiently: ${error.message}`)
            await sleep(2000)
            continue
          }
          throw defect(`Navigation failed after retries: ${error.message}`, 75)
        }
        throw defect(`Navigation failed: ${error.message}`, 1)
      }
      const status = response?.status() || 0
      if (transientStatus(status)) {
        lastTransient = `HTTP ${status}`
        if (attempt < 3) {
          console.warn(`[${name}] navigation attempt ${attempt} returned HTTP ${status}; retrying`)
          await sleep(2000)
          continue
        }
        throw defect(`Preview remained unavailable: ${lastTransient}`, 75)
      }
      if (!response.ok()) throw defect(`Preview rejected the request with HTTP ${status}`, 1)
      break
    }

    try {
      await page.waitForFunction(() => {
        const button = document.getElementById('start')
        return !!button && !button.disabled && /^deploy$/i.test((button.textContent || '').trim())
      }, null, { timeout: 90000, polling: 250 })
    } catch (error) {
      if (!browser.isConnected()) throw defect('Browser disconnected while loading the app.', 75)
      const detail = pageErrors.length ? ` Page errors: ${pageErrors.join('; ')}` : ''
      throw defect(`App did not finish rendering: ${error.message}.${detail}`, 1)
    }

    try {
      await page.locator('#start').click({ timeout: 15000 })
      await page.waitForFunction(() => {
        const menu = document.getElementById('menu')
        if (!menu) return false
        const style = getComputedStyle(menu)
        return style.display === 'none' || style.visibility === 'hidden' || menu.classList.contains('hidden')
      }, null, { timeout: 15000 })
      const canvas = await page.evaluate(async () => {
        const element = document.querySelector('canvas')
        if (!element) return null
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return { width: element.width, height: element.height }
      })
      if (!canvas || canvas.width < 1 || canvas.height < 1) throw new Error('render canvas is missing or empty')
    } catch (error) {
      if (!browser.isConnected()) throw defect('Browser disconnected while starting the app.', 75)
      if (error.exitCode) throw error
      throw defect(`App did not start rendering: ${error.message}`, 1)
    }

    await sleep(1000)
    if (pageErrors.length) throw defect(`Runtime errors while rendering: ${pageErrors.join('; ')}`, 1)
    if (failures.length) throw defect(`Failed resources: ${[...new Set(failures)].join('; ')}`, 1)

    const file = join(outputDir, `final-${name}.png`)
    try {
      await page.screenshot({ path: file, type: 'png', timeout: 30000 })
      const size = statSync(file).size
      if (!size) throw defect(`Screenshot is empty: ${file}`, 1)
    } catch (error) {
      if (error.exitCode) throw error
      if (transientNavigation(error) || !browser.isConnected()) throw defect(`Screenshot capture failed: ${error.message}`, 75)
      throw defect(`Screenshot could not be saved: ${error.message}`, 1)
    }
    console.log(`Capture ${name}: saved ${file} (${width}x${height}, ${Math.round(performance.now() - viewStarted)} ms)`)
  } finally {
    await page.close().catch(() => {})
  }
}

let exitCode = 0
let browser
try {
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 }).catch(error => {
    throw defect(`Browser launch failed: ${error.message}`, 75)
  })
  await captureView(browser, 'desktop', 1440, 900)
  await captureView(browser, 'mobile', 390, 844)
} catch (error) {
  console.error(error?.stack || error)
  exitCode = error?.exitCode || 1
} finally {
  if (browser) {
    try {
      await browser.close()
    } catch (error) {
      console.error(`Browser close failed: ${error.message}`)
      if (!exitCode) exitCode = 75
    }
  }
}
console.log(`Capture finished in ${Math.round(performance.now() - started)} ms with exit code ${exitCode}`)
process.exit(exitCode)
