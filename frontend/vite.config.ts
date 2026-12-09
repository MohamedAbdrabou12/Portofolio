/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Public, indexable routes. Keep in sync with src/app/router.tsx. */
const STATIC_ROUTES = [
  '/',
  '/projects',
  '/engineering',
  '/ai-workflow',
  '/stack',
  '/experience',
  '/about',
  '/contact',
  '/privacy',
]

/**
 * Emits robots.txt always, and sitemap.xml only when VITE_SITE_URL is set: sitemaps need
 * absolute URLs and no domain is assumed until the owner approves one.
 */
function seoFiles(siteUrl: string | undefined): Plugin {
  return {
    name: 'mai-seo-files',
    apply: 'build',
    // Social scrapers do not run JavaScript, so the default preview must be in the static HTML.
    transformIndexHtml(html) {
      const origin = siteUrl?.replace(/\/+$/, '')
      if (!origin) return html
      // No canonical/og:url here: index.html is served for every route; <Seo> adds per-route ones.
      const tags = [
        '<meta property="og:type" content="website" />',
        '<meta property="og:site_name" content="Mohamed Abdrabou.ai" />',
        '<meta property="og:title" content="Mohamed Abdrabou | Full Stack Developer" />',
        '<meta property="og:description" content="Full Stack Developer (FastAPI, React, TypeScript, PostgreSQL) and AI-assisted software engineer based in Dubai, UAE." />',
        `<meta property="og:image" content="${origin}/og.jpg" />`,
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="twitter:image" content="${origin}/og.jpg" />`,
      ]
      return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
    },
    generateBundle() {
      const origin = siteUrl?.replace(/\/+$/, '')
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /admin']
      if (origin) robots.push('', `Sitemap: ${origin}/sitemap.xml`)
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
      if (!origin) return
      const projects = JSON.parse(
        readFileSync(fileURLToPath(new URL('../content/projects.json', import.meta.url)), 'utf-8'),
      ) as { projects: { slug: string }[] }
      const paths = [...STATIC_ROUTES, ...projects.projects.map((p) => `/projects/${p.slug}`)]
      const urls = paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          `${urls}\n</urlset>\n`,
      })
    },
  }
}

const apiTarget = process.env.VITE_DEV_API_TARGET ?? 'http://127.0.0.1:8000'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), seoFiles(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL)],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@content': fileURLToPath(new URL('../content', import.meta.url)),
      '@docs': fileURLToPath(new URL('../docs', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': { target: apiTarget, changeOrigin: true } },
    fs: { allow: ['..'] },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    // Never inline fonts as data: URIs: the production CSP allows font-src 'self' only.
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.js'],
  },
}))
