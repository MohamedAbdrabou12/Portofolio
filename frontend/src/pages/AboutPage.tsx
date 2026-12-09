import { ArrowDown, Download } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { ButtonAnchor } from '@/components/ui/Button'
import { Picture } from '@/components/ui/Picture'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { AiProfileSection } from '@/features/aiProfile/AiProfileSection'
import { formatRange } from '@/features/content/format'
import { useEducation } from '@/features/content/hooks'
import profile from '@content/profile.json'
import { site } from '@/lib/site'
import { personJsonLd } from '@/lib/structuredData'

export default function AboutPage() {
  const { t, l, locale } = useI18n()
  const pa = t.pages.about
  const { data } = useEducation()

  return (
    <>
      <Seo
        title={pa.eyebrow}
        description={pa.intro[0]}
        path="/about"
        jsonLd={personJsonLd(locale)}
      />
      <Section className="pt-14 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div>
            <SectionHeader
              as="h1"
              eyebrow={pa.eyebrow}
              title={pa.title}
              titleMuted={pa.titleMuted}
            />
            <div className="prose-signal mt-8 grid gap-5 text-base md:text-lg">
              {pa.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ButtonAnchor href={site.cv} download variant="secondary" className="mt-8">
              <Download className="size-4" aria-hidden="true" />
              {t.actions.downloadCv}
            </ButtonAnchor>
          </div>
          <Reveal className="card flex w-full items-center gap-4 p-3 sm:max-w-sm lg:ms-auto lg:block lg:max-w-[17rem] lg:p-2 lg:sticky lg:top-24">
            <Picture
              base={site.photo}
              widths={[320, 640]}
              sizes="(min-width: 1024px) 272px, 80px"
              alt={t.home.photoAlt}
              width={640}
              height={640}
              className="size-20 shrink-0 rounded-xl object-cover lg:aspect-square lg:size-auto lg:w-full"
            />
            <div className="min-w-0 lg:p-3">
              <p className="font-display text-lg font-semibold">{l(profile.fullName)}</p>
              <p className="text-sm text-muted">
                {l(profile.title)} · {l(profile.location)}
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section className="border-t border-line">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="text-2xl font-semibold">{pa.approachTitle}</h2>
            <ol className="mt-6 grid gap-4">
              {pa.approach.map((a, i) => (
                <li key={a} className="flex gap-4">
                  <span className="font-mono text-xs text-accent pt-1">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed text-muted">{a}</span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="card relative h-full overflow-hidden p-6 md:p-8">
              <div
                aria-hidden="true"
                className="absolute -end-20 -top-20 size-56 rounded-full opacity-20 blur-3xl"
                style={{ background: 'var(--signal)' }}
              />
              <h2 className="text-2xl font-semibold">{pa.aiTitle}</h2>
              <p className="mt-4 leading-relaxed text-muted">{pa.ai}</p>
              <a
                href="#ai-engineering"
                className="relative mt-6 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
              >
                {pa.aiProfile.title}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </Section>

      <AiProfileSection />

      <Section className="border-t border-line" labelledBy="education">
        <h2 id="education" className="text-2xl font-semibold">
          {pa.educationTitle}
        </h2>
        <div className="mt-8 grid gap-6">
          {(data?.data ?? []).map((e) => (
            <Reveal key={e.id}>
              <div className="card grid gap-6 p-6 md:grid-cols-[1fr_18rem] md:p-8">
                <div>
                  <p className="font-mono text-xs text-muted">
                    {formatRange(e.start, e.end, locale, t.common.present)}
                    {e.location && <> · {l(e.location)}</>}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">{l(e.program)}</h3>
                  <p className="text-muted">{l(e.institution)}</p>
                  <ul className="mt-4 grid gap-2">
                    {e.highlights.map((h) => (
                      <li key={h.en} className="flex gap-3 text-sm leading-relaxed text-muted">
                        <span
                          aria-hidden="true"
                          className="bg-accent mt-2 size-1 shrink-0 rounded-full"
                        />
                        {l(h)}
                      </li>
                    ))}
                  </ul>
                </div>
                {e.certificate && (
                  <a
                    href={`${e.certificate.image}-${e.certificate.widths.at(-1)}.webp`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block self-start overflow-hidden rounded-xl border border-line"
                  >
                    <Picture
                      base={e.certificate.image}
                      widths={e.certificate.widths}
                      sizes="288px"
                      alt={`${pa.certificate}: ${l(e.program)}, ${l(e.institution)}`}
                      width={e.certificate.width}
                      height={e.certificate.height}
                      className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="block border-t border-line px-3 py-2 text-xs text-muted group-hover:text-accent">
                      {pa.viewCertificate}
                      <span className="sr-only"> {t.a11y.opensInNewTab}</span>
                    </span>
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-semibold">{pa.languagesTitle}</h2>
        <dl className="mt-6 grid max-w-md grid-cols-2 gap-3">
          {profile.languages.map((lang) => (
            <div key={lang.name.en} className="card p-4">
              <dt className="font-medium">{l(lang.name)}</dt>
              <dd className="text-sm text-muted">{l(lang.level)}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  )
}
