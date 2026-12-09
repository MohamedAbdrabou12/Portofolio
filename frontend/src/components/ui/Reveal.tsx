import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'up' | 'fade' | 'scale' | 'mask'

/**
 * Reveals its content once, when scrolled into view (CSS transitions on opacity/transform/clip-path,
 * see .reveal and .stagger in index.css). One IntersectionObserver per instance, disconnected after
 * the first hit; no scroll listeners. `stagger` reveals direct children one after another instead
 * (give each child `style={{ '--i': index }}`). Under reduced motion the CSS shows everything plainly.
 */
export function Reveal({
  children,
  delay = 0,
  variant = 'up',
  stagger = false,
  className,
}: {
  children: ReactNode
  delay?: number
  variant?: Variant
  stagger?: boolean
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      data-reveal={stagger || variant === 'up' ? undefined : variant}
      className={cn(stagger ? 'stagger' : 'reveal', shown && 'is-shown', className)}
      style={delay ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}
