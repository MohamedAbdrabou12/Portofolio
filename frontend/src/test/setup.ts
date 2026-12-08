import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom lacks these browser APIs used by the UI.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
Object.assign(globalThis, {
  IntersectionObserver: NoopObserver,
  ResizeObserver: NoopObserver,
})
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia
window.scrollTo = (() => {}) as typeof window.scrollTo
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext

// Offline, deterministic network: /api/health is up; content endpoints are down (503), which
// exercises the bundled-content fallback. Individual tests can override with vi.mocked(fetch).
vi.stubGlobal(
  'fetch',
  vi.fn(async (input: RequestInfo | URL) =>
    String(input).endsWith('/health')
      ? new Response(JSON.stringify({ status: 'ok', version: 'test', database: 'ok' }))
      : new Response(JSON.stringify({ error: { code: 'unavailable', message: 'down' } }), { status: 503 }),
  ),
)

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.lang = 'en'
  document.documentElement.dir = 'ltr'
})
