import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { corrections, loop } from '@/features/workflow/loop'
import { cn } from '@/lib/cn'
import { fmt } from '@/lib/format'
import { capabilities, TIER_ORDER, type Evidence, type Tier } from './capabilities'

const TIER_TONE: Record<Tier, string> = {
  client: 'border-[color-mix(in_oklab,var(--accent)_45%,transparent)] text-accent',
  portfolio: 'border-[color-mix(in_oklab,var(--signal)_45%,transparent)] text-signal',
  training: 'border-[color-mix(in_oklab,var(--success)_45%,transparent)] text-success',
  building: 'border-[color-mix(in_oklab,var(--warn)_50%,transparent)] text-warn',
  learning: 'border-line text-muted',
}

function TierTag({ tier }: { tier: Tier }) {
  const { t } = useI18n()
  const a = t.pages.about.aiProfile
  return (
    <span
      title={a.tierHints[tier]}
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[0.7rem] leading-5',
        TIER_TONE[tier],
      )}
    >
      {a.tiers[tier]}
    </span>
  )
}

function EvidenceLink({ e }: { e: Evidence }) {
  const { t, l } = useI18n()
  const cls = 'inline-flex items-center gap-1 text-xs text-muted underline-offset-4 hover:text-accent hover:underline'
  if (e.href.startsWith('/')) {
    return (
      <Link to={e.href} className={cls}>
        {l(e.label)}
      </Link>
    )
  }
  return (
    <a href={e.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {l(e.label)}
      <ArrowUpRight className="size-3 rtl:-scale-x-100" aria-hidden="true" />
      <span className="sr-only">{t.a11y.opensInNewTab}</span>
    </a>
  )
}

/** P003 §5: the AI-assisted engineering profile, with every claim tied to its evidence tier. */
export function AiProfileSection() {
  const { t, l } = useI18n()
  const a = t.pages.about.aiProfile
  const [tier, setTier] = useState<Tier | null>(null)
  const shown = tier ? capabilities.filter((c) => c.tiers.includes(tier)) : capabilities

  return (
    <Section id="ai-engineering" className="border-t border-line" labelledBy="ai-engineering-title">
      <SectionHeader
        id="ai-engineering-title"
        eyebrow={a.eyebrow}
        title={a.title}
        titleMuted={a.titleMuted}
        lede={<p>{a.lede}</p>}
      />

      <Reveal>
        <aside className="card mt-10 border-s-2 border-s-[var(--accent)] p-5 md:p-6">
          <h3 className="text-base font-semibold">{a.experienceTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{a.experience}</p>
        </aside>
      </Reveal>

      <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label={a.filterLabel}>
        {[null, ...TIER_ORDER].map((value) => {
          const active = tier === value
          const n = value ? capabilities.filter((c) => c.tiers.includes(value)).length : capabilities.length
          return (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={active}
              title={value ? a.tierHints[value] : undefined}
              onClick={() => setTier(value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                active
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line text-muted hover:border-accent hover:text-fg',
              )}
            >
              {value ? a.tiers[value] : a.all}
              <span className="ms-1.5 font-mono text-xs opacity-70">{n}</span>
            </button>
          )
        })}
        <p className="sr-only" aria-live="polite">
          {fmt(a.count, { n: shown.length })}
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.name.en} className="card flex flex-col p-5">
            <h3 className="font-semibold">{l(c.name)}</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.tiers.map((x) => (
                <TierTag key={x} tier={x} />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{l(c.note)}</p>
            {c.evidence.length > 0 && (
              <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4">
                <span className="eyebrow text-[0.65rem]">{a.evidence}</span>
                {c.evidence.map((e) => (
                  <EvidenceLink key={e.href} e={e} />
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-16 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <h3 className="text-xl font-semibold">{a.processTitle}</h3>
          <ol className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {loop.map((step, i) => (
              <li key={step.title.en} className="flex gap-3">
                <span className="pt-0.5 font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block text-sm font-medium">{l(step.title)}</span>
                  <span className="block text-sm leading-relaxed text-muted">{l(step.body)}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link
            to="/ai-workflow"
            className="mt-6 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
          >
            {a.processLink}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </Reveal>
        <Reveal delay={0.05}>
          <h3 className="text-xl font-semibold">{a.roleTitle}</h3>
          <ul className="mt-5 grid gap-3">
            {a.role.map((r) => (
              <li key={r} className="flex gap-3 text-sm leading-relaxed text-muted">
                <span aria-hidden="true" className="bg-accent mt-2 size-1 shrink-0 rounded-full" />
                {r}
              </li>
            ))}
          </ul>
          <h4 className="eyebrow mt-8">{a.correctionsTitle}</h4>
          <ul className="mt-3 grid gap-3">
            {corrections.slice(0, 3).map((c) => (
              <li key={c.title.en} className="card p-4">
                <p className="text-sm font-medium">{l(c.title)}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{l(c.body)}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}
