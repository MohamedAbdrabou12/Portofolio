import { Download, Mail, MessageCircle } from 'lucide-react'
import { useLocation, useSearchParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { Section, SectionHeader } from '@/components/ui/Section'
import { ContactForms } from '@/features/contact/ContactForms'
import type { Kind } from '@/features/contact/schemas'
import { site } from '@/lib/site'

export default function ContactPage() {
  const { t, l } = useI18n()
  const c = t.pages.contact
  const [params] = useSearchParams()
  // A draft proposed by MIRA arrives in router state (never in the URL); it is only a suggestion.
  const state: unknown = useLocation().state
  const rawDraft =
    state && typeof state === 'object' && 'draft' in state ? (state as { draft: unknown }).draft : null
  const draft = typeof rawDraft === 'string' ? rawDraft.slice(0, 1000) : undefined
  const requested = params.get('type')
  const initial: Kind =
    requested === 'collaboration' || requested === 'feedback' ? requested : 'contact'
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const
  const channels = [
    {
      href: `mailto:${site.contact.email}`,
      label: t.pages.contact.fields.email,
      value: site.contact.email,
      icon: Mail,
      external: false,
    },
    {
      href: site.contact.whatsapp,
      label: 'WhatsApp',
      value: site.contact.phoneDisplay,
      icon: MessageCircle,
      external: true,
    },
    {
      href: site.contact.linkedin,
      label: 'LinkedIn',
      value: 'mohamed-abdrabou12',
      icon: LinkedinIcon,
      external: true,
    },
    {
      href: site.contact.github,
      label: 'GitHub',
      value: 'MohamedAbdrabou12',
      icon: GithubIcon,
      external: true,
    },
  ]
  return (
    <>
      <Seo title={c.eyebrow} description={c.lede} path="/contact" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader
          as="h1"
          eyebrow={c.eyebrow}
          title={c.title}
          titleMuted={c.titleMuted}
          lede={<p>{c.lede}</p>}
        />
        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <ContactForms key={`${initial}:${draft ?? ''}`} initial={initial} draft={draft} />
          <aside aria-labelledby="direct-title" className="grid content-start gap-3">
            <h2 id="direct-title" className="eyebrow mb-1">
              {c.direct}
            </h2>
            {channels.map(({ href, label, value, icon: Icon, external }) => (
              <a
                key={href}
                href={href}
                {...(external ? ext : {})}
                className="card card-interactive flex items-center gap-4 p-4"
              >
                <Icon className="size-5 shrink-0 text-signal" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-xs text-muted">{label}</span>
                  <span className="block truncate text-sm font-medium" dir="ltr">
                    {value}
                  </span>
                </span>
                {external && <span className="sr-only">{t.a11y.opensInNewTab}</span>}
              </a>
            ))}
            <a
              href={site.cv}
              download
              className="card card-interactive flex items-center gap-4 p-4"
            >
              <Download className="size-5 shrink-0 text-signal" aria-hidden="true" />
              <span className="text-sm font-medium">{t.actions.downloadCv}</span>
            </a>
            <p className="mt-2 text-xs text-muted">
              {l({ en: 'Based in Dubai, UAE (GMT+4).', ar: 'مقيم في دبي، الإمارات (GMT+4).' })}
            </p>
          </aside>
        </div>
      </Section>
    </>
  )
}
