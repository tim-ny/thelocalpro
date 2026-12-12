/**
 * Accessibility + responsive smoke checks for key public pages.
 *
 * Requires a running server. Usage:
 *   TARGET=http://localhost:3000 npm run test:a11y
 *
 * Checks dark + light mode × mobile + tablet + desktop:
 *  - no axe accessibility violations (set INCLUDE_DEVTOOLS=1 to include dev overlays)
 *  - no horizontal overflow
 *  - no broken images
 *  - exactly one <h1>
 *
 * Pages default to /,/login,/register,/accessibility; override with PAGES=/,/login
 */
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const target = (process.env.TARGET || 'http://localhost:3000').replace(/\/$/, '')
const pages = (process.env.PAGES || '/,/login,/register,/accessibility')
  .split(',')
  .map(page => page.trim())
  .filter(Boolean)
const includeDevtools = process.env.INCLUDE_DEVTOOLS === '1'
const DEVTOOLS_RE = /devframes|nuxt-error-overlay|\.mb-badge|__nuxt|vite/i

const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
]

const systemBrowserCandidates = [
  process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean)
const executablePath = systemBrowserCandidates.find(candidate => candidate && existsSync(candidate))
const browser = await chromium.launch(executablePath ? { executablePath } : {})
let failed = false

try {
  for (const mode of ['dark', 'light']) {
    for (const vp of viewports) {
      for (const route of pages) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
        await context.addInitScript((m) => {
          localStorage.setItem('nuxt-color-mode', m)
        }, mode)

        const page = await context.newPage()
        const path = route.startsWith('/') ? route : `/${route}`
        await page.goto(`${target}${path}`, { waitUntil: 'networkidle', timeout: 60_000 })
        await page.waitForTimeout(500)

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }))
        const brokenImages = await page.evaluate(() =>
          [...document.querySelectorAll('img')].filter(img => img.complete && img.naturalWidth === 0).length,
        )
        const h1Count = await page.locator('h1').count()

        const results = await new AxeBuilder({ page }).analyze()
        const violations = results.violations
          .map(v => ({
            ...v,
            nodes: includeDevtools
              ? v.nodes
              : v.nodes.filter(node => !DEVTOOLS_RE.test(node.target.join(' '))),
          }))
          .filter(v => v.nodes.length > 0)

        const scrollOk = overflow.scrollWidth <= overflow.clientWidth
        const ok = scrollOk && brokenImages === 0 && h1Count === 1 && violations.length === 0
        if (!ok)
          failed = true

        console.log(`\n=== ${mode} ${vp.name} ${path} ===`)
        console.log('overflow ok:', scrollOk, JSON.stringify(overflow))
        console.log('broken images:', brokenImages, 'h1 count:', h1Count, 'axe violations:', violations.length)

        for (const violation of violations.slice(0, 12)) {
          console.log(`- [${violation.impact}] ${violation.id}: ${violation.help}`)
          for (const node of violation.nodes.slice(0, 3))
            console.log('   target:', node.target.join(' ').slice(0, 110))
        }

        await context.close()
      }
    }
  }
}
finally {
  await browser.close()
}

console.log('\nALL CLEAR:', !failed)
process.exit(failed ? 1 : 0)
