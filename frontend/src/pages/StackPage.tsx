import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Badge } from '@/components/ui/Badge'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { useSkills } from '@/features/content/hooks'

export default function StackPage() {
  const { t, l } = useI18n()
  const ps = t.pages.stack
  const { data } = useSkills()
  return (
    <>
      <Seo title={ps.title} description={ps.lede} path="/stack" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader as="h1" eyebrow={ps.eyebrow} title={ps.title} titleMuted={ps.titleMuted} lede={ps.lede} />
        <div className="mt-14 grid gap-10">
          {(data?.data ?? []).map((cat, ci) => (
            <Reveal key={cat.id}>
              <section aria-labelledby={`cat-${cat.id}`} className="grid gap-6 border-t border-line pt-8 lg:grid-cols-[16rem_1fr]">
                <div>
                  <p className="font-mono text-xs text-accent">{String(ci + 1).padStart(2, '0')}</p>
                  <h2 id={`cat-${cat.id}`} className="mt-2 text-2xl font-semibold">
                    {l(cat.title)}
                  </h2>
                  <p className="mt-2 text-sm text-muted">{l(cat.summary)}</p>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {cat.skills.map((s) => (
                    <div key={s.name} className="card p-4">
                      <dt className="flex flex-wrap items-center gap-2 font-medium">
                        {s.name}
                        {s.level && <Badge tone={s.level === 'training' ? 'warn' : 'success'}>{ps.levels[s.level]}</Badge>}
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-muted">{l(s.usage)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  )
}
