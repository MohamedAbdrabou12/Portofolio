import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Archive, ArrowLeft, Mail, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ApiError } from '@/lib/api'
import { useAdmin } from './context'
import type { Status, SubmissionDetail } from './api'
import { formatDate, KIND_LABEL, STATUS_LABEL } from './labels'
import { NotificationBadge } from './NotificationBadge'

const STATUSES: Status[] = ['new', 'in_progress', 'replied', 'archived']

export function SubmissionView() {
  const { api } = useAdmin()
  const id = Number(useParams().id)
  const client = useQueryClient()
  const key = ['admin', 'submission', id]
  const detail = useQuery({
    queryKey: key,
    queryFn: () => api.get(id),
    enabled: Number.isInteger(id) && id > 0,
  })

  const apply = (data: SubmissionDetail) => {
    client.setQueryData(key, data)
    void client.invalidateQueries({ queryKey: ['admin', 'list'] })
    void client.invalidateQueries({ queryKey: ['admin', 'stats'] })
  }
  const update = useMutation({
    mutationFn: (patch: { status?: Status; read?: boolean }) => api.update(id, patch),
    onSuccess: apply,
  })
  const retry = useMutation({ mutationFn: (nid: number) => api.retry(id, nid), onSuccess: apply })

  // Opening an unread submission marks it as read (once).
  const marked = useRef(false)
  useEffect(() => {
    if (detail.data && !detail.data.read && !marked.current) {
      marked.current = true
      update.mutate({ read: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.data])

  if (detail.isPending)
    return (
      <p role="status" className="font-mono text-sm text-muted">
        Loading…
      </p>
    )
  if (detail.error)
    return (
      <div className="grid gap-4">
        <BackLink />
        <p role="alert" className="text-danger">
          {detail.error instanceof ApiError && detail.error.status === 404
            ? 'Submission not found.'
            : 'Could not load this submission.'}
        </p>
      </div>
    )
  const s = detail.data
  const extra = Object.entries(s.details).filter(([, v]) => v !== null && v !== '')

  return (
    <div className="grid gap-6">
      <BackLink />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge tone="signal">{KIND_LABEL[s.kind]}</Badge>
            <Badge tone={s.status === 'new' ? 'accent' : 'neutral'}>{STATUS_LABEL[s.status]}</Badge>
            <span className="font-mono text-xs text-muted">#{s.id}</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold break-words">
            {s.subject ?? KIND_LABEL[s.kind]}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Received <time dateTime={s.created_at}>{formatDate(s.created_at)}</time>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Status</span>
            <select
              value={s.status}
              disabled={update.isPending}
              onChange={(e) => update.mutate({ status: e.target.value as Status })}
              className="rounded-full border border-line bg-sunken px-3 py-2 text-sm outline-none focus:border-accent"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABEL[st]}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="secondary"
            size="sm"
            disabled={update.isPending}
            onClick={() => update.mutate({ read: !s.read })}
          >
            Mark {s.read ? 'unread' : 'read'}
          </Button>
          {s.status !== 'archived' && (
            <Button
              variant="secondary"
              size="sm"
              disabled={update.isPending}
              onClick={() => update.mutate({ status: 'archived' })}
            >
              <Archive className="size-4" aria-hidden="true" />
              Archive
            </Button>
          )}
        </div>
      </div>
      {update.isError && (
        <p role="alert" className="text-danger text-sm">
          The change was not saved. Please try again.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="grid content-start gap-6">
          <section className="card p-5 md:p-6" aria-labelledby="msg-title">
            <h2 id="msg-title" className="eyebrow text-[0.7rem]">
              Message
            </h2>
            <p className="mt-3 leading-relaxed break-words whitespace-pre-wrap">{s.message}</p>
            {s.email && (
              <a
                href={`mailto:${s.email}?subject=${encodeURIComponent(`Re: ${s.subject ?? 'your message'}`)}`}
                className="mt-5 inline-flex items-center gap-2 text-sm text-accent hover:underline"
              >
                <Mail className="size-4" aria-hidden="true" />
                Reply to {s.email}
              </a>
            )}
          </section>
          <Notes submission={s} onSaved={apply} />
        </div>

        <aside className="grid content-start gap-6">
          <section className="card p-5" aria-labelledby="sender-title">
            <h2 id="sender-title" className="eyebrow text-[0.7rem]">
              Details
            </h2>
            <dl className="mt-3 grid gap-2 text-sm">
              <Row label="Name" value={s.name} />
              <Row label="Email" value={s.email} />
              {extra.map(([k, v]) => (
                <Row key={k} label={k.replace(/_/g, ' ')} value={String(v)} />
              ))}
              <Row label="Read" value={s.read_at ? formatDate(s.read_at) : 'Not yet'} />
            </dl>
          </section>
          <section className="card p-5" aria-labelledby="notif-title">
            <h2 id="notif-title" className="eyebrow text-[0.7rem]">
              Email notification
            </h2>
            {s.notifications.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                No notification was queued for this submission.
              </p>
            ) : (
              <ul className="mt-3 grid gap-3 text-sm">
                {s.notifications.map((n) => (
                  <li key={n.id} className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <NotificationBadge status={n.status} />
                      <span className="text-xs text-muted">
                        {n.attempts} attempt{n.attempts === 1 ? '' : 's'}
                        {n.provider ? ` · ${n.provider}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-muted">To {n.recipient}</p>
                    {n.sent_at && (
                      <p className="text-xs text-muted">Sent {formatDate(n.sent_at)}</p>
                    )}
                    {n.status === 'pending' && n.next_attempt_at && (
                      <p className="text-xs text-muted">
                        Next attempt {formatDate(n.next_attempt_at)}
                      </p>
                    )}
                    {n.last_error && (
                      <p className="text-warn font-mono text-xs break-words">{n.last_error}</p>
                    )}
                    {n.status === 'failed' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="justify-self-start"
                        disabled={retry.isPending}
                        onClick={() => retry.mutate(n.id)}
                      >
                        <RotateCcw className="size-4" aria-hidden="true" />
                        Retry delivery
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

function Notes({
  submission,
  onSaved,
}: {
  submission: SubmissionDetail
  onSaved: (d: SubmissionDetail) => void
}) {
  const { api } = useAdmin()
  const [body, setBody] = useState('')
  const add = useMutation({
    mutationFn: () => api.addNote(submission.id, body),
    onSuccess: (d) => {
      setBody('')
      onSaved(d)
    },
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (body.trim()) add.mutate()
  }
  return (
    <section className="card p-5 md:p-6" aria-labelledby="notes-title">
      <h2 id="notes-title" className="eyebrow text-[0.7rem]">
        Internal notes
      </h2>
      {submission.notes.length > 0 ? (
        <ol className="mt-3 grid gap-3">
          {submission.notes.map((n) => (
            <li key={n.id} className="rounded-xl bg-sunken p-3 text-sm">
              <p className="break-words whitespace-pre-wrap">{n.body}</p>
              <p className="mt-1 text-xs text-muted">
                {n.author_email ?? 'Former admin'} · {formatDate(n.created_at)}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">No notes yet. Notes are private to the dashboard.</p>
      )}
      <form onSubmit={submit} className="mt-4 grid gap-2">
        <label htmlFor="note" className="sr-only">
          Add a note
        </label>
        <textarea
          id="note"
          rows={3}
          maxLength={5000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add a private note…"
          className="rounded-xl border border-line bg-sunken px-4 py-3 text-sm outline-none focus:border-accent"
        />
        {add.isError && (
          <p role="alert" className="text-danger text-sm">
            The note was not saved.
          </p>
        )}
        <Button
          type="submit"
          size="sm"
          className="justify-self-end"
          disabled={add.isPending || !body.trim()}
        >
          Add note
        </Button>
      </form>
    </section>
  )
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-2">
      <dt className="text-muted capitalize">{label}</dt>
      <dd className="min-w-0 break-words">{value ?? '—'}</dd>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to inbox
    </Link>
  )
}
