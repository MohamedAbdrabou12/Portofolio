import { Search, X } from 'lucide-react'
import { useDeferredValue, useId, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { SourceNotice } from '@/components/ui/SourceNotice'
import { bundled } from '@/features/content/bundled'
import { useProjects } from '@/features/content/hooks'
import type { Category, Domain, ProjectFilters } from '@/features/content/types'
import { cn } from '@/lib/cn'
import { fmt } from '@/lib/format'
import { ProjectCard } from './ProjectCard'

const CATEGORIES: Category[] = ['main', 'supporting', 'training']
const DOMAINS: Domain[] = ['backend', 'frontend', 'auth', 'database', 'devops']

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-9 rounded-full border px-3.5 text-sm transition-colors',
        active ? 'border-accent bg-accent text-accent-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      {children}
    </button>
  )
}

/** Search + filters, synced to the URL so results are shareable and survive back/forward. */
export function ProjectsExplorer() {
  const { t } = useI18n()
  const pt = t.pages.projects
  const [params, setParams] = useSearchParams()
  const searchId = useId()

  const filters: ProjectFilters = {
    q: params.get('q') ?? undefined,
    category: (CATEGORIES as string[]).includes(params.get('category') ?? '') ? (params.get('category') as Category) : undefined,
    domain: (DOMAINS as string[]).includes(params.get('domain') ?? '') ? (params.get('domain') as Domain) : undefined,
    tech: params.get('tech') ?? undefined,
  }
  const deferredQ = useDeferredValue(filters.q)
  const { data, isFetching, isError, isFetched, refetch } = useProjects({ ...filters, q: deferredQ })
  const projects = data?.data ?? []

  const techs = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of bundled.projects) for (const s of p.stack) counts.set(s, (counts.get(s) ?? 0) + 1)
    return [...counts.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([s]) => s)
  }, [])

  const set = (key: keyof ProjectFilters, value?: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const anyFilter = Boolean(filters.q || filters.category || filters.domain || filters.tech)

  return (
    <div>
      <div className="card p-4 md:p-5">
        <label htmlFor={searchId} className="sr-only">
          {pt.searchLabel}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            maxLength={80}
            value={filters.q ?? ''}
            onChange={(e) => set('q', e.target.value)}
            placeholder={pt.searchPlaceholder}
            className="h-12 w-full rounded-full border border-line bg-sunken ps-10 pe-4 text-base outline-none placeholder:text-muted focus:border-accent"
          />
        </div>

        <div className="mt-4 grid gap-3">
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="eyebrow me-2 mb-2 w-full sm:mb-0 sm:w-auto">{pt.filterCategory}</legend>
            <Chip active={!filters.category} onClick={() => set('category')}>{pt.all}</Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c} active={filters.category === c} onClick={() => set('category', filters.category === c ? undefined : c)}>
                {pt.categories[c]}
              </Chip>
            ))}
          </fieldset>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="eyebrow me-2 mb-2 w-full sm:mb-0 sm:w-auto">{pt.filterDomain}</legend>
            <Chip active={!filters.domain} onClick={() => set('domain')}>{pt.all}</Chip>
            {DOMAINS.map((d) => (
              <Chip key={d} active={filters.domain === d} onClick={() => set('domain', filters.domain === d ? undefined : d)}>
                {pt.domains[d]}
              </Chip>
            ))}
          </fieldset>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="eyebrow me-2 mb-2 w-full sm:mb-0 sm:w-auto">{pt.filterTech}</legend>
            {techs.map((s) => (
              <Chip key={s} active={filters.tech === s} onClick={() => set('tech', filters.tech === s ? undefined : s)}>
                {s}
              </Chip>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="mt-6 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm text-muted" aria-live="polite">
          {projects.length === 1 ? pt.resultsOne : fmt(pt.results, { n: projects.length })}
          {isFetching && <span className="ms-2 opacity-60">…</span>}
        </p>
        {anyFilter && (
          <button type="button" onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1 text-sm text-accent hover:underline">
            <X className="size-4" aria-hidden="true" />
            {pt.clear}
          </button>
        )}
      </div>

      <SourceNotice source={data?.source} settled={isFetched} />

      {isError ? (
        <div className="card mt-6 p-8 text-center" role="alert">
          <p className="text-muted">{t.common.errorBody}</p>
          <button type="button" onClick={() => refetch()} className="mt-3 text-accent hover:underline">{t.actions.retry}</button>
        </div>
      ) : projects.length === 0 ? (
        <p className="card mt-6 p-10 text-center text-muted">{pt.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
