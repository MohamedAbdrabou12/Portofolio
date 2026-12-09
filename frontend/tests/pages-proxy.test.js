import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequest } from '../functions/api/[[path]].js'

const env = { API_ORIGIN: 'https://backend.example', PROXY_SECRET: 'shared-secret' }

afterEach(() => vi.unstubAllGlobals())

describe('Pages /api proxy', () => {
  it('forwards to the backend with the secret and the real client IP, overriding forged headers', async () => {
    const upstream = vi.fn(
      async () =>
        new Response('{"id":1}', {
          status: 201,
          headers: { 'set-cookie': 'mai_admin=t; Path=/api; HttpOnly' },
        }),
    )
    vi.stubGlobal('fetch', upstream)
    const request = new Request('https://site.example/api/v1/contact?x=1', {
      method: 'POST',
      body: '{"a":1}',
      duplex: 'half',
      headers: {
        'content-type': 'application/json',
        'CF-Connecting-IP': '203.0.113.7',
        'X-Proxy-Secret': 'forged',
        'X-Client-IP': '198.51.100.1',
      },
    })
    const res = await onRequest({ request, env })
    const [url, init] = upstream.mock.calls[0]
    expect(String(url)).toBe('https://backend.example/api/v1/contact?x=1')
    expect(init.method).toBe('POST')
    expect(init.headers.get('x-proxy-secret')).toBe('shared-secret')
    expect(init.headers.get('x-client-ip')).toBe('203.0.113.7')
    expect(init.headers.get('host')).toBeNull()
    expect(init.redirect).toBe('manual')
    expect(res.status).toBe(201)
    expect(res.headers.get('set-cookie')).toContain('mai_admin=t')
  })

  it('refuses to run unconfigured instead of calling anything', async () => {
    const upstream = vi.fn()
    vi.stubGlobal('fetch', upstream)
    const res = await onRequest({ request: new Request('https://s.example/api/live'), env: {} })
    expect(res.status).toBe(503)
    expect(upstream).not.toHaveBeenCalled()
  })
})
