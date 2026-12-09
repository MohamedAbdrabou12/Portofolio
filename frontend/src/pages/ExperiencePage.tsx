import { ArrowRight, Download, GraduationCap } from 'lucide-react'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Badge } from '@/components/ui/Badge'
import { ButtonAnchor } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { formatRange } from '@/features/content/format'
import { useEducation, useExperience } from '@/features/content/hooks'
import { site } from '@/lib/site'

export function ExperienceTimeline({ compact = false }: { compact?: boolean }) {
  const { t, l, locale } = useI18n()
  const { data } = useExperience()
  const items = data?.data ?? []
  return (
    <ol className="relative grid gap-6 border-s border-line ps-6 md:ps-8">
      {items.map((e, i) => (
        <li key={e.id} className="relative">
          <span
            aria-hidden="true"
            className={`absolute -start-[calc(1.5rem+5px)] top-2 size-2.5 rounded-full md:-start-[calc(2rem+5px)] ${e.end ? 'bg-line-strong' : 'bg-signal'}`}
          />
          <Reveal delay={i * 0.05}>
            <div className="card p-6">
              <p className="font-mono text-xs text-muted">
                {formatRange(e.start, e.end, locale, t.common.present)} · {l(e.employment)} · {l(e.location)}
              </p>
              <h3 className="mt-2 text-xl font-semibold">
                {l(e.title)} <span className="text-muted">· {l(e.org)}</span>
              </h3>
              {e.context && <p className="mt-1 text-sm text-muted">{l(e.context)}</p>}
              <ul className="mt-4 grid gap-2">
                {(compact ? e.highlights.slice(0, 3) : e.highlights).map((h) => (
                  <li key={h.en} className="flex gap-3 text-sm leading-relaxed">
                    <span aria-hidden="true" className="bg-accent mt-2 size-1 shrink-0 rounded-full" />
                    {l(h)}
                  </li>
                ))}
              </ul>
              {!compact && (
                <div className="mt-5 flex flex-wrap items-center gap-1.5">
                  {e.stack.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              )}
              {!compact && e.projectSlug && (
                <Link to={`/projects/${e.projectSlug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
                  {t.pages.experience.relatedProject}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}

/** Education and training beside the timeline, so a recruiter sees the whole path on one page. */
function EducationAside() {
  const { t, l, locale } = useI18n()
  const pe = t.pages.experience
  const { data } = useEducation()
  const items = data?.data ?? []
  return (
    <aside aria-labelledby="exp-education" className="lg:sticky lg:top-24">
      <div className="card p-6">
        <h2 id="exp-education" className="flex items-center gap-2 font-semibold">
          <GraduationCap className="size-5 text-accent" aria-hidden="true" />
          {pe.educationTitle}
        </h2>
        <ol className="mt-5 grid gap-5">
          {items.map((e) => (
            <li key={e.id}>
              <p className="font-mono text-xs text-muted">
                {formatRange(e.start, e.end, locale, t.common.present)}
              </p>
              <p className="mt-1 text-sm font-medium">{l(e.program)}</p>
              <p className="text-sm text-muted">{l(e.institution)}</p>
            </li>
          ))}
        </ol>
        <Link
          to="/about#education"
          className="mt-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
        >
          {pe.educationMore}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-4 grid gap-2">
        <ButtonAnchor href={site.cv} download variant="secondary">
          <Download className="size-4" aria-hidden="true" />
          {t.actions.downloadCv}
        </ButtonAnchor>
        <Link
          to="/projects"
          className="inline-flex items-center justify-center gap-1.5 py-2 text-sm text-accent hover:underline"
        >
          {pe.caseStudies}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  )
}

export default function ExperiencePage() {
  const { t } = useI18n()
  const pe = t.pages.experience
  return (
    <>
      <Seo title={pe.title} path="/experience" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader as="h1" eyebrow={pe.eyebrow} title={pe.title} titleMuted={pe.titleMuted} />
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ExperienceTimeline />
          <EducationAside />
        </div>
      </Section>
    </>
  )
}
