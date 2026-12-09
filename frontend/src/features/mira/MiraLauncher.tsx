import { Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/app/providers/i18n'
import { MIRA_OPEN_EVENT, type MiraOpenDetail } from './bus'

const load = () => import('./MiraPanel')
const MiraPanel = lazy(load)

/** Floating entry point. The panel's code loads only when a visitor shows interest. */
export function MiraLauncher() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const [ask, setAsk] = useState<{ id: number; text: string } | null>(null)

  useEffect(() => {
    const onOpen = (e: Event) => {
      const question = (e as CustomEvent<MiraOpenDetail>).detail?.question?.trim()
      setMounted(true)
      setOpen(true)
      if (question) setAsk({ id: Date.now(), text: question })
    }
    window.addEventListener(MIRA_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(MIRA_OPEN_EVENT, onOpen)
  }, [])

  useEffect(() => {
    // Return focus to the launcher when the dialog closes.
    if (wasOpen.current && !open) buttonRef.current?.focus()
    wasOpen.current = open
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        hidden={open}
        aria-haspopup="dialog"
        onPointerEnter={() => void load()}
        onFocus={() => void load()}
        onClick={() => {
          setMounted(true)
          setOpen(true)
        }}
        className="bg-accent text-accent-fg fixed end-4 bottom-4 z-40 inline-flex size-12 items-center justify-center gap-2 rounded-full sm:size-auto sm:h-12 sm:px-5 text-sm font-medium shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 md:end-6 md:bottom-6"
      >
        <Sparkles className="size-5 sm:size-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">{t.mira.open}</span>
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <MiraPanel open={open} ask={ask} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
