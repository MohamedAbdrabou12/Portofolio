import { ExternalLink, FileText, Search } from 'lucide-react'
import { Fragment, useDeferredValue, useMemo, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '@/app/providers/i18n'
import { Badge } from '@/components/ui/Badge'
import { repoUrl } from '@/features/engineering/architecture'
import { cn } from '@/lib/cn'
import { fmt } from '@/lib/format'
import { prompts, splitSections, wordCount, type PromptSection } from './prompts'

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Highlights `query` and renders `inline code` / **bold**: React elements only, never raw HTML. */
function Inline({ text, query }: { text: string; query: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  const mark = (s: string, key: string): ReactNode => {
    if (!query) return s
    const pieces = s.split(new RegExp(`(${escapeRe(query)})`, 'gi'))
    return pieces.map((p, i) =>
      i % 2 === 1 ? (
        <mark
          key={`${key}-${i}`}
          className="rounded bg-[color-mix(in_oklab,var(--signal)_35%,transparent)] text-fg"
        >
          {p}
        </mark>
      ) : (
        <Fragment key={`${key}-${i}`}>{p}</Fragment>
      ),
    )
  }
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
          return (
            <code key={i} className="rounded bg-sunken px-1 font-mono text-[0.85em]">
              {mark(part.slice(1, -1), String(i))}
            </code>
          )
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
          return (
            <strong key={i} className="font-semibold text-fg">
              {mark(part.slice(2, -2), String(i))}
            </strong>
          )
        return <Fragment key={i}>{mark(part, String(i))}</Fragment>
      })}
    </>
  )
}

