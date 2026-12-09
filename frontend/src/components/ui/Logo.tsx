import { cn } from '@/lib/cn'

/**
 * The monogram: a single-stroke "m" whose last stem ends in the accent dot of ".ai".
 * Ink-on-paper in light mode, paper-on-ink in dark mode (it follows --fg / --bg).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-7 shrink-0', className)}>
      <rect width="32" height="32" rx="9" fill="var(--fg)" />
      <path
        d="M9 22v-7.2a3.3 3.3 0 0 1 6.6 0V22m0-7.2a3.3 3.3 0 0 1 6.6 0V19"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.2" cy="22.6" r="1.9" fill="var(--accent)" />
    </svg>
  )
}

/** "Mohamed Abdrabou.ai": the brand name, always Latin and left-to-right, in every locale. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'text-[0.95rem] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap',
        className,
      )}
      style={{ fontFamily: "'Inter Variable', ui-sans-serif, sans-serif" }}
      dir="ltr"
      translate="no"
    >
      Mohamed Abdrabou
      <span
        className="text-accent ms-px text-[1.12em] font-normal"
        style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', letterSpacing: 0 }}
      >
        .ai
      </span>
    </span>
  )
}

/** Plain-text brand, for titles and metadata. */
export const BRAND = 'Mohamed Abdrabou.ai'
