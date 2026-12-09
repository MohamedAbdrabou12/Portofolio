/**
 * Renders the 1200×630 social preview image (public/og.jpg) from an SVG template and the
 * approved, already-optimized headshot in public/assets/img. Re-run after changing name/title.
 *
 *   node scripts/og-image.mjs
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const pub = path.resolve(here, '../public')
const W = 1200
const H = 630
const PHOTO = 320

const font = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
const mono = "Consolas, 'DejaVu Sans Mono', monospace"

// Grid lines echo the site's technical background.
const grid = Array.from(
  { length: Math.ceil(W / 48) },
  (_, i) => `<line x1="${i * 48}" y1="0" x2="${i * 48}" y2="${H}"/>`,
)
  .concat(
    Array.from(
      { length: Math.ceil(H / 48) },
      (_, i) => `<line x1="0" y1="${i * 48}" x2="${W}" y2="${i * 48}"/>`,
    ),
  )
  .join('')

const serif = "'Georgia', 'Times New Roman', serif"

// Atelier palette (docs/DESIGN_SYSTEM.md): charcoal ground, warm off-white type, one blue accent.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="glow" cx="0.8" cy="0.32" r="0.65">
      <stop offset="0" stop-color="#7b93ff" stop-opacity="0.26"/>
      <stop offset="1" stop-color="#0c0d10" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.15" cy="0.95" r="0.5">
      <stop offset="0" stop-color="#b8a4ff" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#0c0d10" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#0c0d10"/>
  <g stroke="#22252c" stroke-width="1" opacity="0.55">${grid}</g>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" fill="url(#glow2)"/>
  <rect x="72" y="72" width="56" height="56" rx="16" fill="#edebe6"/>
  <path d="M88 113v-12.6a5.8 5.8 0 0 1 11.6 0V113m0-12.6a5.8 5.8 0 0 1 11.6 0V107.6" fill="none" stroke="#0c0d10" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="111" cy="111.6" r="3.3" fill="#7b93ff"/>
  <text x="146" y="110" font-family="${font}" font-size="28" font-weight="600" fill="#edebe6">Mohamed Abdrabou<tspan font-family="${serif}" font-style="italic" font-weight="400" fill="#7b93ff">.ai</tspan></text>
  <text x="72" y="268" font-family="${mono}" font-size="21" letter-spacing="4" fill="#9b9da6">FULL STACK DEVELOPER · DUBAI, UAE</text>
  <text x="72" y="350" font-family="${font}" font-size="60" font-weight="600" fill="#edebe6">I build web platforms</text>
  <text x="72" y="418" font-family="${serif}" font-size="58" font-style="italic" fill="#7b93ff">end to end.</text>
  <text x="72" y="560" font-family="${mono}" font-size="21" fill="#6b6e78">FastAPI · Django · React · TypeScript · PostgreSQL</text>
  <rect x="${W - 72 - PHOTO - 8}" y="${(H - PHOTO) / 2 - 8}" width="${PHOTO + 16}" height="${PHOTO + 16}" rx="44" fill="none" stroke="#343842" stroke-width="2"/>
</svg>`

async function run() {
  const photo = await sharp(await readFile(path.join(pub, 'assets/img/mohamed-abdrabou-640.webp')))
    .resize(PHOTO, PHOTO)
    .composite([
      {
        input: Buffer.from(
          `<svg width="${PHOTO}" height="${PHOTO}"><rect width="${PHOTO}" height="${PHOTO}" rx="36"/></svg>`,
        ),
        blend: 'dest-in',
      },
    ])
    .png()
    .toBuffer()
  await sharp(Buffer.from(svg))
    .composite([{ input: photo, left: W - 72 - PHOTO, top: (H - PHOTO) / 2 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(pub, 'og.jpg'))
  console.log('wrote public/og.jpg')
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
