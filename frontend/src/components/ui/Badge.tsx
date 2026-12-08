import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'neutral' | 'accent' | 'signal' | 'success' | 'warn'

const tones: Record<Tone, string> = {
  neutral: 'border-line text-muted',
  accent: 'border-[color-mix(in_oklab,var(--accent)_40%,transparent)] text-accent',
  signal: 'border-[color-mix(in_oklab,var(--signal)_40%,transparent)] text-signal',
  success: 'border-[color-mix(in_oklab,var(--success)_40%,transparent)] text-success',
  warn: 'border-[color-mix(in_oklab,var(--warn)_45%,transparent)] text-warn',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[0.72rem] leading-5',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
