import { ArrowRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { ButtonLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { ArchitectureExplorer } from '@/features/engineering/ArchitectureExplorer'

export default function EngineeringPage() {
  const { t } = useI18n()
  const p = t.pages.engineering
  return (
    <>
      <Seo title={p.eyebrow} description={p.lede} path="/engineering" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader
          as="h1"
          eyebrow={p.eyebrow}
          title={p.title}
          titleMuted={p.titleMuted}
          lede={<p>{p.lede}</p>}
        />
        <div className="mt-12">
          <ArchitectureExplorer />
        </div>
      </Section>
      <Section>
        <SectionHeader
          eyebrow={p.gates.eyebrow}
          title={p.gates.title}
          lede={<p>{p.gates.lede}</p>}
        />
        <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {p.gates.items.map((g, i) => (
            <li key={g.title}>
              <Reveal delay={i * 0.05} className="card p-5 h-full">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-semibold">{g.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{g.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <ButtonLink to="/ai-workflow" variant="secondary">
            {p.cta}
            <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Section>
    </>
  )
}
