import { ArrowRight, Boxes, BrainCircuit, Database, LayoutPanelTop, ServerCog, Wrench } from 'lucide-react'
import { CTA_ROUTE } from '@/app/nav'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { bundled } from '@/features/content/bundled'
import { useProjects } from '@/features/content/hooks'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { ExperienceTimeline } from '@/pages/ExperiencePage'
import { site } from '@/lib/site'

const capIcons = [ServerCog, LayoutPanelTop, Database, BrainCircuit, Wrench]

export function Capabilities() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="caps-title" className="border-t border-line">
      <SectionHeader id="caps-title" index="01" eyebrow={h.capEyebrow} title={h.capTitle} titleMuted={h.capTitleMuted} />
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {h.caps.map((c, i) => {
          const Icon = capIcons[i] ?? Boxes
          return (
            <li key={c.title}>
              <Reveal delay={i * 0.05} className="card h-full p-5">
                <Icon className="size-5 text-signal" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

export function FeaturedWork() {
  const { t } = useI18n()
  const h = t.pages.home
  const { data } = useProjects({})
  const featured = (data?.data ?? bundled.projects).filter((p) => p.featured).slice(0, 4)
  return (
    <Section labelledBy="work-title" className="border-t border-line">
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
            <Reveal delay={i * 0.05} className="h-full">
              <ProjectCard project={p} index={i} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Principles() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="principles-title" className="border-t border-line">
      <SectionHeader id="principles-title" index="03" eyebrow={h.principlesEyebrow} title={h.principlesTitle} titleMuted={h.principlesTitleMuted} />
      <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
        {h.principles.map((p, i) => (
          <li key={p.title} className="bg-elev p-6 md:p-8">
            <Reveal delay={i * 0.05}>
              <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function HumanAi() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="ai-title" className="border-t border-line">
      <div className="card relative overflow-hidden p-6 md:p-12">
        <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="absolute -end-24 -top-24 size-72 rounded-full opacity-25 blur-3xl" style={{ background: 'linear-gradient(var(--accent), var(--signal))' }} />
        <div className="relative">
          <SectionHeader id="ai-title" index="04" eyebrow={h.aiEyebrow} title={h.aiTitle} titleMuted={h.aiTitleMuted} lede={<p>{h.aiBody}</p>} />
          <ol className="mt-10 flex flex-wrap items-center gap-2" aria-label={h.aiEyebrow}>
            {h.aiSteps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className="rounded-full border border-line bg-elev px-3 py-1.5 font-mono text-xs">
                  <span className="text-accent">{i + 1}</span> {s}
                </span>
                {i < h.aiSteps.length - 1 && <span aria-hidden="true" className="h-px w-4 bg-line-strong" />}
              </li>
            ))}
          </ol>
          <ButtonAnchor
            href={`${site.contact.repository}/blob/main/docs/prompts/00-PROMPT-INDEX.md`}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            className="mt-10"
          >
            {h.aiCta}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            <span className="sr-only">{t.a11y.opensInNewTab}</span>
          </ButtonAnchor>
          <Link
            to="/about#ai-engineering"
            className="mt-4 ms-1 inline-flex items-center gap-1.5 text-sm text-accent hover:underline sm:ms-5"
          >
            {h.aiProfileCta}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Section>
  )
}

export function ExperienceSnapshot() {
  const { t } = useI18n()
  const h = t.pages.home
  return (
    <Section labelledBy="exp-title" className="border-t border-line">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHeader id="exp-title" index="05" eyebrow={h.expEyebrow} title={h.expTitle} />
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
    <section aria-labelledby="cta-title" className="border-t border-line">
      <div className="container-page py-20 text-center md:py-28">
        <Reveal>
          <h2 id="cta-title" className="text-[clamp(1.9rem,5vw,3.25rem)] font-semibold">
            {h.ctaTitle}
          </h2>
          <p className="prose-signal mx-auto mt-4 max-w-xl">{h.ctaBody}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to={CTA_ROUTE} size="lg">
              {t.actions.letsTalk}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
            <ButtonAnchor href={`mailto:${site.contact.email}`} variant="secondary" size="lg">
              <span dir="ltr">{site.contact.email}</span>
            </ButtonAnchor>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
