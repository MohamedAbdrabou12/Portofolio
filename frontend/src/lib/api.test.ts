import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch } from './api'

function mockFetch(status: number, body: unknown, headers: Record<string, string> = {}) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(body === undefined ? '' : JSON.stringify(body), { status, headers }),
  )
}

afterEach(() => vi.restoreAllMocks())

describe('apiFetch', () => {
  it('returns parsed JSON on success', async () => {
    mockFetch(200, { status: 'ok' })
    await expect(apiFetch('/health')).resolves.toEqual({ status: 'ok' })
  })

  it('maps the backend error envelope to ApiError', async () => {
    mockFetch(429, { error: { code: 'rate_limited', message: 'Slow down' } }, { 'Retry-After': '30' })
    const err = (await apiFetch('/x').catch((e: unknown) => e)) as ApiError
    expect(err).toBeInstanceOf(ApiError)
    expect(err.code).toBe('rate_limited')
    expect(err.retryAfter).toBe(30)
  })

  it('reports network failures distinctly', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    const err = (await apiFetch('/x').catch((e: unknown) => e)) as ApiError
    expect(err.code).toBe('network_error')
    expect(err.status).toBe(0)
  })
})
