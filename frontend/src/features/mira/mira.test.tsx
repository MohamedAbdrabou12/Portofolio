import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ContactPage from '@/pages/ContactPage'
import { renderWithApp } from '@/test/render'
import type { ChatReply } from './api'

const realFetch = globalThis.fetch

afterEach(() => {
  vi.stubGlobal('fetch', realFetch)
})

function stubChat(reply: ChatReply | (() => Response)) {
  const calls: Record<string, unknown>[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/v1/assistant/chat')) {
        calls.push(JSON.parse(String(init?.body)) as Record<string, unknown>)
        return typeof reply === 'function'
          ? reply()
          : new Response(JSON.stringify(reply), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            })
      }
      return realFetch(input, init)
    }),
  )
  return calls
}

const lumora: ChatReply = {
  reply: 'LUMORA is a client project that is still in progress.',
  sources: [{ title: 'Project: LUMORA', url: '/projects/lumora' }],
  actions: [
    { type: 'navigate', label: 'LUMORA', href: '/projects/lumora' },
    { type: 'navigate', label: 'Evil', href: 'https://evil.example' },
    { type: 'open_url', label: 'Script', href: 'javascript:alert(1)' },
    { type: 'download_cv', label: 'CV', href: '/cv/Mohamed_Abdrabou_CV.pdf' },
  ],
  mode: 'offline',
  suggestions: ['What is the LUMORA stack?'],
}

async function openMira() {
  await userEvent.click(screen.getByRole('button', { name: 'Open MIRA, the site assistant' }))
  return screen.findByRole('dialog', { name: 'MIRA' })
}

describe('MIRA assistant', () => {
  it('answers with sources and only safe, allowlisted actions', async () => {
    const calls = stubChat(lumora)
    renderWithApp(<p>home</p>)
    const dialog = await openMira()
    expect(within(dialog).getByRole('textbox')).toHaveFocus()

    await userEvent.click(within(dialog).getByRole('button', { name: 'What is LUMORA?' }))
    expect(await within(dialog).findByText(/client project that is still in progress/)).toBeInTheDocument()
    expect(calls[0]).toEqual({
      messages: [{ role: 'user', content: 'What is LUMORA?' }],
      locale: 'en',
      page: '/',
    })
    // Sources are named in the visitor's language from the site's own titles, not the server label.
    const sources = within(dialog).getByRole('heading', { name: 'Sources' }).parentElement!
    expect(within(sources).getByRole('link', { name: /^LUMORA/ })).toHaveAttribute(
      'href',
      '/projects/lumora',
    )
    expect(within(dialog).queryByText(/Project: LUMORA/)).toBeNull()
    const actions = within(dialog).getByRole('group', { name: 'Suggested actions' })
    const links = within(actions).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/projects/lumora',
      '/cv/Mohamed_Abdrabou_CV.pdf',
    ])
    expect(within(dialog).getByText('Offline knowledge mode')).toBeInTheDocument()
    // Follow-up chips come from the server and send as a new question.
    await userEvent.click(within(dialog).getByRole('button', { name: 'What is the LUMORA stack?' }))
    await waitFor(() => expect(calls).toHaveLength(2))
    expect((calls[1]?.messages as unknown[]).at(-1)).toEqual({ role: 'user', content: 'What is the LUMORA stack?' })
  })

  it('sends the conversation history and supports Enter to send', async () => {
    const calls = stubChat(lumora)
    renderWithApp(<p>home</p>)
    const dialog = await openMira()
    const box = within(dialog).getByRole('textbox')
    await userEvent.type(box, 'Tell me about LUMORA{Enter}')
    await within(dialog).findByText(/client project/)
    await userEvent.type(box, 'And its stack?{Enter}')
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1]).toMatchObject({
      messages: [
        { role: 'user', content: 'Tell me about LUMORA' },
        { role: 'assistant', content: lumora.reply },
        { role: 'user', content: 'And its stack?' },
      ],
    })
  })

  it('closes on Escape and returns focus to the launcher', async () => {
    stubChat(lumora)
    renderWithApp(<p>home</p>)
    await openMira()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open MIRA, the site assistant' })).toHaveFocus()
  })

  it('explains rate limits honestly', async () => {
    stubChat(
      () =>
        new Response(JSON.stringify({ error: { code: 'rate_limited', message: 'slow' } }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Retry-After': '60' },
        }),
    )
    renderWithApp(<p>home</p>)
    const dialog = await openMira()
    await userEvent.type(within(dialog).getByRole('textbox'), 'hi{Enter}')
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/wait a few minutes/)
  })

  it('opens a contact form with an editable draft, never sending it', async () => {
    const calls = stubChat({
      reply: 'You can send a project inquiry.',
      sources: [],
      actions: [
        {
          type: 'open_form',
          label: 'collaboration',
          href: '/contact?type=collaboration',
          kind: 'collaboration',
          draft: 'Hi Mohamed, I would like to discuss a web app.',
        },
      ],
      mode: 'llm',
    })
    renderWithApp(<ContactPage />)
    const dialog = await openMira()
    await userEvent.type(within(dialog).getByRole('textbox'), 'I want to hire him{Enter}')
    await userEvent.click(
      await within(dialog).findByRole('link', { name: /Open a project inquiry/ }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Project inquiry' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByDisplayValue(/discuss a web app/)).toBeInTheDocument()
    expect(calls).toHaveLength(1) // only the chat call; no submission was made
  })
})
