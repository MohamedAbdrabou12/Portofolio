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

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="glow" cx="0.82" cy="0.3" r="0.7">
      <stop offset="0" stop-color="#4F8CFF" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#070B14" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#070B14"/>
  <g stroke="#1B2740" stroke-width="1" opacity="0.6">${grid}</g>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="72" y="72" width="56" height="56" rx="14" fill="#0E1626" stroke="#22D3EE" stroke-opacity="0.5"/>
  <path d="M86 116 V86 L100 104 L114 86 V116" fill="none" stroke="#4F8CFF" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <text x="146" y="110" font-family="${font}" font-size="28" font-weight="700" fill="#E6ECF7">MOHAMED<tspan fill="#4F8CFF">.AI</tspan></text>
  <text x="72" y="268" font-family="${mono}" font-size="22" letter-spacing="4" fill="#22D3EE">FULL STACK DEVELOPER · DUBAI, UAE</text>
  <text x="72" y="350" font-family="${font}" font-size="62" font-weight="700" fill="#F4F7FC">Mohamed Abdrabou</text>
  <text x="72" y="420" font-family="${font}" font-size="32" fill="#9AA8C2">Building intelligent systems.</text>
  <text x="72" y="462" font-family="${font}" font-size="32" fill="#9AA8C2">Engineering real solutions.</text>
  <text x="72" y="560" font-family="${mono}" font-size="22" fill="#5B6B8C">FastAPI · React · TypeScript · PostgreSQL</text>
  <circle cx="${W - 72 - PHOTO / 2}" cy="${H / 2}" r="${PHOTO / 2 + 6}" fill="none" stroke="#4F8CFF" stroke-opacity="0.6" stroke-width="2"/>
</svg>`

async function run() {
  const photo = await sharp(await readFile(path.join(pub, 'assets/img/mohamed-abdrabou-640.webp')))
    .resize(PHOTO, PHOTO)
    .composite([
      {
        input: Buffer.from(
          `<svg width="${PHOTO}" height="${PHOTO}"><circle cx="${PHOTO / 2}" cy="${PHOTO / 2}" r="${PHOTO / 2}"/></svg>`,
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
