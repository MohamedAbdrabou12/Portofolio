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
      <p className="eyebrow mb-4">
        {index && <span className="text-accent">{index} / </span>}
        {eyebrow}
      </p>
      <H
        id={id}
        className={cn(
          'font-semibold',
          H === 'h1'
            ? 'text-[clamp(2.25rem,6vw,4.25rem)] leading-[1.05]'
            : 'text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1]',
        )}
      >
        {title}
        {titleMuted && (
          <>
            <br />
            <span className="text-muted">{titleMuted}</span>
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
}: {
  children: ReactNode
  className?: string
  id?: string
  labelledBy?: string
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('py-20 md:py-28', className)}>
      <div className="container-page">{children}</div>
    </section>
  )
}
