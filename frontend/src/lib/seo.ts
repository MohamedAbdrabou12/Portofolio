// No domain is assumed: set VITE_SITE_URL at build time once a domain is approved.
export const ORIGIN = (
  (import.meta.env.VITE_SITE_URL as string | undefined) || window.location.origin
).replace(/\/+$/, '')

export const OG_IMAGE = '/og.jpg'

/** Serializes JSON-LD safely for inline <script>: `<` cannot close the element early. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
