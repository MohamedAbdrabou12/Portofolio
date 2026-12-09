import { ArrowUp, Download, ExternalLink, FileText, RotateCcw, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { MiraBot } from './MiraBot'
import { sequenceMira, setMiraMood, useMiraMood } from './mood'
import { Link, useLocation } from 'react-router'
import { primaryNav, footerNav } from '@/app/nav'
import { bundled } from '@/features/content/bundled'
import { useI18n } from '@/app/providers/i18n'
import { ApiError } from '@/lib/api'
import { cn } from '@/lib/cn'
import {
  askMira,
  isInternal,
  isSafeExternal,
  MAX_INPUT,
  type Action,
  type ChatReply,
  type ChatTurn,
} from './api'

type Message =
  | { id: number; role: 'user'; content: string }
  | ({ id: number; role: 'assistant' } & ChatReply)
  | { id: number; role: 'error'; content: string }

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

let nextId = 1

export default function MiraPanel({
  open,
  ask,
  onClose,
}: {
  open: boolean
  /** A question handed over by another part of the site (see bus.ts); sent once per id. */
  ask?: { id: number; text: string } | null
  onClose: () => void
}) {
  const { t, locale } = useI18n()
  const m = t.mira
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const { pathname } = useLocation()
  const onProject = pathname.startsWith('/projects/')
  const starters = onProject ? [m.thisProject, ...m.suggestions.slice(0, 3)] : m.suggestions

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [messages, pending])

  const handled = useRef<number | null>(null)
  useEffect(() => {
    if (open && ask && handled.current !== ask.id && !pending) {
      handled.current = ask.id
      void send(ask.text)
    }
    // send is stable enough for this hand-off; re-running on its identity would resend.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ask, pending])

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_INPUT)
    if (!question || pending) return
    const history: ChatTurn[] = [
      ...messages.flatMap((msg): ChatTurn[] =>
        msg.role === 'user'
          ? [{ role: 'user', content: msg.content }]
          : msg.role === 'assistant'
            ? [{ role: 'assistant', content: msg.reply }]
            : [],
      ),
      { role: 'user', content: question },
    ]
    setMessages((prev) => [...prev, { id: nextId++, role: 'user', content: question }])
    setInput('')
    setPending(true)
    setMiraMood('think')
    try {
      const reply = await askMira(history, locale, pathname)
      setMessages((prev) => [...prev, { id: nextId++, role: 'assistant', ...reply }])
      // A beat of "speaking" proportional to the answer, then a small happy reaction.
      sequenceMira([
        ['speak', Math.min(2600, 700 + reply.reply.length * 6)],
        ['success', 1300],
      ])
    } catch (e) {
      const content = e instanceof ApiError && e.status === 429 ? m.errorRate : m.errorNetwork
      setMessages((prev) => [...prev, { id: nextId++, role: 'error', content }])
      setMiraMood('curious', 1800)
    } finally {
      setPending(false)
      inputRef.current?.focus()
    }
  }

  const last = messages.at(-1)
  const mood = useMiraMood()

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void send(input)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !dialogRef.current) return
    // Keep keyboard focus inside the dialog while it is open.
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => !el.hasAttribute('hidden') && el.offsetParent !== null,
    )
    if (items.length === 0) return
    const first = items[0]!
    const last = items[items.length - 1]!
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      {/* Mobile backdrop: the panel is full-screen there. */}
      <div
        hidden={!open}
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] md:hidden"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        hidden={!open}
        onKeyDown={onKeyDown}
        className="mira-panel bg-bg fixed inset-x-2 top-3 bottom-2 z-50 flex flex-col overflow-hidden rounded-3xl border border-line-strong shadow-2xl shadow-black/30 md:inset-x-auto md:end-6 md:top-auto md:bottom-6 md:h-[min(40rem,calc(100dvh-5rem))] md:w-[26rem]"
      >
        <header className="flex items-start gap-3 border-b border-line px-4 py-3">
          <span className="-my-1 grid size-12 shrink-0 place-items-center rounded-2xl bg-sunken ring-1 ring-line">
            <MiraBot mood={mood} className="size-11" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-semibold">
              {m.title}
            </h2>
            <p className="text-xs text-muted">{m.subtitle}</p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="grid size-9 place-items-center rounded-full text-muted hover:text-fg"
              title={m.clear}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span className="sr-only">{m.clear}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full text-muted hover:text-fg"
          >
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">{m.close}</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <p className="text-sm leading-relaxed text-muted">{m.intro}</p>
          {messages.length === 0 && (
            <div className="mt-4">
              <h3 className="eyebrow mb-2">{m.suggestionsLabel}</h3>
              <ul className="grid gap-2">
                {starters.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      onClick={() => void send(q)}
                      className="w-full rounded-xl border border-line px-3 py-2 text-start text-sm hover:border-accent hover:text-accent"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ol role="log" aria-live="polite" aria-relevant="additions" className="mt-4 grid gap-4">
            {messages.map((msg) => (
              <li key={msg.id}>
                <MessageView msg={msg} onNavigate={onClose} />
              </li>
            ))}
          </ol>
          {!pending && last?.role === 'assistant' && last.suggestions && last.suggestions.length > 0 && (
            <div className="mt-4">
              <h3 className="sr-only">{m.followUps}</h3>
              <ul className="flex flex-wrap gap-2">
                {last.suggestions.slice(0, 3).map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      onClick={() => void send(q)}
                      className="rounded-full border border-line px-3 py-1.5 text-start text-xs hover:border-accent hover:text-accent"
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {pending && (
            <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className="mira-typing">
                <span />
                <span />
                <span />
              </span>
              {m.thinking}
            </p>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="border-t border-line p-3">
          <div className="flex items-end gap-2">
            <label className="sr-only" htmlFor={`${titleId}-input`}>
              {m.placeholder}
            </label>
            <textarea
              ref={inputRef}
              id={`${titleId}-input`}
              value={input}
              maxLength={MAX_INPUT}
              rows={1}
              placeholder={m.placeholder}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  void send(input)
                }
              }}
              className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-line bg-transparent px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="bg-accent text-accent-fg grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-50"
            >
              <ArrowUp className="size-5" aria-hidden="true" />
              <span className="sr-only">{m.send}</span>
            </button>
          </div>
          <p className="mt-2 flex justify-between gap-2 text-[0.7rem] text-muted">
            <span>{m.privacy}</span>
            {input.length > MAX_INPUT * 0.8 && (
              <span dir="ltr">
                {input.length}/{MAX_INPUT}
              </span>
            )}
          </p>
        </form>
      </div>
    </>
  )
}

function MessageView({ msg, onNavigate }: { msg: Message; onNavigate: () => void }) {
  const { t } = useI18n()
  const m = t.mira
  const pageLabel = usePageLabel()
  if (msg.role === 'user') {
    return (
      <div className="ms-8 rounded-2xl rounded-ee-sm bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] px-3 py-2 text-sm">
        <span className="sr-only">{m.you}: </span>
        <span className="whitespace-pre-line">{msg.content}</span>
      </div>
    )
  }
  if (msg.role === 'error') {
    return (
      <p role="alert" className="text-danger rounded-xl border border-line px-3 py-2 text-sm">
        {msg.content}
      </p>
    )
  }
  return (
    <div className="me-4 text-sm">
      <span className="sr-only">{m.title}: </span>
      <p className="leading-relaxed whitespace-pre-line">{msg.reply}</p>
      {msg.mode === 'offline' && (
        <p className="mt-1 text-[0.7rem] text-muted">{m.offline}</p>
      )}
      {msg.actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label={m.actions} role="group">
          {msg.actions.map((a, i) => (
            <ActionButton key={`${a.type}:${a.href}:${i}`} action={a} onNavigate={onNavigate} />
          ))}
        </div>
      )}
      {msg.sources.length > 0 && (
        <div className="mt-3">
          <h4 className="eyebrow mb-1">{m.sources}</h4>
          <ul className="grid gap-1">
            {msg.sources.filter((s) => isInternal(s.url)).map((s) => (
              <li key={s.url}>
                <Link
                  to={s.url}
                  onClick={onNavigate}
                  className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
                >
                  <FileText className="size-3.5" aria-hidden="true" />
                  {pageLabel(s.url.split('#')[0] ?? s.url) ?? s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const chip =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs font-medium hover:border-accent hover:text-accent'

/** The visitor's-language name of a site page, or null for an unknown path. */
function usePageLabel() {
  const { t, l } = useI18n()
  return (href: string): string | null => {
    const item = [...primaryNav, ...footerNav].find((n) => n.to === href)
    if (item) return t.nav[item.key]
    const slug = href.match(/^\/projects\/([a-z0-9-]+)$/)?.[1]
    const project = slug ? bundled.projects.find((p) => p.slug === slug) : undefined
    return project ? l(project.title) : null
  }
}

const PROFILE_KEYS = ['github', 'linkedin', 'whatsapp', 'email'] as const

function ActionButton({ action, onNavigate }: { action: Action; onNavigate: () => void }) {
  const { t } = useI18n()
  const m = t.mira
  const routeLabel = usePageLabel()
  const profile = PROFILE_KEYS.find((k) =>
    k === 'email' ? action.href.startsWith('mailto:') : action.label.toLowerCase() === k,
  )
  switch (action.type) {
    case 'navigate':
      if (!isInternal(action.href)) return null
      return (
        <Link to={action.href} onClick={onNavigate} className={chip}>
          {routeLabel(action.href) ?? action.label}
        </Link>
      )
    case 'open_form': {
      if (!isInternal(action.href)) return null
      const kind = action.kind ?? 'contact'
      return (
        <Link
          to={action.href}
          state={action.draft ? { draft: action.draft } : undefined}
          onClick={onNavigate}
          className={chip}
        >
          {m.formLabels[kind]}
          {action.draft && <span className="text-muted">({m.draftNote})</span>}
        </Link>
      )
    }
    case 'download_cv':
      if (!isInternal(action.href)) return null
      return (
        <a href={action.href} download className={cn(chip)}>
          <Download className="size-3.5" aria-hidden="true" />
          {t.actions.downloadCv}
        </a>
      )
    case 'open_url':
      if (!isSafeExternal(action.href)) return null
      return (
        <a
          href={action.href}
          target={action.href.startsWith('mailto:') ? undefined : '_blank'}
          rel="noopener noreferrer"
          className={chip}
        >
          {profile ? m.profiles[profile] : action.label}
          <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{t.a11y.opensInNewTab}</span>
        </a>
      )
    default:
      return null
  }
}
