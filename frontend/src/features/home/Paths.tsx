import { ArrowRight, Briefcase, Code2, MessagesSquare, Rocket } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { CTA_ROUTE } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { Reveal } from '@/components/ui/Reveal'
import { openMira } from '@/features/mira/bus'
import { site } from '@/lib/site'

interface PathLink {
  label: string
  href: string
  kind?: 'download' | 'external'
}

/**
 * Audience routing right under the hero: a recruiter, a client and a developer each get the two
 * or three pages that answer their question, plus a ready-made question for MIRA.
 */
export function Paths() {
  const { t } = useI18n()
  const p = t.home.paths
  const paths: { key: string; icon: typeof Briefcase; title: string; body: string; ask: string; links: PathLink[] }[] = [
    {
      key: 'recruiter',
      icon: Briefcase,
      ...p.recruiter,
      links: [
        { label: p.recruiter.links.experience, href: '/experience' },
        { label: p.recruiter.links.cv, href: site.cv, kind: 'download' },
        { label: p.recruiter.links.linkedin, href: site.contact.linkedin, kind: 'external' },
      ],
    },
    {
      key: 'client',
      icon: Rocket,
      ...p.client,
      links: [
        { label: p.client.links.work, href: '/projects' },
        { label: p.client.links.inquiry, href: `${CTA_ROUTE}?type=collaboration` },
      ],
    },
    {
      key: 'developer',
      icon: Code2,
      ...p.developer,
      links: [
        { label: p.developer.links.engineering, href: '/engineering' },
        { label: p.developer.links.workflow, href: '/ai-workflow' },
        { label: p.developer.links.source, href: site.contact.repository, kind: 'external' },
      ],
    },
  ]
  return (
    <section aria-labelledby="paths-title" className="border-t border-line py-16 md:py-20">
      <div className="container-page">
        <p className="eyebrow">{p.eyebrow}</p>
        <h2 id="paths-title" className="mt-3 text-2xl font-semibold md:text-3xl">
          {p.title}
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {paths.map(({ key, icon: Icon, title, body, ask, links }, i) => (
            <li key={key}>
              <Reveal delay={i * 0.05} className="card flex h-full flex-col p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {links.map((l) => (
                    <li key={l.href}>
                      <PathAnchor link={l}>
                        {l.label}
                        <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                      </PathAnchor>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openMira(ask)}
                  className="mt-auto flex items-start gap-2 pt-6 text-start text-sm text-muted hover:text-accent"
                >
                  <MessagesSquare className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>
                    <span className="font-medium text-fg">{p.askLabel}:</span> “{ask}”
                  </span>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const pill =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent'

function PathAnchor({ link, children }: { link: PathLink; children: ReactNode }) {
  const { t } = useI18n()
  if (link.kind === 'download')
    return (
      <a href={link.href} download className={pill}>
        {children}
      </a>
    )
  if (link.kind === 'external')
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={pill}>
        {children}
        <span className="sr-only">{t.a11y.opensInNewTab}</span>
      </a>
    )
  return (
    <Link to={link.href} className={pill}>
      {children}
    </Link>
  )
}
