/**
 * Builds approved, optimized public derivatives from the private reference originals.
 *
 * Originals live OUTSIDE the repository (default: ../../Referances) and are only read.
 * See docs/REFERENCE_INVENTORY.md for which files are approved for public use.
 *
 *   REFERENCES_DIR="D:/path/to/Referances" node scripts/optimize-assets.mjs
 */
import { copyFile, mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const refs = path.resolve(process.env.REFERENCES_DIR ?? path.join(here, '../../../Referances'))
const pub = path.resolve(here, '../public')

const jobs = [
  // Headshot: square, used in hero/about.
  { src: 'Mohamed Abdrabou.png', out: 'assets/img/mohamed-abdrabou', widths: [320, 640, 960], square: true },
  { src: 'ITI certificate.png', out: 'assets/img/cert-iti', widths: [640, 1280] },
  { src: 'Route Certificate.png', out: 'assets/img/cert-route', widths: [640, 1220] },
]

async function run() {
  await stat(refs).catch(() => {
    throw new Error(`References directory not found: ${refs}`)
  })
  for (const job of jobs) {
    const input = path.join(refs, job.src)
    await mkdir(path.dirname(path.join(pub, job.out)), { recursive: true })
    for (const w of job.widths) {
      let img = sharp(input).rotate()
      img = job.square ? img.resize(w, w, { fit: 'cover', position: 'attention' }) : img.resize({ width: w })
      // Strip metadata (EXIF/GPS) from every derivative.
      await img.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(pub, `${job.out}-${w}.avif`))
      await img.clone().webp({ quality: 78 }).toFile(path.join(pub, `${job.out}-${w}.webp`))
    }
    console.log('optimized', job.src)
  }
  // CV: approved for public download as-is (contains only approved public contact data).
  await mkdir(path.join(pub, 'cv'), { recursive: true })
  await copyFile(path.join(refs, 'Mohamed_Abdrabou_Master_CV_Photo.pdf'), path.join(pub, 'cv/Mohamed_Abdrabou_CV.pdf'))
  console.log('copied CV')
}

run().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
