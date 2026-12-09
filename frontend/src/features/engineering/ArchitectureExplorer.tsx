import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/app/providers/i18n'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { flows, layers, nodes, repoUrl, type ArchNode } from './architecture'

const STEP_MS = 2600

/**
 * Interactive model of this platform. "Explore" mode: pick any component to see what it does and
 * where its code lives. Flow mode: step through a real request path, node by node.
 */
export function ArchitectureExplorer() {
  const { t, l, dir } = useI18n()
  const e = t.pages.engineering.explorer
  const reduced = useReducedMotion()
  const [flowId, setFlowId] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [selected, setSelected] = useState<string>('spa')

  const flow = flows.find((f) => f.id === flowId) ?? null
  const activeId = flow ? (flow.steps[step]?.node ?? selected) : selected
  const active = nodes.find((n) => n.id === activeId) ?? nodes[0]!

  // Step numbers per node for the current flow (a node can appear more than once).
  const stepsByNode = useMemo(() => {
    const map = new Map<string, number[]>()
    flow?.steps.forEach((s, i) => map.set(s.node, [...(map.get(s.node) ?? []), i + 1]))
    return map
  }, [flow])

  useEffect(() => {
    if (!flow || !playing) return
    const id = window.setTimeout(() => {
      if (step >= flow.steps.length - 1) setPlaying(false)
      else setStep(step + 1)
    }, STEP_MS)
    return () => window.clearTimeout(id)
  }, [flow, playing, step])

  const chooseFlow = (id: string | null) => {
    setFlowId(id)
    setStep(0)
    setPlaying(id !== null && !reduced)
  }
  const go = (delta: number) => {
    if (!flow) return
    setPlaying(false)
    setStep((s) => Math.min(flow.steps.length - 1, Math.max(0, s + delta)))
  }
  const Prev = dir === 'rtl' ? ChevronRight : ChevronLeft
  const Next = dir === 'rtl' ? ChevronLeft : ChevronRight

  return (
    <div className="grid gap-6">
      <div role="group" aria-label={e.modeLabel} className="flex flex-wrap gap-2">
        <ModeButton pressed={!flow} onClick={() => chooseFlow(null)}>
          {e.explore}
        </ModeButton>
        {flows.map((f) => (
          <ModeButton key={f.id} pressed={flowId === f.id} onClick={() => chooseFlow(f.id)}>
            {l(f.name)}
          </ModeButton>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <div className="card relative flex flex-col overflow-hidden p-4 md:p-6">
          <div
            aria-hidden="true"
            className="bg-grid pointer-events-none absolute inset-0 opacity-40"
          />
          <ol className="relative grid gap-3">
            {layers.map((layer, li) => (
              <li key={layer.id} className="grid gap-2 md:grid-cols-[9.5rem_1fr] md:items-center">
                <p className="eyebrow text-[0.7rem]">
                  <span className="text-accent">L{li + 1}</span> {l(layer.name)}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {nodes
                    .filter((n) => n.layer === layer.id)
                    .map((n) => (
                      <li key={n.id}>
                        <NodeButton
                          node={n}
                          active={n.id === activeId}
                          inFlow={stepsByNode.has(n.id)}
                          dimmed={Boolean(flow) && !stepsByNode.has(n.id)}
                          steps={stepsByNode.get(n.id)}
                          plannedLabel={e.planned}
                          onSelect={() => {
                            if (flow) {
                              const first = flow.steps.findIndex((s) => s.node === n.id)
                              if (first >= 0) {
                                setPlaying(false)
                                setStep(first)
                                return
                              }
                            }
                            chooseFlow(null)
                            setSelected(n.id)
                          }}
                        />
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>

          {!flow && (
            <p className="relative mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-8 text-xs text-muted">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-2 rounded-full bg-success" />
                {e.live}
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-5 rounded border border-dashed border-line-strong"
                />
                {e.planned}
              </span>
              <span>{e.hint}</span>
            </p>
          )}
          {flow && (
            <div className="relative mt-6 border-t border-line pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-xs text-muted" aria-live="polite">
                  {e.step} {step + 1}/{flow.steps.length}
                </p>
                <div className="flex gap-2">
                  <IconButton label={e.prev} onClick={() => go(-1)} disabled={step === 0}>
                    <Prev className="size-4" />
                  </IconButton>
                  <IconButton
                    label={playing ? e.pause : e.play}
                    onClick={() => {
                      if (!playing && step >= flow.steps.length - 1) setStep(0)
                      setPlaying(!playing)
                    }}
                  >
                    {playing ? (
                      <Pause className="size-4" />
                    ) : (
                      <Play className="size-4 rtl:-scale-x-100" />
                    )}
                  </IconButton>
                  <IconButton
                    label={e.next}
                    onClick={() => go(1)}
                    disabled={step === flow.steps.length - 1}
                  >
                    <Next className="size-4" />
                  </IconButton>
                </div>
              </div>
              <ol className="mt-4 grid gap-1.5">
                {flow.steps.map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false)
                        setStep(i)
                      }}
                      aria-current={i === step ? 'step' : undefined}
                      className={cn(
                        'flex w-full gap-3 rounded-lg px-3 py-2 text-start text-sm transition-colors',
                        i === step
                          ? 'bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-fg'
                          : 'text-muted hover:text-fg',
                      )}
                    >
                      <span className="font-mono text-xs text-accent tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{l(s.text)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <NodeDetails node={active} />
      </div>
    </div>
  )
}

function ModeButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'min-h-10 rounded-full border px-4 text-sm transition-colors',
        pressed
          ? 'border-accent bg-accent text-accent-fg'
          : 'border-line text-muted hover:border-line-strong hover:text-fg',
      )}
    >
      {children}
    </button>
  )
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-fg disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function NodeButton({
  node,
  active,
  inFlow,
  dimmed,
  steps,
  plannedLabel,
  onSelect,
}: {
  node: ArchNode
  active: boolean
  inFlow: boolean
  dimmed: boolean
  steps?: number[]
  plannedLabel: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'relative flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-all duration-300',
        active
          ? 'border-accent bg-[color-mix(in_oklab,var(--accent)_16%,var(--surface))] shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)]'
          : inFlow
            ? 'border-[color-mix(in_oklab,var(--signal)_45%,transparent)] bg-surface'
            : 'border-line bg-surface hover:border-line-strong',
        dimmed && 'opacity-45',
        node.status === 'planned' && 'border-dashed',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-2 rounded-full', node.status === 'live' ? 'bg-success' : 'bg-muted')}
      />
      <span className="font-medium">{node.name}</span>
      {node.status === 'planned' && <span className="sr-only">({plannedLabel})</span>}
      {steps && (
        <span aria-hidden="true" className="font-mono text-[0.68rem] text-signal">
          {steps.join('·')}
        </span>
      )}
    </button>
  )
}

function NodeDetails({ node }: { node: ArchNode }) {
  const { t, l } = useI18n()
  const e = t.pages.engineering.explorer
  return (
    <section aria-live="polite" aria-labelledby="node-title" className="card p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="node-title" className="text-xl font-semibold">
          {node.name}
        </h3>
        <Badge tone={node.status === 'live' ? 'success' : 'warn'}>
          {node.status === 'live' ? e.live : e.planned}
        </Badge>
      </div>
      <p className="mt-3 leading-relaxed text-muted">{l(node.summary)}</p>
      <h4 className="eyebrow mt-6 mb-2 text-[0.7rem]">{e.responsibilities}</h4>
      <ul className="grid gap-1.5 text-sm">
        {node.responsibilities.map((r) => (
          <li key={r.en} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
            {l(r)}
          </li>
        ))}
      </ul>
      <h4 className="eyebrow mt-6 mb-2 text-[0.7rem]">{e.tech}</h4>
      <div className="flex flex-wrap gap-1.5">
        {node.tech.map((x) => (
          <Badge key={x}>{x}</Badge>
        ))}
      </div>
      <h4 className="eyebrow mt-6 mb-2 text-[0.7rem]">{e.code}</h4>
      <ul className="grid gap-1">
        {node.files.map((f) => (
          <li key={f}>
            <a
              href={repoUrl(f)}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
            >
              {f}
              <ExternalLink className="size-3" aria-hidden="true" />
              <span className="sr-only">{t.a11y.opensInNewTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
