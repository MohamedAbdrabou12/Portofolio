import { ArrowLeft, ExternalLink, Sparkles } from 'lucide-react'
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
import { openMira } from '@/features/mira/bus'
import { ProjectCover, StatusBadge } from '@/features/projects/ProjectVisual'
import type { Project } from '@/features/content/types'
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

  const outline: Array<[string, string]> = [
    ['overview', pt.overview],
    ...(p.problem ? [['problem', pt.problem] as [string, string]] : []),
    ...(p.objectives.length ? [['objectives', pt.objectives] as [string, string]] : []),
    ...(p.architecture ? [['architecture', pt.architecture] as [string, string]] : []),
    ['contributions', pt.contributions],
    ...(p.teamContext ? [['team', pt.teamContext] as [string, string]] : []),
    ...(p.engineering.length ? [['engineering', pt.engineering] as [string, string]] : []),
    ...(p.evidence ? [['evidence', pt.evidence] as [string, string]] : []),
    ['status', pt.statusTitle],
    ['links', pt.links],
  ]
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
        <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.02em] text-balance">{l(p.title)}</h1>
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

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <Block title={pt.overview} id="overview">
            <p className="max-w-3xl text-lg leading-relaxed">{l(p.summary)}</p>
          </Block>

          {p.problem && (
            <Block title={pt.problem} id="problem">
              <p className="max-w-3xl leading-relaxed text-muted">{l(p.problem)}</p>
            </Block>
          )}

          {p.objectives.length > 0 && (
            <Block title={pt.objectives} id="objectives">
              <ul className="grid max-w-3xl gap-2 sm:grid-cols-2">
                {p.objectives.map((o) => (
                  <li key={o.en} className="card p-4 text-sm">
                    {l(o)}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {p.architecture && (
            <Block title={pt.architecture} id="architecture">
              <ArchitectureDiagram architecture={p.architecture} />
            </Block>
          )}

          <Block title={pt.contributions} id="contributions">
            <p className="mb-5 text-sm text-muted">{pt.contributionsNote}</p>
            <ol className="grid max-w-3xl gap-3">
              {p.contributions.map((c, i) => (
                <li key={c.en} className="flex gap-4">
                  <span className="pt-1 font-mono text-xs text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed">{l(c)}</span>
                </li>
              ))}
            </ol>
          </Block>

          {p.teamContext && (
            <Block title={pt.teamContext} id="team">
              <p className="max-w-3xl leading-relaxed text-muted">{l(p.teamContext)}</p>
            </Block>
          )}

          {p.engineering.length > 0 && (
            <Block title={pt.engineering} id="engineering">
              <div className="grid gap-4 md:grid-cols-2">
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
              <p className="max-w-3xl leading-relaxed text-muted">{l(p.evidence)}</p>
            </Block>
          )}

          <Block title={pt.statusTitle} id="status">
            <p className="flex flex-wrap items-center gap-3 text-sm">
              {p.status ? (
                <StatusBadge status={p.status} />
              ) : (
                <span className="text-muted">{pt.statusUnknown}</span>
              )}
              {p.period && (
                <span className="text-muted">
                  {formatRange(p.period.start, p.period.end, locale, t.common.present)}
                </span>
              )}
            </p>
            {p.gaps && p.gaps.length > 0 && (
              <>
                <ul className="mt-5 grid max-w-3xl gap-2 text-muted">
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
              </>
            )}
          </Block>

          <Block title={pt.links} id="links">
            <ProjectLinkList project={p} />
          </Block>
        </div>

        {/* Desktop companion: outline, MIRA and links stay in reach while reading. */}
        <aside className="hidden lg:block" aria-label={pt.outline}>
          <div className="sticky top-24 grid gap-6">
            <nav aria-label={pt.outline}>
              <p className="eyebrow mb-3">{pt.outline}</p>
              <ul className="grid gap-1 border-s border-line">
                {outline.map(([id, label]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="-ms-px block border-s border-transparent ps-4 py-1 text-sm text-muted hover:border-accent hover:text-fg"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <button
              type="button"
              onClick={() =>
                openMira(fmt(t.mira.askAboutProjectQ, { title: l(p.title).split(':')[0] ?? '' }))
              }
              className="card card-interactive flex items-center gap-3 p-4 text-start text-sm font-medium"
            >
              <Sparkles className="size-4 shrink-0 text-accent" aria-hidden="true" />
              {t.mira.askAboutProject}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile: the same MIRA entry point, after the content. */}
      <button
        type="button"
        onClick={() => openMira(fmt(t.mira.askAboutProjectQ, { title: l(p.title).split(':')[0] ?? '' }))}
        className="card card-interactive mt-10 flex w-full items-center gap-3 p-4 text-start text-sm font-medium lg:hidden"
      >
        <Sparkles className="size-4 shrink-0 text-accent" aria-hidden="true" />
        {t.mira.askAboutProject}
      </button>
    </article>
  )
}

function ProjectLinkList({ project: p }: { project: Project }) {
  const { t, l } = useI18n()
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const
  const pill =
    'inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-accent hover:text-accent'
  const repos = [p.links.repo, p.links.frontendRepo].filter(
    (r): r is NonNullable<typeof r> => Boolean(r),
  )
  return (
    <ul className="flex flex-wrap gap-3">
      {repos.map((link) => (
        <li key={link.url}>
          <a href={link.url} {...external} className={pill}>
            <GithubIcon className="size-4" />
            {l(link.label)}
            <span className="sr-only">{t.a11y.opensInNewTab}</span>
          </a>
        </li>
      ))}
      {p.links.live && (
        <li>
          <a href={p.links.live} {...external} className={pill}>
            <ExternalLink className="size-4" aria-hidden="true" />
            {t.actions.liveDemo}
            <span className="sr-only">{t.a11y.opensInNewTab}</span>
          </a>
        </li>
      )}
      {repos.length === 0 && !p.links.live && (
        <li className="text-sm text-muted">{t.pages.projects.privateCode}</li>
      )}
    </ul>
  )
}
