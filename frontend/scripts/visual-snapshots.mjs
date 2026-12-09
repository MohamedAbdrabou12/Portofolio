/**
 * Visual QA: full-page screenshots of chosen routes across widths, locales and themes.
 *
 *   node scripts/visual-snapshots.mjs <baseUrl> <outDir> [routes=/] [widths=1440,390] [combos=en-dark,ar-light]
 *
 * Scrolls each page once so scroll-reveals have fired before the capture.
 * SHOT_AT=<y px> captures one viewport at that scroll offset instead of the full page.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const [base = 'http://127.0.0.1:5173', out = 'shots', routesArg = '/', widthsArg = '1440,390', combosArg = 'en-dark,ar-light'] =
  process.argv.slice(2)
const routes = routesArg.split(',')
const widths = widthsArg.split(',').map(Number)
const combos = combosArg.split(',').map((c) => c.split('-'))
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
for (const width of widths) {
  for (const [locale, theme] of combos) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 768 ? 844 : 900 },
      deviceScaleFactor: 1,
      colorScheme: theme,
    })
    await ctx.addInitScript(
      ([l, th]) => {
        localStorage.setItem('mai-locale', l)
        localStorage.setItem('mai-theme', th)
        sessionStorage.setItem('mai-mira-greeted', '1')
      },
      [locale, theme],
    )
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: 'networkidle' })
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y)
          await new Promise((r) => setTimeout(r, 60))
        }
        window.scrollTo(0, 0)
      })
      await page.waitForTimeout(900)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      const name = `${route === '/' ? 'home' : route.replace(/\//g, '_').replace(/^_/, '')}-${width}-${locale}-${theme}.png`
      const at = process.env.SHOT_AT
      if (at) {
        await page.evaluate((y) => window.scrollTo(0, y), Number(at))
        await page.waitForTimeout(500)
      }
      await page.screenshot({ path: join(out, at ? name.replace('.png', `@${at}.png`) : name), fullPage: !at })
      console.log(`${name}${overflow > 0 ? `  OVERFLOW ${overflow}px` : ''}`)
    }
    if (errors.length) console.log(`  console errors (${width} ${locale} ${theme}):`, [...new Set(errors)].slice(0, 5))
    await ctx.close()
  }
}
await browser.close()
