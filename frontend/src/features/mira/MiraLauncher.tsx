import { Sparkles } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/app/providers/i18n'

const load = () => import('./MiraPanel')
const MiraPanel = lazy(load)

/** Floating entry point. The panel's code loads only when a visitor shows interest. */
export function MiraLauncher() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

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
        className="bg-accent text-accent-fg fixed end-4 bottom-4 z-40 inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 md:end-6 md:bottom-6"
      >
        <Sparkles className="size-4" aria-hidden="true" />
        {t.mira.open}
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <MiraPanel open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
