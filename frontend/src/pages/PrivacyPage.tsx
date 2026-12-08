import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Section, SectionHeader } from '@/components/ui/Section'

export default function PrivacyPage() {
  const { t } = useI18n()
  const p = t.pages.privacy
  return (
    <>
      <Seo title={p.title} path="/privacy" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader
          as="h1"
          eyebrow={p.eyebrow}
          title={p.title}
          lede={<p className="font-mono text-sm">{p.updated}</p>}
        />
        <div className="mt-12 grid max-w-3xl gap-8">
          {p.sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
        </div>
      </Section>
    </>
  )
}
