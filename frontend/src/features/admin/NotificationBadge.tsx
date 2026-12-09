import { Badge } from '@/components/ui/Badge'

export function NotificationBadge({ status }: { status: string | null }) {
  if (!status) return <Badge>no email</Badge>
  const tone = status === 'sent' ? 'success' : status === 'failed' ? 'warn' : 'neutral'
  const label =
    status === 'sent' ? 'email sent' : status === 'failed' ? 'email failed' : `email ${status}`
  return <Badge tone={tone}>{label}</Badge>
}
