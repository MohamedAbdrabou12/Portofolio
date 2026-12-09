// Cloudflare Pages Function: same-origin /api proxy to the backend (free hosting, ADR-018).
// The browser only ever talks to the Pages domain, so the admin cookie stays first-party and
// the CSP keeps connect-src 'self'. The backend (Vercel) rejects any request without the shared
// X-Proxy-Secret, so its public hostname cannot be used to bypass rate limits or spoof the IP.
// Settings (Pages > Settings > Variables, encrypted): API_ORIGIN, PROXY_SECRET.

const HOP_BY_HOP = ['host', 'connection', 'x-proxy-secret', 'x-client-ip', 'x-forwarded-for', 'x-real-ip']

export async function onRequest({ request, env }) {
  if (!env.API_ORIGIN || !env.PROXY_SECRET) {
    return Response.json(
      { error: { code: 'unavailable', message: 'API proxy is not configured', details: null } },
      { status: 503 },
    )
  }
  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, env.API_ORIGIN)

  const headers = new Headers(request.headers)
  for (const name of HOP_BY_HOP) headers.delete(name)
  headers.set('X-Proxy-Secret', env.PROXY_SECRET)
  const ip = request.headers.get('CF-Connecting-IP')
  if (ip) headers.set('X-Client-IP', ip)

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  })
  return new Response(upstream.body, upstream)
}
