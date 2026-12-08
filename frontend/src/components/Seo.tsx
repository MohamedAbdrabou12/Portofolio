import { useI18n } from '@/app/providers/i18n'
import { jsonLdString, OG_IMAGE, ORIGIN } from '@/lib/seo'

interface SeoProps {
  title?: string
  description?: string
  path?: string
  /** Keep the page out of search results (e.g. 404s, which an SPA serves with status 200). */
  noindex?: boolean
  /** schema.org structured data, rendered as JSON-LD. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

/** Per-route metadata. React 19 hoists <title>/<meta>/<link> into <head>. */
export function Seo({ title, description, path = '/', noindex, jsonLd }: SeoProps) {
  const { t, locale } = useI18n()
  const fullTitle = title ? `${title} · ${t.meta.siteName}` : t.meta.defaultTitle
  const desc = description ?? t.meta.defaultDescription
  const url = `${ORIGIN}${path}`
  const image = `${ORIGIN}${OG_IMAGE}`
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {noindex ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={url} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={t.meta.siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={t.meta.ogImageAlt} />
      <meta property="og:locale" content={locale === 'ar' ? 'ar_AE' : 'en_US'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={image} />
      {jsonLd && (
        // Data block, not executable script: allowed under the strict CSP (script-src 'self').
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
        />
      )}
    </>
  )
}
