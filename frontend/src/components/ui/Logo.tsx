import { useId } from 'react'
import { cn } from '@/lib/cn'

/** The "M" mark: two nodes joined by a signal trace. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--signal)" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="var(--bg-elev)" stroke="var(--line)" />
      <path
        d="M8 23V10l8 8 8-8v13"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="23" r="2.2" fill="var(--accent)" />
      <circle cx="24" cy="23" r="2.2" fill="var(--signal)" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn('text-[0.95rem] font-semibold tracking-tight whitespace-nowrap', className)}
      style={{ fontFamily: "'Space Grotesk Variable', ui-sans-serif, sans-serif" }}
      dir="ltr"
    >
      MOHAMED<span className="text-signal-gradient">.AI</span>
    </span>
  )
}
