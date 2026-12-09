import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Reveal } from './Reveal'

interface SectionHeaderProps {
  index?: string
  eyebrow: string
  title: string
  /** Second headline line, rendered muted (the "two-line" pattern). */
  titleMuted?: string
  lede?: ReactNode
  align?: 'start' | 'center'
  as?: 'h1' | 'h2'
  id?: string
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  titleMuted,
  lede,
  align = 'start',
  as: H = 'h2',
  id,
}: SectionHeaderProps) {
  const content = (
    <>
      <p className="eyebrow mb-4 flex items-center gap-2.5">
        {index && (
          <>
            <span className="text-accent">{index}</span>
            <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
          </>
        )}
        {eyebrow}
      </p>
      <H
        id={id}
        className={cn(
          'font-semibold tracking-[-0.02em] text-balance',
          H === 'h1'
            ? 'text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.06]'
            : 'text-[clamp(1.6rem,3.2vw,2.35rem)] leading-[1.12]',
        )}
      >
        {title}
        {titleMuted && (
          <>
            <br />
            <span className="serif-accent text-muted">{titleMuted}</span>
          </>
        )}
      </H>
      {lede && <div className="prose-signal mt-5 text-base md:text-lg">{lede}</div>}
    </>
  )
  const box = cn('max-w-3xl', align === 'center' && 'mx-auto text-center')
  // A page title is the largest paint: it only lifts on load, it is never hidden waiting to scroll in.
  if (H === 'h1') return <div className={cn('lift', box)}>{content}</div>
  return <Reveal className={box}>{content}</Reveal>
}

export function Section({
  children,
  className,
  id,
  labelledBy,
  hint,
}: {
  children: ReactNode
  className?: string
  id?: string
  labelledBy?: string
  /** Key into `mira.bubble.sections`: MIRA reacts when this section scrolls into view. */
  hint?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-mira-hint={hint}
      className={cn('py-16 md:py-24', className)}
    >
      <div className="container-page">{children}</div>
    </section>
  )
}
