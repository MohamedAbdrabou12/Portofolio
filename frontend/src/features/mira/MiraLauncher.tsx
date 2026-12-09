import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { cn } from '@/lib/cn'
import { MIRA_OPEN_EVENT, type MiraOpenDetail } from './bus'
import { MiraBot } from './MiraBot'
import { getMiraMood, reactMira, setMiraMood, useMiraMood } from './mood'

const load = () => import('./MiraPanel')
const MiraPanel = lazy(load)

const GREETED_KEY = 'mai-mira-greeted'
const HINT_GAP_MS = 14000

/**
 * MIRA's floating character (P010). It greets once per visit, leans with the scroll, reacts to the
 * sections a visitor reaches, and opens the real assistant panel on click. The panel's code loads
 * only when a visitor shows interest.
 */
export function MiraLauncher() {
  const { t } = useI18n()
  const m = t.mira
  const { pathname } = useLocation()
  const reduced = useReducedMotion()
  const mood = useMiraMood()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [ask, setAsk] = useState<{ id: number; text: string } | null>(null)
  const [bubble, setBubble] = useState<string | null>(null)
  const [lean, setLean] = useState<-1 | 0 | 1>(0)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const lastHint = useRef(0)
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function say(text: string, ms = 4200) {
    clearTimeout(bubbleTimer.current)
    setBubble(text)
    bubbleTimer.current = setTimeout(() => setBubble(null), ms)
  }

  function openPanel() {
    setBubble(null)
    setMounted(true)
    setOpen(true)
    setMiraMood('idle')
  }

  // Open requests from anywhere on the site (bus.ts).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const question = (e as CustomEvent<MiraOpenDetail>).detail?.question?.trim()
      openPanel()
      if (question) setAsk({ id: Date.now(), text: question })
    }
    window.addEventListener(MIRA_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(MIRA_OPEN_EVENT, onOpen)
  }, [])

  // Closing the panel minimizes MIRA: return focus, then a short nap.
  useEffect(() => {
    if (wasOpen.current && !open) {
      buttonRef.current?.focus({ preventScroll: true })
      setMiraMood('sleep', 30000)
    }
    wasOpen.current = open
  }, [open])

  // A friendly wave once per visit.
  useEffect(() => {
    let greeted = false
    try {
      greeted = sessionStorage.getItem(GREETED_KEY) === '1'
      sessionStorage.setItem(GREETED_KEY, '1')
    } catch {
      /* storage unavailable: greet anyway */
    }
    if (greeted) return
    const id = setTimeout(() => {
      setMiraMood('greet', 2200)
      say(m.bubble.hello, 5200)
      lastHint.current = Date.now()
    }, 1400)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Lean with the direction of the scroll (one passive listener, at most one update per frame,
  // and a state change only when the direction changes).
  useEffect(() => {
    if (reduced) return
    let lastY = window.scrollY
    let frame = 0
    let settle: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        const dir = y > lastY + 2 ? 1 : y < lastY - 2 ? -1 : 0
        lastY = y
        if (dir) setLean(dir)
        clearTimeout(settle)
        settle = setTimeout(() => setLean(0), 450)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      clearTimeout(settle)
    }
  }, [reduced])

  // React (once per page view) to sections that carry a hint, at most one bubble every 14 s
  // (text bubbles from md up; on phones she only changes expression).
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const seen = new Set<string>()
    const hints = m.bubble.sections as Record<string, string>
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.miraHint ?? ''
          if (!entry.isIntersecting || seen.has(key) || !hints[key]) continue
          seen.add(key)
          if (getMiraMood() === 'sleep' || Date.now() - lastHint.current < HINT_GAP_MS) continue
          lastHint.current = Date.now()
          reactMira('curious', 2600)
          // On small screens a mid-page bubble would cover content: MIRA only reacts there.
          if (window.matchMedia('(min-width: 768px)').matches) say(hints[key])
        }
      },
      { threshold: 0.35 },
    )
    // Wait for the page to render its sections.
    const id = setTimeout(() => {
      document.querySelectorAll<HTMLElement>('[data-mira-hint]').forEach((el) => io.observe(el))
    }, 600)
    return () => {
      clearTimeout(id)
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => () => clearTimeout(bubbleTimer.current), [])

  const wake = () => {
    void load()
    if (getMiraMood() === 'sleep') setMiraMood('idle')
  }

  return (
    <>
      <div
        hidden={open}
        className="mira-dock fixed end-3 bottom-3 z-40 flex items-end gap-2 md:end-6 md:bottom-6"
      >
        {bubble && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={openPanel}
            className="mira-bubble glass mb-12 max-w-[14rem] rounded-2xl rounded-ee-md border border-line px-3.5 py-2.5 text-start text-[0.8rem] leading-snug text-fg shadow-card max-sm:max-w-[11.5rem]"
          >
            {bubble}
          </button>
        )}
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="dialog"
          aria-label={m.openLabel}
          onPointerEnter={wake}
          onFocus={wake}
          onClick={openPanel}
          className="group relative grid size-16 place-items-center rounded-full md:size-[4.5rem]"
        >
          <span
            aria-hidden="true"
            className="absolute inset-1 rounded-full bg-[color-mix(in_oklab,var(--bg-elev)_80%,transparent)] shadow-card ring-1 ring-line transition-transform duration-300 group-hover:scale-105"
          />
          <MiraBot mood={mood} lean={lean} className="relative size-[3.4rem] md:size-[3.9rem]" />
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -top-1 end-0 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[0.58rem] font-semibold tracking-wider text-accent-fg',
              mood === 'sleep' && 'opacity-60',
            )}
          >
            MIRA
          </span>
        </button>
      </div>
      {mounted && (
        <Suspense fallback={null}>
          <MiraPanel open={open} ask={ask} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
