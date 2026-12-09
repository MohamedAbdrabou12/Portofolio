import { ArrowRight, ArrowUpRight, Boxes, BrainCircuit, Database, LayoutPanelTop, ServerCog, ShieldCheck, Wrench } from 'lucide-react'
import type { CSSProperties } from 'react'
import { CTA_ROUTE } from '@/app/nav'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { bundled } from '@/features/content/bundled'
import { useProjects } from '@/features/content/hooks'
import { MiraBot } from '@/features/mira/MiraBot'
import { openMira } from '@/features/mira/bus'
import { useMiraMood } from '@/features/mira/mood'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { ExperienceTimeline } from '@/pages/ExperiencePage'
import { site } from '@/lib/site'

const capIcons = [ServerCog, LayoutPanelTop, Database, BrainCircuit, Wrench]
const idx = (i: number) => ({ '--i': i }) as CSSProperties

/** What I build: an editorial index rather than a grid of identical cards. */
export function Capabilities() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="caps-title" hint="caps" className="border-t border-line">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader id="caps-title" index="01" eyebrow={h.capEyebrow} title={h.capTitle} titleMuted={h.capTitleMuted} />
        </div>
        <Reveal stagger>
          <ol className="border-t border-line">
            {h.caps.map((c, i) => {
              const Icon = capIcons[i] ?? Boxes
              return (
                <li
                  key={c.title}
                  style={idx(i)}
                  className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-line py-6 sm:grid-cols-[2.5rem_minmax(0,14rem)_minmax(0,1fr)] sm:gap-x-6"
                >
                  <span className="grid size-10 place-items-center rounded-xl border border-line bg-elev text-accent transition-colors group-hover:border-accent">
                    <Icon className="size-[1.1rem]" aria-hidden="true" />
                  </span>
                  <h3 className="self-center font-semibold">{c.title}</h3>
                  <p className="col-start-2 text-sm leading-relaxed text-muted sm:col-start-3 sm:row-start-1 sm:self-center">
                    {c.body}
                  </p>
                </li>
              )
            })}
          </ol>
        </Reveal>
      </div>
    </Section>
  )
}

export function FeaturedWork() {
  const { t } = useI18n()
  const h = t.pages.home
  const { data } = useProjects({})
  const featured = (data?.data ?? bundled.projects).filter((p) => p.featured).slice(0, 4)
  return (
    <Section labelledBy="work-title" hint="work" className="border-t border-line">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader id="work-title" index="02" eyebrow={h.workEyebrow} title={h.workTitle} titleMuted={h.workTitleMuted} />
        <ButtonLink to="/projects" variant="secondary">
          {h.workCta}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </ButtonLink>
      </div>
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {featured.map((p, i) => (
          <li key={p.slug}>
            <Reveal delay={(i % 2) * 0.08} variant="scale" className="h-full">
              <ProjectCard project={p} index={i} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Meet MIRA: the character, what she can and cannot do, and real questions that open her. */
export function MeetMira() {
  const { t } = useI18n()
  const h = t.pages.home
  const mood = useMiraMood()
  return (
    <Section labelledBy="meet-title" hint="mira" className="border-t border-line">
      <div className="card relative isolate overflow-hidden p-6 sm:p-10 lg:p-12">
        <div aria-hidden="true" className="aura absolute inset-0 -z-10 opacity-80" />
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <div className="min-w-0">
            <SectionHeader id="meet-title" index="03" eyebrow={h.meetEyebrow} title={h.meetTitle} titleMuted={h.meetTitleMuted} lede={<p>{h.meetBody}</p>} />
            <Reveal stagger className="mt-8">
              <ul className="flex flex-wrap gap-2" aria-label={t.mira.suggestionsLabel}>
                {t.mira.suggestions.map((q, i) => (
                  <li key={q} style={idx(i)}>
                    <button
                      type="button"
                      onClick={() => openMira(q)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-bg/60 px-4 text-start text-sm transition-colors hover:border-accent hover:text-accent"
                    >
                      {q}
                      <ArrowUpRight className="size-3.5 shrink-0 opacity-60 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>
            <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              {h.meetNote}
            </p>
          </div>
          <Reveal variant="scale" className="order-first mx-auto w-40 sm:w-52 lg:order-none lg:w-64">
            <button
              type="button"
              onClick={() => openMira()}
              aria-label={t.mira.openLabel}
              className="block w-full rounded-[2rem] transition-transform hover:-translate-y-1"
            >
              <MiraBot mood={mood === 'sleep' ? 'idle' : mood} className="w-full" />
            </button>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

export function Principles() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="principles-title" className="border-t border-line">
      <SectionHeader id="principles-title" index="04" eyebrow={h.principlesEyebrow} title={h.principlesTitle} titleMuted={h.principlesTitleMuted} />
      <Reveal stagger className="mt-12">
        <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line md:grid-cols-2">
          {h.principles.map((p, i) => (
            <li key={p.title} style={idx(i)} className="bg-elev p-6 md:p-8">
              <p className="serif-accent text-2xl">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  )
}

export function HumanAi() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="ai-title" className="border-t border-line">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
        <SectionHeader id="ai-title" index="05" eyebrow={h.aiEyebrow} title={h.aiTitle} titleMuted={h.aiTitleMuted} lede={<p>{h.aiBody}</p>} />
        <div>
          <Reveal stagger>
            <ol className="relative grid gap-2 border-s border-line-strong ps-5" aria-label={h.aiEyebrow}>
              {h.aiSteps.map((s, i) => (
                <li key={s} style={idx(i)} className="relative flex items-center gap-3 text-sm">
                  <span aria-hidden="true" className="absolute -start-[1.53rem] size-2 rounded-full border border-accent bg-bg" />
                  <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
                  {s}
                </li>
              ))}
            </ol>
          </Reveal>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonAnchor
              href={`${site.contact.repository}/blob/main/docs/prompts/00-PROMPT-INDEX.md`}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              {h.aiCta}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              <span className="sr-only">{t.a11y.opensInNewTab}</span>
            </ButtonAnchor>
            <Link to="/about#ai-engineering" className="link-draw text-sm text-accent">
              {h.aiProfileCta}
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

export function ExperienceSnapshot() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="exp-title" hint="journey" className="border-t border-line">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader id="exp-title" index="06" eyebrow={h.expEyebrow} title={h.expTitle} />
          <ButtonLink to="/experience" variant="secondary" className="mt-8">
            {h.expCta}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </ButtonLink>
        </div>
        <ExperienceTimeline compact />
      </div>
    </Section>
  )
}

export function CtaBand() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <section aria-labelledby="cta-title" data-mira-hint="contact" className="relative isolate overflow-hidden border-t border-line">
      <div aria-hidden="true" className="aura absolute inset-0 -z-10" />
      <div className="container-page py-20 md:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="cta-title" className="text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-balance">
            {h.ctaTitle}
          </h2>
          <p className="prose-signal mx-auto mt-4 max-w-xl">{h.ctaBody}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to={CTA_ROUTE} size="lg">
              {t.actions.letsTalk}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
            <ButtonAnchor href={`mailto:${site.contact.email}`} variant="secondary" size="lg" className="max-w-full">
              <span dir="ltr" className="truncate">{site.contact.email}</span>
            </ButtonAnchor>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
