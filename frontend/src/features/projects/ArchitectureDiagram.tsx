import { useState } from 'react'
import { useI18n } from '@/app/providers/i18n'
import type { Project } from '@/features/content/types'
import { cn } from '@/lib/cn'

/**
 * Interactive layered architecture: each layer is a focusable button; the selected layer's
 * components are listed beside the stack. Works with keyboard, touch and screen readers.
 */
export function ArchitectureDiagram({ architecture }: { architecture: NonNullable<Project['architecture']> }) {
  const { t, l } = useI18n()
  const name = (n: string) => t.pages.project.layers[n] ?? n
  const [active, setActive] = useState(0)
  const layers = architecture.layers
  const current = layers[active]

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="relative" role="group" aria-label={l({ en: "Architecture layers", ar: "طبقات المعمارية" })}>
        <ol className="grid gap-2">
          {layers.map((layer, i) => (
            <li key={layer.name} className="relative">
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-start transition-colors',
                  i === active ? 'border-accent bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]' : 'border-line hover:border-line-strong',
                )}
              >
                <span className="font-display font-medium">{name(layer.name)}</span>
                <span className="font-mono text-xs text-muted">L{i + 1}</span>
              </button>
              {i < layers.length - 1 && (
                <span aria-hidden="true" className="absolute start-6 -bottom-2 h-2 w-px bg-line-strong" />
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="card bg-sunken p-5" aria-live="polite">
        <p className="eyebrow">L{active + 1} / {current ? name(current.name) : null}</p>
        <ul className="mt-4 grid gap-2">
          {current?.items.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm">
              <span aria-hidden="true" className="bg-signal size-1.5 rounded-full" />
              {/* Component names are technical identifiers; keep their punctuation order in RTL. */}
              <span dir="ltr" lang="en">
                {item}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-line pt-4 text-sm leading-relaxed text-muted">{l(architecture.summary)}</p>
      </div>
    </div>
  )
}
