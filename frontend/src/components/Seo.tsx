import { useI18n } from '@/app/providers/i18n'

// No domain is assumed: set VITE_SITE_URL at build time once a domain is approved.
const ORIGIN = (import.meta.env.VITE_SITE_URL as string | undefined) ?? window.location.origin

/** Per-route metadata. React 19 hoists <title>/<meta>/<link> into <head>. */
export function Seo({ title, description, path = '/' }: { title?: string; description?: string; path?: string }) {
  const { t, locale } = useI18n()
  const fullTitle = title ? `${title} · ${t.meta.siteName}` : t.meta.defaultTitle
  const desc = description ?? t.meta.defaultDescription
  const url = `${ORIGIN}${path}`
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={t.meta.siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={locale === 'ar' ? 'ar_AE' : 'en_US'} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  )
}
