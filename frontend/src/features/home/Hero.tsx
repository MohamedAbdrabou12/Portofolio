import { ArrowRight, Download, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { CTA_ROUTE } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Picture } from '@/components/ui/Picture'
import { SignalField } from '@/components/visual/SignalField'
import { bundled } from '@/features/content/bundled'
import { openMira } from '@/features/mira/bus'
import { fmt } from '@/lib/format'
import { site } from '@/lib/site'

const stack = ['FastAPI', 'React', 'TypeScript', 'PostgreSQL']

/** Counts come from the published content, so they can never drift from the projects page. */
const projectCount = bundled.projects.length
const publicCode = bundled.projects.filter((p) => p.links.repo || p.links.frontendRepo).length
const caseStudies = bundled.projects.filter((p) => p.caseStudy).length

export function Hero() {
  const { t } = useI18n()
  const h = t.home
  const reduce = useReducedMotion()
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.2, 0.8, 0.2, 1] as const },
  })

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

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <SignalField className="pointer-events-none absolute inset-0 -z-10 size-full opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 start-1/2 -z-10 h-[32rem] w-[48rem] -translate-x-1/2 rounded-full opacity-25 blur-3xl rtl:translate-x-1/2"
        style={{ background: 'radial-gradient(closest-side, var(--accent), transparent)' }}
      />

      <div className="container-page grid items-center gap-12 pt-10 md:pt-16 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
        <div>
          <motion.p {...rise(0)} className="eyebrow mb-6 flex items-center gap-2">
            <span className="relative flex size-2 shrink-0" aria-hidden="true">
              <span className="bg-signal absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping" />
              <span className="bg-signal relative inline-flex size-2 rounded-full" />
            </span>
            {h.heroEyebrow}
          </motion.p>

          {/* Who: name and role first, so the first glance answers "who is this?" */}
          <motion.div {...rise(0.03)} className="mb-5 flex items-center gap-4">
            <Picture
              base={site.photo}
              widths={[320]}
              sizes="56px"
              alt=""
              width={320}
              height={320}
              priority
              className="size-14 shrink-0 rounded-full border border-line-strong object-cover lg:hidden"
            />
            <p className="leading-tight">
              <span className="block text-lg font-semibold md:text-xl">{h.heroName}</span>
              <span className="text-accent block text-sm font-medium md:text-base">
                {h.heroRole}
              </span>
            </p>
          </motion.div>

          <motion.h1
            {...rise(0.06)}
            id="hero-title"
            className="text-[clamp(2.05rem,5.2vw,3.55rem)] leading-[1.06] font-semibold tracking-tight text-balance"
          >
            {h.heroTitle} <span className="text-signal-gradient">{h.heroTitleAccent}</span>
          </motion.h1>

          <motion.p
            {...rise(0.12)}
            className="prose-signal mt-6 max-w-xl text-base text-pretty md:text-lg"
          >
            {h.heroIntro}
          </motion.p>

          <motion.div {...rise(0.18)} className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink to={CTA_ROUTE} size="lg">
              {t.actions.startProject}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
            <ButtonAnchor href={site.cv} download variant="secondary" size="lg">
              <Download className="size-4" aria-hidden="true" />
              {t.actions.downloadCv}
            </ButtonAnchor>
            <button
              type="button"
              onClick={() => openMira()}
              className="text-accent inline-flex h-12 items-center gap-2 rounded-full px-3 text-sm font-medium hover:underline"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {h.askMira}
            </button>
          </motion.div>
        </div>

        <motion.div {...rise(0.15)} className="relative hidden w-full lg:block">
          <div className="card relative overflow-hidden p-2">
            <Picture
              base={site.photo}
              widths={[320, 640, 960]}
              sizes="420px"
              alt={h.photoAlt}
              width={640}
              height={640}
              priority
              className="aspect-square w-full rounded-[calc(var(--radius-card)-0.4rem)] object-cover"
            />
          </div>
          <div
            className="card bg-sunken absolute -start-8 -bottom-8 w-[21rem] p-4 font-mono text-[0.72rem] leading-relaxed"
            dir="ltr"
            aria-hidden="true"
          >
            <p className="text-muted">{h.codeComment}</p>
            <p>
              <span className="text-accent">const</span> mohamed = {'{'}
            </p>
            <p className="ps-4">
              role: <span className="text-signal">"Full Stack Developer"</span>,
            </p>
            <p className="ps-4">
              stack: [
              {stack.map((s, i) => (
                <span key={s}>
                  <span className="text-signal">"{s}"</span>
                  {i < stack.length - 1 && ', '}
                </span>
              ))}
              ],
            </p>
            <p className="ps-4">
              background: [<span className="text-signal">"IT support"</span>,{' '}
              <span className="text-signal">"Business (BBA)"</span>],
            </p>
            <p className="ps-4">
              ai: <span className="text-signal">"directed, reviewed, tested"</span>,
            </p>
            <p>{'}'}</p>
          </div>
        </motion.div>
      </div>

      {/* Proof: four verifiable facts, each linking to its evidence. */}
      <motion.nav
        {...rise(0.24)}
        aria-label={h.proofLabel}
        className="container-page mt-12 pb-16 lg:mt-20 lg:pb-20"
      >
        <ul className="grid overflow-hidden rounded-[var(--radius-card)] border border-line sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <li
              key={p.to}
              className={
                'border-line ' +
                (i > 0 ? 'border-t sm:border-t-0 ' : '') +
                (i % 2 === 1 ? 'sm:border-s ' : '') +
                (i >= 2 ? 'sm:border-t lg:border-t-0 ' : '') +
                (i === 2 ? 'lg:border-s' : '')
              }
            >
              <Link
                to={p.to}
                className="group bg-elev/60 hover:bg-elev block h-full p-5 backdrop-blur-sm transition-colors"
              >
                <span className="text-accent block text-sm font-semibold">{p.label}</span>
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
      </motion.nav>
    </section>
  )
}
