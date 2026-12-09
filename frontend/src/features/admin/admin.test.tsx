import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Providers } from '@/app/Providers'
import { routes } from '@/app/router'

const realFetch = globalThis.fetch
afterEach(() => vi.stubGlobal('fetch', realFetch))

const submission = {
  id: 42,
  kind: 'collaboration',
  status: 'new',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  subject: 'Project inquiry: Backend / API',
  preview: 'We need an API…',
  created_at: '2026-12-09T08:00:00Z',
  read: false,
  notification_status: 'failed',
}
const detail = {
  ...submission,
  message: 'We need an API for our clinic.',
  details: { budget: '1k_5k', locale: 'en' },
  read_at: null,
  updated_at: '2026-12-09T08:00:00Z',
  notes: [],
  notifications: [
    {
      id: 7,
      channel: 'email',
      recipient: 'owner@example.com',
      status: 'failed',
      attempts: 6,
      last_error: 'SMTP authentication failed (535)',
      next_attempt_at: null,
      sent_at: null,
      provider: 'smtp',
      created_at: '2026-12-09T08:00:00Z',
    },
  ],
}

function stubAdminApi() {
  let signedIn = false
  const calls: { method: string; url: string; csrf: string | null; body: unknown }[] = []
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const method = init?.method ?? 'GET'
      const headers = new Headers(init?.headers)
      calls.push({
        method,
        url,
        csrf: headers.get('X-CSRF-Token'),
        body: init?.body ? JSON.parse(String(init.body)) : null,
      })
      if (url.endsWith('/health')) return json({ status: 'ok' })
      if (url.endsWith('/auth/session'))
        return signedIn
          ? json({
              email: 'owner@example.com',
              csrf_token: 'csrf-abc',
              expires_at: '2026-12-09T16:00:00Z',
            })
          : json({ error: { code: 'unauthorized', message: 'Sign in required.' } }, 401)
      if (url.endsWith('/auth/login')) {
        signedIn = true
        return json({
          email: 'owner@example.com',
          csrf_token: 'csrf-abc',
          expires_at: '2026-12-09T16:00:00Z',
        })
      }
      if (url.endsWith('/stats'))
        return json({
          total: 1,
          unread: 1,
          by_kind: { collaboration: 1 },
          by_status: { new: 1 },
          notifications: { failed: 1 },
          email_provider: 'smtp',
        })
      if (url.includes('/admin/submissions?') || url.endsWith('/admin/submissions'))
        return json({ items: [submission], total: 1, page: 1, size: 25 })
      if (url.endsWith('/submissions/42') && method === 'PATCH')
        return json({ ...detail, read: true, read_at: '2026-12-09T09:00:00Z' })
      if (url.endsWith('/submissions/42')) return json(detail)
      if (url.endsWith('/notifications/7/retry'))
        return json({
          ...detail,
          read: true,
          notifications: [
            { ...detail.notifications[0], status: 'pending', attempts: 0, last_error: null },
          ],
        })
      return json({ error: { code: 'not_found', message: 'nope' } }, 404)
    }),
  )
  return calls
}

describe('Admin dashboard', () => {
  it('requires sign-in, lists submissions and sends CSRF on changes', async () => {
    const calls = stubAdminApi()
    const router = createMemoryRouter(routes, { initialEntries: ['/admin'] })
    render(
      <Providers>
        <RouterProvider router={router} />
      </Providers>,
    )

    expect(
      await screen.findByRole('heading', { name: 'Admin sign-in' }, { timeout: 5000 }),
    ).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Email'), 'owner@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse battery')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    const row = await screen.findByRole(
      'link',
      { name: /Project inquiry: Backend \/ API/ },
      { timeout: 5000 },
    )
    expect(row).toHaveTextContent('email failed')
    await userEvent.click(row)

    expect(
      await screen.findByText('We need an API for our clinic.', undefined, { timeout: 5000 }),
    ).toBeInTheDocument()
    expect(screen.getByText('SMTP authentication failed (535)')).toBeInTheDocument()
    // Opening an unread item marks it read, with the session's CSRF token.
    await vi.waitFor(() => expect(calls.some((c) => c.method === 'PATCH')).toBe(true))
    const patch = calls.find((c) => c.method === 'PATCH')!
    expect(patch.csrf).toBe('csrf-abc')
    expect(patch.body).toEqual({ read: true })

    await userEvent.click(screen.getByRole('button', { name: 'Retry delivery' }))
    expect(await screen.findByText(/email pending/)).toBeInTheDocument()
    expect(calls.find((c) => c.url.endsWith('/retry'))?.csrf).toBe('csrf-abc')
  }, 15_000) // a long multi-step journey; the 5 s default flakes on a loaded machine
})
