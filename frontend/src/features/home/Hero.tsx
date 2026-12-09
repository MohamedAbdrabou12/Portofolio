import { ArrowRight, ArrowUpRight, Download, Mail, MapPin } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { CTA_ROUTE } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Picture } from '@/components/ui/Picture'
import { bundled } from '@/features/content/bundled'
import { MiraBot } from '@/features/mira/MiraBot'
import { openMira } from '@/features/mira/bus'
import { useApiHealth } from '@/features/system/useApiHealth'
import { fmt } from '@/lib/format'
import { site } from '@/lib/site'

/** Technologies named in the verified CV and the case studies: nothing aspirational. */
const stack = ['FastAPI', 'Django', 'React', 'Angular', 'TypeScript', 'PostgreSQL']

/** Counts come from the published content, so they can never drift from the projects page. */
const projectCount = bundled.projects.length
const publicCode = bundled.projects.filter((p) => p.links.repo || p.links.frontendRepo).length
const caseStudies = bundled.projects.filter((p) => p.caseStudy).length

export function Hero() {
  const { t } = useI18n()
  const h = t.home
  const health = useApiHealth()
  // CSS entrance (see .rise in index.css): staggered by a per-element delay, off under reduced motion.
  const rise = (delay: number) => ({ '--rise-delay': `${delay}s` }) as CSSProperties
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  const proof = [
    { to: '/projects/itkan-academy', ...h.proof.client },
    {
      to: '/projects',
      label: fmt(h.proof.projects.label, { n: projectCount }),
      value: fmt(publicCode === projectCount ? h.proof.projects.valueAll : h.proof.projects.value, {
        m: publicCode,
        c: caseStudies,
      }),
    },
    { to: '/experience', ...h.proof.it },
    { to: '/about#education', ...h.proof.training },
  ]

  const online = health.data?.status === 'ok'
  const statusText = health.isPending ? '…' : online ? t.footer.apiOnline : t.footer.apiOffline

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="aura pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-page grid gap-10 pt-10 pb-12 md:pt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-end lg:gap-14 lg:pt-20 lg:pb-16">
        <div className="min-w-0">
          <p style={rise(0)} className="rise eyebrow mb-6 flex items-start gap-2.5">
            <span className="status-dot mt-[0.3em] shrink-0" aria-hidden="true" />
            {h.heroEyebrow}
          </p>

          <h1
            style={rise(0.05)}
            id="hero-title"
            className="lift max-w-[22ch] text-[clamp(1.85rem,4.1vw,3rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance"
          >
            {h.heroTitle} <span className="serif-accent text-accent">{h.heroTitleAccent}</span>
          </h1>

          <p
            style={rise(0.1)}
            className="rise prose-signal mt-5 max-w-[38rem] text-[0.98rem] text-pretty md:text-[1.05rem]"
          >
            {h.heroIntro}
          </p>

          <ul style={rise(0.14)} className="rise mt-6 flex flex-wrap gap-1.5" aria-label={h.stackLabel}>
            {stack.map((s) => (
              <li key={s} className="chip" dir="ltr" translate="no">
                {s}
              </li>
            ))}
          </ul>

          <div style={rise(0.18)} className="rise mt-8 flex flex-wrap items-center gap-2.5">
            <ButtonLink to={CTA_ROUTE} size="lg">
              {t.actions.startProject}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/projects" variant="secondary" size="lg">
              {t.actions.viewProjects}
            </ButtonLink>
            <ButtonAnchor href={site.cv} download variant="ghost" size="lg" className="px-4">
              <Download className="size-4" aria-hidden="true" />
              {t.actions.downloadCv}
            </ButtonAnchor>
          </div>
        </div>

        {/* Identity card: a small real portrait, verifiable links, and this site's own live status. */}
        <aside style={rise(0.12)} className="rise min-w-0" aria-label={h.profileLabel}>
          <div className="card relative overflow-hidden p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <Picture
                base={site.photo}
                widths={[320]}
                sizes="64px"
                alt={h.photoAlt}
                width={320}
                height={320}
                priority
                className="size-16 shrink-0 rounded-2xl object-cover ring-1 ring-line-strong"
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-base font-semibold">{h.heroName}</p>
                <p className="text-accent mt-0.5 text-sm font-medium">{h.heroRole}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {t.common.location}
                </p>
              </div>
            </div>

            <ul className="mt-5 grid grid-cols-3 gap-2 text-sm">
              <li>
                <a href={site.contact.github} {...external} className="hero-link">
                  <GithubIcon className="size-4" />
                  GitHub
                  <span className="sr-only"> {t.a11y.opensInNewTab}</span>
                </a>
              </li>
              <li>
                <a href={site.contact.linkedin} {...external} className="hero-link">
                  <LinkedinIcon className="size-4" />
                  LinkedIn
                  <span className="sr-only"> {t.a11y.opensInNewTab}</span>
                </a>
              </li>
              <li>
                <Link to="/contact" className="hero-link">
                  <Mail className="size-4" aria-hidden="true" />
                  {t.nav.contact}
                </Link>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => openMira()}
              className="group mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-sunken/70 p-3 text-start transition-colors hover:border-accent"
            >
              <MiraBot mood="idle" className="size-11 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{h.askMira}</span>
                <span className="block text-xs text-muted">{t.mira.subtitle}</span>
              </span>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-accent rtl:-scale-x-100"
                aria-hidden="true"
              />
            </button>

            <p className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[0.72rem] text-muted">
              <span>{t.footer.apiStatus}</span>
              <span className="flex items-center gap-1.5" aria-live="polite">
                <span
                  aria-hidden="true"
                  className={
                    'size-1.5 rounded-full ' +
                    (health.isPending ? 'bg-muted' : online ? 'bg-success' : 'bg-warn')
                  }
                />
                {statusText}
              </span>
            </p>
          </div>
        </aside>
      </div>

      {/* Proof: four verifiable facts, each linking to its evidence. */}
      <nav style={rise(0.22)} aria-label={h.proofLabel} className="rise container-page pb-16 lg:pb-24">
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <li key={p.to} className="bg-bg">
              <Link
                to={p.to}
                className="group block h-full p-5 transition-colors hover:bg-elev"
              >
                <span className="font-mono text-[0.68rem] text-muted">0{i + 1}</span>
                <span className="mt-2 block text-sm font-semibold">{p.label}</span>
                <span className="mt-1 flex items-start justify-between gap-3 text-sm text-muted group-hover:text-fg">
                  {p.value}
                  <ArrowRight
                    className="mt-0.5 size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