/** Minimal block renderer for the prompt markdown (headings, lists, rules, fences, paragraphs). */
function Body({ text, query }: { text: string; query: string }) {
  const blocks: ReactNode[] = []
  const lines = text.split('\n')
  let list: string[] = []
  let fence: string[] | null = null
  const flushList = () => {
    if (!list.length) return
    blocks.push(
      <ul key={`ul${blocks.length}`} className="my-2 grid gap-1 ps-5">
        {list.map((item, i) => (
          <li key={i} className="list-disc marker:text-accent">
            <Inline text={item} query={query} />
          </li>
        ))}
      </ul>,
    )
    list = []
  }
  for (const line of lines) {
    if (line.startsWith('```')) {
      if (fence) {
        blocks.push(
          <pre
            key={`pre${blocks.length}`}
            dir="ltr"
            className="my-3 overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-xs leading-relaxed"
          >
            {fence.join('\n')}
          </pre>,
        )
        fence = null
      } else {
        flushList()
        fence = []
      }
      continue
    }
    if (fence) {
      fence.push(line)
      continue
    }
    const item = /^\s*(?:[-*]|\d+\.)\s+(.*)$/.exec(line)
    if (item) {
      list.push(item[1]!)
      continue
    }
    flushList()
    if (/^-{3,}\s*$/.test(line))
      blocks.push(<hr key={`hr${blocks.length}`} className="my-5 border-line" />)
    else if (/^#{3,6}\s/.test(line))
      blocks.push(
        <p key={`h${blocks.length}`} className="mt-5 mb-1 font-display font-semibold text-fg">
          <Inline text={line.replace(/^#+\s*/, '')} query={query} />
        </p>,
      )
    else if (line.trim())
      blocks.push(
        <p key={`p${blocks.length}`} className="my-1.5">
          <Inline text={line} query={query} />
        </p>,
      )
  }
  flushList()
  return <>{blocks}</>
}

export function PromptExplorer() {
  const { t, l } = useI18n()
  const w = t.pages.workflow.explorer
  const [activeId, setActiveId] = useState(prompts[0]!.id)
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query.trim())
  const readerRef = useRef<HTMLDivElement>(null)

  const prompt = prompts.find((p) => p.id === activeId) ?? prompts[0]!
  const sections = useMemo(() => splitSections(prompt.text), [prompt])
  const q = deferred.length >= 2 ? deferred : ''
  const visible: PromptSection[] = useMemo(
    () =>
      q
        ? sections.filter((s) => `${s.title}\n${s.body}`.toLowerCase().includes(q.toLowerCase()))
        : sections,
    [q, sections],
  )

  const jump = (id: string) => {
    const el = readerRef.current?.querySelector<HTMLElement>(`[data-section="${id}"]`)
    if (el && readerRef.current)
      readerRef.current.scrollTo?.({ top: el.offsetTop - 8, behavior: 'smooth' })
  }

  return (
    <div className="grid gap-6">
      <div role="group" aria-label={w.choose} className="grid gap-3 md:grid-cols-3">
        {prompts.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === activeId}
            onClick={() => {
              setActiveId(p.id)
              readerRef.current?.scrollTo?.({ top: 0 })
            }}
            className={cn(
              'card card-interactive grid gap-2 p-4 text-start',
              p.id === activeId &&
                'border-accent shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)]',
            )}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm text-accent">{p.id}</span>
              <span className="font-mono text-xs text-muted">{p.date}</span>
            </span>
            <span className="font-display font-semibold">{l(p.title)}</span>
            <span className="text-xs text-muted">
              {fmt(w.meta, {
                words: wordCount(p.text).toLocaleString(),
                sections: splitSections(p.text).length,
              })}
            </span>
          </button>
        ))}
      </div>

      <div className="card grid overflow-hidden lg:grid-cols-[17rem_1fr]">
        <aside className="border-b border-line p-5 lg:border-e lg:border-b-0">
          <p className="eyebrow text-[0.7rem]">{w.objective}</p>
          <p className="mt-2 text-sm leading-relaxed">{l(prompt.objective)}</p>
          <p className="eyebrow mt-5 text-[0.7rem]">{w.outcomes}</p>
          <ul className="mt-2 grid gap-1.5 text-sm text-muted">
            {prompt.outcomes.map((o) => (
              <li key={o.en} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-signal" />
                {l(o)}
              </li>
            ))}
          </ul>
          <a
            href={repoUrl(prompt.file)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
          >
            <FileText className="size-4" aria-hidden="true" />
            {w.source}
            <ExternalLink className="size-3" aria-hidden="true" />
            <span className="sr-only">{t.a11y.opensInNewTab}</span>
          </a>
          <nav aria-label={w.outline} className="mt-6 hidden lg:block">
            <p className="eyebrow text-[0.7rem]">{w.outline}</p>
            <ol lang="en" dir="ltr" className="mt-2 grid max-h-72 gap-0.5 overflow-y-auto pe-1 text-xs">
              {visible
                .filter((s) => s.title)
                .map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => jump(s.id)}
                      className={cn(
                        'w-full truncate rounded px-2 py-1 text-start text-muted hover:bg-sunken hover:text-fg',
                        s.level === 2 && 'ps-4',
                      )}
                      dir="auto"
                    >
                      {s.title}
                    </button>
                  </li>
                ))}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">{w.search}</span>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={w.search}
                className="w-full rounded-full border border-line bg-sunken py-2 ps-9 pe-4 text-sm outline-none focus:border-accent"
              />
            </label>
            <Badge tone="signal">{w.verbatim}</Badge>
            <p className="font-mono text-xs text-muted" aria-live="polite">
              {q ? fmt(w.matches, { n: visible.length }) : ''}
            </p>
          </div>
          {/* Prompts are written in English; the reader stays LTR inside an Arabic page. */}
          <div
            ref={readerRef}
            dir="ltr"
            lang="en"
            tabIndex={0}
            aria-label={fmt(w.readerLabel, { id: prompt.id })}
            className="relative max-h-[38rem] overflow-y-auto p-5 text-sm leading-relaxed text-muted md:p-7"
          >
            {visible.length === 0 && <p>{w.noMatches}</p>}
            {visible.map((s) => (
              <section key={s.id} data-section={s.id} className="mb-6">
                {s.title &&
                  (s.level === 1 ? (
                    <h3 className="mb-2 font-display text-lg font-semibold text-fg">
                      <Inline text={s.title} query={q} />
                    </h3>
                  ) : (
                    <h4 className="mb-2 font-display font-semibold text-fg">
                      <Inline text={s.title} query={q} />
                    </h4>
                  ))}
                <Body text={s.body} query={q} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
