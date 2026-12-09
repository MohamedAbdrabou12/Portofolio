/**
 * Captures real screenshots of projects that have a verified public live demo and writes
 * optimized AVIF/WebP covers to public/assets/img/projects/<slug>-<width>.<ext>.
 * Only projects listed here are captured; nothing is invented for projects without a demo.
 *
 *   node scripts/project-screenshots.mjs [slug...]
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = path.resolve(here, '../public/assets/img/projects')
const WIDTHS = [640, 1280]

/** slug → live URL (must match `links.live` in content/projects.json). */
const DEMOS = {
  cinemahub: 'https://mohamed-cinemahub.netlify.app',
  'online-examination-system': 'https://examysystem.netlify.app',
}

/** Extra settle time for demos with intro animations. */
const SETTLE_MS = { 'online-examination-system': 6000 }

const only = process.argv.slice(2)
const targets = Object.entries(DEMOS).filter(([slug]) => !only.length || only.includes(slug))
await mkdir(out, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [slug, url] of targets) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 })
    await page.waitForTimeout(SETTLE_MS[slug] ?? 1500)
    const png = await page.screenshot({ type: 'png' })
    await page.close()
    for (const w of WIDTHS) {
      const img = sharp(png).resize({ width: w, height: Math.round((w * 10) / 16), fit: 'cover', position: 'top' })
      await img.clone().avif({ quality: 55 }).toFile(path.join(out, `${slug}-${w}.avif`))
      await img.clone().webp({ quality: 78 }).toFile(path.join(out, `${slug}-${w}.webp`))
    }
    console.log(`captured ${slug} from ${url}`)
  }
} finally {
  await browser.close()
}
