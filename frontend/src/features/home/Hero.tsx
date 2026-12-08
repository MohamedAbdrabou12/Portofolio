import { ArrowRight, Download } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { CTA_ROUTE } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { Picture } from '@/components/ui/Picture'
import { SignalField } from '@/components/visual/SignalField'
import { site } from '@/lib/site'

const stack = ['FastAPI', 'React', 'TypeScript', 'PostgreSQL']

export function Hero() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.2, 0.8, 0.2, 1] as const },
  })

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <SignalField className="pointer-events-none absolute inset-0 -z-10 size-full opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 start-1/2 -z-10 h-[32rem] w-[48rem] -translate-x-1/2 rounded-full opacity-25 blur-3xl rtl:translate-x-1/2"
        style={{ background: 'radial-gradient(closest-side, var(--accent), transparent)' }}
      />

      <div className="container-page grid items-center gap-12 pt-14 pb-20 md:pt-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pb-28">
        <div>
          <motion.p {...rise(0)} className="eyebrow mb-6 flex items-center gap-2">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="bg-signal absolute inline-flex size-full animate-ping rounded-full opacity-60" />
              <span className="bg-signal relative inline-flex size-2 rounded-full" />
            </span>
            {t.home.heroEyebrow}
          </motion.p>

          <motion.h1
            {...rise(0.05)}
            id="hero-title"
            className="text-[clamp(2.3rem,6.4vw,3.9rem)] leading-[1.04] font-semibold"
          >
            {t.home.heroTitle}
            <br />
            <span className="text-signal-gradient">{t.home.heroTitleAccent}</span>
          </motion.h1>

          <motion.p {...rise(0.12)} className="prose-signal mt-6 max-w-xl text-base md:text-lg">
            {t.home.heroIntro}
          </motion.p>

          <motion.div {...rise(0.18)} className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to={CTA_ROUTE} size="lg">
              {t.actions.startProject}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </ButtonLink>
            <ButtonAnchor href={site.cv} download variant="secondary" size="lg">
              <Download className="size-4" aria-hidden="true" />
              {t.actions.downloadCv}
            </ButtonAnchor>
          </motion.div>
        </div>

        <motion.div {...rise(0.15)} className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div className="card relative overflow-hidden p-2">
            <Picture
              base={site.photo}
              widths={[320, 640, 960]}
              sizes="(min-width: 1024px) 420px, 80vw"
              alt={t.home.photoAlt}
              width={640}
              height={640}
              priority
              className="aspect-square w-full rounded-[calc(var(--radius-card)-0.4rem)] object-cover"
            />
          </div>
          <div
            className="card bg-sunken relative mt-4 p-4 font-mono text-[0.72rem] leading-relaxed sm:absolute sm:-start-6 sm:-bottom-6 sm:mt-0 sm:w-80"
            dir="ltr"
            aria-hidden="true"
          >
            <p className="text-muted">{t.home.codeComment}</p>
            <p>
              <span className="text-accent">const</span> mohamed = {'{'}
            </p>
            <p className="ps-4">
              role: <span className="text-signal">"Full Stack Developer"</span>,
            </p>
            <p className="ps-4">
              base: <span className="text-signal">"Dubai, UAE"</span>,
            </p>
            <p className="ps-4">
              stack: [{stack.map((s, i) => (
                <span key={s}>
                  <span className="text-signal">"{s}"</span>
                  {i < stack.length - 1 && ', '}
                </span>
              ))}],
            </p>
            <p className="ps-4">
              ai: <span className="text-signal">"directed, reviewed, tested"</span>,
            </p>
            <p>{'}'}</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
