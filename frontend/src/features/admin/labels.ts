import type { Kind, Status } from './api'

export const KIND_LABEL: Record<Kind, string> = {
  contact: 'Message',
  collaboration: 'Project inquiry',
  feedback: 'Feedback',
}

export const STATUS_LABEL: Record<Status, string> = {
  new: 'New',
  in_progress: 'In progress',
  replied: 'Replied',
  archived: 'Archived',
}

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dubai',
})

/** Dates are shown in Dubai time, where the owner works. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  // SQLite returns naive timestamps (UTC); make them explicit before parsing.
  const value = /[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`
  return `${dateFmt.format(new Date(value))} GST`
}
