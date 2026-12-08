import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ContactPage from '@/pages/ContactPage'
import { renderWithApp } from '@/test/render'

const realFetch = globalThis.fetch

afterEach(() => {
  vi.stubGlobal('fetch', realFetch)
})

function stubSubmit(response: () => Response) {
  const calls: { url: string; body: Record<string, unknown> }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/v1/submissions')) {
        calls.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> })
        return response()
      }
      return realFetch(input, init)
    }),
  )
  return calls
}

async function fillContact() {
  await userEvent.type(screen.getByLabelText('Your name'), 'Ada Lovelace')
  await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com')
  await userEvent.type(screen.getByLabelText('Subject'), 'Hello there')
  await userEvent.type(
    screen.getByLabelText('Message', { selector: 'textarea' }),
    'I would like to talk about a project.',
  )
}

describe('ContactPage', () => {
  it('validates on the client before sending anything', async () => {
    const calls = stubSubmit(() => new Response('{}', { status: 201 }))
    renderWithApp(<ContactPage />, '/contact')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(
      await screen.findByText('Please enter your name (2–120 characters).'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Your name')).toHaveAttribute('aria-invalid', 'true')
    expect(calls).toHaveLength(0)
  })

  it('posts a typed submission and shows the confirmed receipt', async () => {
    const calls = stubSubmit(
      () => new Response(JSON.stringify({ id: 1, status: 'received' }), { status: 201 }),
    )
    renderWithApp(<ContactPage />, '/contact')
    await fillContact()
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('Received. Thank you.')).toBeInTheDocument()
    expect(calls).toHaveLength(1)
    expect(calls[0]?.body).toMatchObject({
      kind: 'contact',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      website: '',
      locale: 'en',
    })
    expect(typeof calls[0]?.body.elapsed_ms).toBe('number')
  })

  it('reports rate limiting honestly and offers email instead', async () => {
    stubSubmit(
      () =>
        new Response(JSON.stringify({ error: { code: 'rate_limited', message: 'slow down' } }), {
          status: 429,
          headers: { 'Retry-After': '600' },
        }),
    )
    renderWithApp(<ContactPage />, '/contact')
    await fillContact()
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('10')
    expect(alert.querySelector('a[href^="mailto:"]')).not.toBeNull()
    expect(screen.queryByText('Received. Thank you.')).toBeNull()
  })

  it('opens the requested tab from the URL and supports arrow-key navigation', async () => {
    renderWithApp(<ContactPage />, '/contact?type=collaboration')
    const tab = screen.getByRole('tab', { name: 'Project inquiry' })
    expect(tab).toHaveAttribute('aria-selected', 'true')
    tab.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Site feedback' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tab', { name: 'Site feedback' })).toHaveFocus()
  })
})
