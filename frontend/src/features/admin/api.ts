import { apiFetch } from '@/lib/api'

/** Admin API (cookie session + CSRF header). Private data: never cached beyond the session. */
export type Kind = 'contact' | 'collaboration' | 'feedback'
export type Status = 'new' | 'in_progress' | 'replied' | 'archived'

export interface Session {
  email: string
  csrf_token: string
  expires_at: string
}

export interface SubmissionSummary {
  id: number
  kind: Kind
  status: Status
  name: string | null
  email: string | null
  subject: string | null
  preview: string
  created_at: string
  read: boolean
  notification_status: string | null
}

export interface NotificationRecord {
  id: number
  channel: string
  recipient: string
  status: 'pending' | 'sending' | 'sent' | 'failed'
  attempts: number
  last_error: string | null
  next_attempt_at: string | null
  sent_at: string | null
  provider: string | null
  created_at: string
}

export interface SubmissionDetail extends SubmissionSummary {
  message: string
  details: Record<string, unknown>
  read_at: string | null
  updated_at: string
  notes: { id: number; body: string; created_at: string; author_email: string | null }[]
  notifications: NotificationRecord[]
}

export interface Stats {
  total: number
  unread: number
  by_kind: Record<string, number>
  by_status: Record<string, number>
  notifications: Record<string, number>
  email_provider: 'disabled' | 'smtp' | 'resend'
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  size: number
}

export interface ListParams {
  kind?: Kind
  status?: Status
  unread?: boolean
  q?: string
  page?: number
}

const base = '/v1/admin'

function query(params: ListParams) {
  const qs = new URLSearchParams()
  if (params.kind) qs.set('kind', params.kind)
  if (params.status) qs.set('status', params.status)
  if (params.unread) qs.set('unread', 'true')
  if (params.q) qs.set('q', params.q)
  if (params.page && params.page > 1) qs.set('page', String(params.page))
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export function makeAdminApi(csrf: () => string | undefined) {
  const write = <T>(path: string, method: 'POST' | 'PATCH', body?: unknown) =>
    apiFetch<T>(`${base}${path}`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: {
        'X-CSRF-Token': csrf() ?? '',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
    })
  return {
    session: () => apiFetch<Session>(`${base}/auth/session`),
    login: (email: string, password: string) =>
      apiFetch<Session>(`${base}/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    logout: () => write<null>('/auth/logout', 'POST'),
    stats: () => apiFetch<Stats>(`${base}/stats`),
    list: (params: ListParams) =>
      apiFetch<Page<SubmissionSummary>>(`${base}/submissions${query(params)}`),
    get: (id: number) => apiFetch<SubmissionDetail>(`${base}/submissions/${id}`),
    update: (id: number, patch: { status?: Status; read?: boolean }) =>
      write<SubmissionDetail>(`/submissions/${id}`, 'PATCH', patch),
    addNote: (id: number, body: string) =>
      write<SubmissionDetail>(`/submissions/${id}/notes`, 'POST', { body }),
    retry: (id: number, notificationId: number) =>
      write<SubmissionDetail>(`/submissions/${id}/notifications/${notificationId}/retry`, 'POST'),
  }
}

export type AdminApi = ReturnType<typeof makeAdminApi>
