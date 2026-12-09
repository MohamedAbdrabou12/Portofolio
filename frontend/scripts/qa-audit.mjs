// Visitor-experience audit against a running site (dev server or preview).
// For every public page × locale × theme × viewport it reports:
//   - axe-core violations (WCAG 2.2 AA tags), - horizontal overflow, - console errors,
//   - in Arabic mode, visible text blocks that are entirely Latin (missing translations).
// Usage: node scripts/qa-audit.mjs [baseUrl] [screenshotDir]
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const base = process.argv[2] ?? 'http://127.0.0.1:5173'
const shots = process.argv[3]
const pages = [
  '/',
  '/projects',
  '/projects/itkan-academy',
  '/projects/lumora',
  '/projects/book-nook',
  '/engineering',
  '/ai-workflow',
  '/experience',
  '/about',
  '/stack',
  '/contact',
  '/privacy',
  '/does-not-exist',
]
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } }
// Latin-only text is expected for tech names, code, URLs and emails; flag longer prose only.
const LATIN_PROSE = /^[\x20-\x7E’–—…•→]{40,}$/

const browser = await chromium.launch()
let problems = 0
for (const [vpName, viewport] of Object.entries(viewports)) {
  for (const locale of ['en', 'ar']) {
    for (const theme of ['dark', 'light']) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
      await context.addInitScript(
        ([l, t]) => {
          localStorage.setItem('mai-locale', l)
          localStorage.setItem('mai-theme', t)
        },
        [locale, theme],
      )
      const page = await context.newPage()
      const errors = []
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      page.on('pageerror', (e) => errors.push(e.message))
      for (const path of pages) {
        errors.length = 0
        await page.goto(base + path, { waitUntil: 'networkidle' })
        await page.waitForTimeout(300)
        const tag = `${vpName} ${locale} ${theme} ${path}`
        const found = []
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        if (overflow > 1) found.push(`horizontal overflow ${overflow}px`)
        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        for (const v of axe.violations) {
          found.push(`axe ${v.id} (${v.impact}): ${v.nodes.length}× e.g. ${v.nodes[0]?.target.join(' ')}`)
        }
        if (locale === 'ar') {
          const latin = await page.evaluate((src) => {
            const re = new RegExp(src)
            const out = []
            const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT)
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const text = n.textContent.trim()
              const el = n.parentElement
              if (!el || el.closest('code, pre, [dir="ltr"], [aria-hidden="true"], .font-mono')) continue
              if (re.test(text) && !/^(https?:|[\w.+-]+@)/.test(text)) out.push(text.slice(0, 70))
            }
            return out
          }, LATIN_PROSE.source)
          for (const t of latin) found.push(`untranslated: "${t}"`)
        }
        for (const e of errors) found.push(`console: ${e.slice(0, 120)}`)
        if (found.length) {
          problems += found.length
          console.log(`\n# ${tag}`)
          for (const f of found) console.log(`  - ${f}`)
        }
        if (shots) {
          const name = `${vpName}-${locale}-${theme}${path.replaceAll('/', '_') || '_home'}.png`
          await page.screenshot({ path: `${shots}/${name}`, fullPage: true })
        }
      }
      await context.close()
    }
  }
}
await browser.close()
console.log(`\n${problems} problem(s) found`)
process.exitCode = problems ? 1 : 0
