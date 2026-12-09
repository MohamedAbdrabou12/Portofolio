import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AlertTriangle, Inbox as InboxIcon, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import { useAdmin } from './context'
import type { Kind, ListParams, Status } from './api'
import { formatDate, KIND_LABEL, STATUS_LABEL } from './labels'
import { NotificationBadge } from './NotificationBadge'

const KINDS: (Kind | undefined)[] = [undefined, 'contact', 'collaboration', 'feedback']
const STATUSES: Status[] = ['new', 'in_progress', 'replied', 'archived']

export function Inbox() {
  const { api } = useAdmin()
  const [params, setParams] = useSearchParams()
  const filters: ListParams = {
    kind: (params.get('kind') as Kind | null) ?? undefined,
    status: (params.get('status') as Status | null) ?? undefined,
    unread: params.get('unread') === '1',
    q: params.get('q') ?? undefined,
    page: Number(params.get('page') ?? '1') || 1,
  }
  const [search, setSearch] = useState(filters.q ?? '')

  const set = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: true })
  }

  // Debounced search → URL.
  useEffect(() => {
    const id = window.setTimeout(() => {
      if ((search.trim() || undefined) !== filters.q) set('q', search.trim() || undefined)
    }, 300)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const stats = useQuery({ queryKey: ['admin', 'stats'], queryFn: api.stats })
  const list = useQuery({
    queryKey: ['admin', 'list', filters],
    queryFn: () => api.list(filters),
    placeholderData: keepPreviousData,
  })
  const pages = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.size)) : 1
  const failed = stats.data?.notifications.failed ?? 0
  const pending = stats.data?.notifications.pending ?? 0

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="mt-1 text-3xl font-semibold">Submissions</h1>
        </div>
        {stats.data && (
          <dl className="grid grid-cols-2 gap-3 text-sm sm:flex sm:flex-wrap">
            <Stat label="Unread" value={stats.data.unread} tone="accent" />
            <Stat label="Total" value={stats.data.total} />
            <Stat label="Emails sent" value={stats.data.notifications.sent ?? 0} />
            <Stat label="Email failures" value={failed} tone={failed ? 'danger' : undefined} />
          </dl>
        )}
      </div>

      {stats.data?.email_provider === 'disabled' && (
        <p role="status" className="card flex gap-3 p-4 text-sm">
          <AlertTriangle className="text-warn mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Email notifications are <strong>not configured</strong>. Every submission is stored and
            listed here; {pending} notification{pending === 1 ? ' is' : 's are'} queued and will be
            sent once <code className="font-mono">EMAIL_PROVIDER</code> and its credentials are set
            on the server.
          </span>
        </p>
      )}

      <div className="card grid gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by type">
          {KINDS.map((k) => (
            <button
              key={k ?? 'all'}
              type="button"
              aria-pressed={filters.kind === k}
              onClick={() => set('kind', k)}
              className={cn(
                'min-h-9 rounded-full border px-3.5 text-sm',
                filters.kind === k
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line text-muted hover:text-fg',
              )}
            >
              {k ? KIND_LABEL[k] : 'All'}
              {k && stats.data?.by_kind[k] ? (
                <span className="ms-1.5 font-mono text-xs opacity-75">{stats.data.by_kind[k]}</span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-52 flex-1">
            <span className="sr-only">Search submissions</span>
            <Search
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject, message…"
              className="w-full rounded-full border border-line bg-sunken py-2 ps-9 pe-4 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Status</span>
            <select
              value={filters.status ?? ''}
              onChange={(e) => set('status', e.target.value || undefined)}
              className="rounded-full border border-line bg-sunken px-3 py-2 text-sm outline-none focus:border-accent"
            >
              <option value="">Open (not archived)</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.unread}
              onChange={(e) => set('unread', e.target.checked ? '1' : undefined)}
              className="size-4 accent-[var(--accent)]"
            />
            Unread only
          </label>
        </div>
      </div>

      {list.isError ? (
        <p role="alert" className="text-danger">
          Could not load submissions.
        </p>
      ) : list.data && list.data.items.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-10 text-center text-muted">
          <InboxIcon className="size-8" aria-hidden="true" />
          <p>No submissions match these filters.</p>
        </div>
      ) : (
        <ul className="grid gap-2" aria-busy={list.isFetching}>
          {list.data?.items.map((s) => (
            <li key={s.id}>
              <Link
                to={`/admin/submissions/${s.id}`}
                className={cn(
                  'card card-interactive grid gap-1 p-4 md:grid-cols-[1fr_auto] md:items-center md:gap-4',
                  !s.read && 'border-s-4 border-s-accent',
                )}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!s.read && <span className="sr-only">Unread.</span>}
                    <span className={cn('truncate', !s.read ? 'font-semibold' : 'font-medium')}>
                      {s.subject ?? KIND_LABEL[s.kind]}
                    </span>
                    <Badge tone="signal">{KIND_LABEL[s.kind]}</Badge>
                    <Badge tone={s.status === 'new' ? 'accent' : 'neutral'}>
                      {STATUS_LABEL[s.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    <span className="text-fg">{s.name ?? s.email ?? 'Anonymous'}</span> ·{' '}
                    {s.preview}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted md:justify-end">
                  <NotificationBadge status={s.notification_status} />
                  <time dateTime={s.created_at} className="font-mono">
                    {formatDate(s.created_at)}
                  </time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            disabled={(filters.page ?? 1) <= 1}
            onClick={() => set('page', String((filters.page ?? 1) - 1))}
            className="rounded-full border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-muted">
            {filters.page} / {pages}
          </span>
          <button
            type="button"
            disabled={(filters.page ?? 1) >= pages}
            onClick={() => set('page', String((filters.page ?? 1) + 1))}
            className="rounded-full border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  )
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone?: 'accent' | 'danger'
}) {
  return (
    <div className="card min-w-24 px-4 py-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd
        className={cn(
          'font-display text-xl font-semibold tabular-nums',
          tone === 'accent' && 'text-accent',
          tone === 'danger' && 'text-danger',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
