import { ArrowLeft, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Badge } from '@/components/ui/Badge'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { Reveal } from '@/components/ui/Reveal'
import { SourceNotice } from '@/components/ui/SourceNotice'
import { formatRange } from '@/features/content/format'
import { useProject } from '@/features/content/hooks'
import { ArchitectureDiagram } from '@/features/projects/ArchitectureDiagram'
import { ProjectCover, StatusBadge } from '@/features/projects/ProjectVisual'
import { ApiError } from '@/lib/api'
import { fmt } from '@/lib/format'
import NotFoundPage from './NotFoundPage'

function Block({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <Reveal>
      <section aria-labelledby={id} className="border-t border-line py-10">
        <h2 id={id} className="eyebrow mb-5">
          {title}
        </h2>
        {children}
      </section>
    </Reveal>
  )
}

export default function ProjectDetailPage() {
  const { slug = '' } = useParams()
  const { t, l, locale } = useI18n()
  const pt = t.pages.project
  const { data, error, isFetched } = useProject(slug)

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  const p = data?.data
  if (!p) return null

  const external = { target: '_blank', rel: 'noopener noreferrer' } as const
  const meta: Array<[string, string]> = [
    [pt.period, p.period ? formatRange(p.period.start, p.period.end, locale, t.common.present) : pt.undated],
    [pt.team, p.teamSize ? fmt(t.pages.projects.team, { n: p.teamSize }) : t.pages.projects.kinds[p.kind]],
    [pt.role, l(p.role)],
  ]

  return (
    <article className="container-page pt-10 pb-24 md:pt-14">
      <Seo title={l(p.title)} description={l(p.summary)} path={`/projects/${p.slug}`} />
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {pt.back}
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow mb-4">
          <span className="text-accent">{t.pages.projects.kinds[p.kind]}</span>
          {p.caseStudy && <> · {t.pages.projects.caseStudy}</>}
        </p>
        {p.status && <StatusBadge status={p.status} className="mb-4" />}
        <h1 className="text-[clamp(2.25rem,6vw,4rem)] leading-[1.05] font-semibold">{l(p.title)}</h1>
        <p className="mt-3 text-lg text-muted md:text-xl">{l(p.tagline)}</p>
        <SourceNotice source={data?.source} settled={isFetched} />
      </header>

      {p.cover && (
        <figure className="mt-10">
          <ProjectCover
            project={p}
            sizes="(min-width: 1200px) 1136px, 100vw"
            priority
            className="rounded-2xl border border-line"
          />
          <figcaption className="mt-2 text-xs text-muted">
            {t.pages.projects.coverScreenshot}
          </figcaption>
        </figure>
      )}

      <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {meta.map(([k, v]) => (
          <div key={k} className="bg-elev p-5">
            <dt className="eyebrow">{k}</dt>
            <dd className="mt-2 text-sm leading-relaxed">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <Link key={s} to={`/projects?tech=${encodeURIComponent(s)}`}>
            <Badge className="hover:border-accent hover:text-accent">{s}</Badge>
          </Link>
        ))}
      </div>

      <div className="mt-12 max-w-3xl">
        <Block title={pt.overview} id="overview">
          <p className="text-lg leading-relaxed">{l(p.summary)}</p>
        </Block>

        {p.problem && (
          <Block title={pt.problem} id="problem">
            <p className="leading-relaxed text-muted">{l(p.problem)}</p>
          </Block>
        )}

        {p.objectives.length > 0 && (
          <Block title={pt.objectives} id="objectives">
            <ul className="grid gap-2 sm:grid-cols-2">
              {p.objectives.map((o) => (
                <li key={o.en} className="card p-4 text-sm">{l(o)}</li>
              ))}
            </ul>
          </Block>
        )}
      </div>

      {p.architecture && (
        <Block title={pt.architecture} id="architecture">
          <ArchitectureDiagram architecture={p.architecture} />
        </Block>
      )}

      <div className="max-w-3xl">
        <Block title={pt.contributions} id="contributions">
          <p className="mb-5 text-sm text-muted">{pt.contributionsNote}</p>
          <ol className="grid gap-3">
            {p.contributions.map((c, i) => (
              <li key={c.en} className="flex gap-4">
                <span className="font-mono text-xs text-accent pt-1">{String(i + 1).padStart(2, '0')}</span>
                <span className="leading-relaxed">{l(c)}</span>
              </li>
            ))}
          </ol>
        </Block>

        {p.teamContext && (
          <Block title={pt.teamContext} id="team">
            <p className="leading-relaxed text-muted">{l(p.teamContext)}</p>
          </Block>
        )}

        {p.engineering.length > 0 && (
          <Block title={pt.engineering} id="engineering">
            <div className="grid gap-4">
              {p.engineering.map((e) => (
                <div key={e.title.en} className="card p-5">
                  <h3 className="font-semibold">{l(e.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{l(e.body)}</p>
                </div>
              ))}
            </div>
          </Block>
        )}

        {p.evidence && (
          <Block title={pt.evidence} id="evidence">
            <p className="leading-relaxed text-muted">{l(p.evidence)}</p>
          </Block>
        )}

        {p.gaps && p.gaps.length > 0 && (
          <Block title={pt.gaps} id="gaps">
            <ul className="grid gap-2 text-muted">
              {p.gaps.map((g) => (
                <li key={g.en} className="flex gap-2 leading-relaxed">
                  <span aria-hidden="true" className="text-warn">
                    —
                  </span>
                  {l(g)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">{pt.gapsNote}</p>
          </Block>
        )}

        <Block title={pt.links} id="links">
          <ul className="flex flex-wrap gap-3">
            {[p.links.repo, p.links.frontendRepo].filter(Boolean).map((link) => (
              <li key={link!.url}>
                <a href={link!.url} {...external} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-accent hover:text-accent">
                  <GithubIcon className="size-4" />
                  {l(link!.label)}
                  <span className="sr-only">{t.a11y.opensInNewTab}</span>
                </a>
              </li>
            ))}
            {p.links.live && (
              <li>
                <a href={p.links.live} {...external} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-accent hover:text-accent">
                  <ExternalLink className="size-4" aria-hidden="true" />
                  {t.actions.liveDemo}
                  <span className="sr-only">{t.a11y.opensInNewTab}</span>
                </a>
              </li>
            )}
          </ul>
        </Block>
      </div>
    </article>
  )
}
