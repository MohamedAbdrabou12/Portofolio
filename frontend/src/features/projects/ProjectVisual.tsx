import { ExternalLink, Lock } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { Picture } from '@/components/ui/Picture'
import type { Project, ProjectStatus } from '@/features/content/types'
import { cn } from '@/lib/cn'
import { projectLayers } from './layers'

/** Small deterministic hash so each project gets a stable accent placement. */
function seed(text: string): number {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

/** First words of an architecture item ("React 19 + TypeScript dashboards" -> "React 19"). */
function chip(item: string): string {
  const short = item.split(/[,(:+]| with | and | for /)[0]!.trim()
  return short.length > 22 ? `${short.slice(0, 21)}…` : short
}

/**
 * Cover for projects without a verified screenshot: a blueprint of the project's real layers and
 * stack, so every card shows something true about how it is built. It repeats information that
 * the card and case study give in text, so it is hidden from assistive technology.
 */
function BlueprintCover({ project }: { project: Project }) {
  const s = seed(project.slug)
  const glowX = 55 + (s % 35)
  const glowY = 10 + ((s >> 8) % 40)
  const hue = s % 2 === 0 ? 'var(--accent)' : 'var(--signal)'
  const layers = projectLayers(project)
  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="bg-sunken relative size-full overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at ${glowX}% ${glowY}%, color-mix(in oklab, ${hue} 22%, transparent), transparent 55%)`,
      }}
    >
      <div className="bg-grid absolute inset-0 opacity-50" />
      <ol className="absolute inset-x-5 top-1/2 grid -translate-y-1/2 gap-2 sm:inset-x-6">
        {layers.map((layer, i) => (
          <li key={layer.name} className="relative flex items-center gap-3">
            {/* connector between layers */}
            {i < layers.length - 1 && (
              <span className="absolute start-[0.3rem] top-1/2 h-[calc(100%+0.5rem)] w-px bg-[color-mix(in_oklab,var(--accent)_35%,transparent)]" />
            )}
            <span
              className="relative size-[0.65rem] shrink-0 rounded-full border-2 bg-sunken"
              style={{ borderColor: i === 0 ? hue : 'var(--line-strong)' }}
            />
            <span className="w-14 shrink-0 font-mono text-[0.62rem] tracking-[0.14em] text-muted uppercase">
              {layer.name}
            </span>
            <span className="flex min-w-0 flex-wrap gap-1.5 overflow-hidden" style={{ maxHeight: '1.6rem' }}>
              {layer.items.slice(0, 3).map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-line bg-[color-mix(in_oklab,var(--bg-elev)_80%,transparent)] px-2 py-0.5 text-[0.7rem] whitespace-nowrap text-fg/85"
                >
                  {chip(item)}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function ProjectCover({
  project,
  sizes,
  priority,
  className,
}: {
  project: Project
  sizes: string
  priority?: boolean
  className?: string
}) {
  const { l } = useI18n()
  const c = project.cover
  return (
    <div className={cn('relative aspect-[16/10] overflow-hidden', className)}>
      {c ? (
        <Picture
          base={c.base}
          widths={c.widths}
          width={c.width}
          height={c.height}
          sizes={sizes}
          alt={l(c.alt)}
          priority={priority}
          className="size-full object-cover object-top"
        />
      ) : (
        <BlueprintCover project={project} />
      )}
    </div>
  )
}

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const { t } = useI18n()
  const live = status === 'in_progress'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.72rem] leading-5 backdrop-blur',
        live
          ? 'border-[color-mix(in_oklab,var(--warn)_50%,transparent)] bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] text-warn'
          : 'border-line bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] text-muted',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', live ? 'bg-warn motion-safe:animate-pulse' : 'bg-success')}
      />
      {t.pages.projects.status[status]}
    </span>
  )
}

/**
 * Icon links to where a project can be seen: GitHub for source, a monitor/external icon for a
 * verified live demo, and a lock when no public source exists. Never renders a dead link.
 */
export function ProjectLinks({ project, className }: { project: Project; className?: string }) {
  const { t, l } = useI18n()
  const pt = t.pages.projects
  const both = Boolean(project.links.repo && project.links.frontendRepo)
  // With two repositories, short tags tell them apart; the full label is in the accessible name.
  const repos = [
    project.links.repo && { ...project.links.repo, tag: both ? 'BE' : null },
    project.links.frontendRepo && { ...project.links.frontendRepo, tag: both ? 'FE' : null },
  ].filter((r): r is NonNullable<typeof r> => Boolean(r))
  const item =
    'relative z-10 inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2.5 border border-line text-muted transition-colors hover:border-accent hover:text-accent'
  return (
    <ul className={cn('flex items-center gap-2', className)}>
      {repos.map((r) => (
        <li key={r.url}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
            title={l(r.label)}
          >
            <GithubIcon className="size-4" />
            {r.tag && (
              <span aria-hidden="true" className="font-mono text-[0.65rem]">
                {r.tag}
              </span>
            )}
            <span className="sr-only">
              {pt.sourceCode}: {l(r.label)} {t.a11y.opensInNewTab}
            </span>
          </a>
        </li>
      ))}
      {project.links.live && (
        <li>
          <a
            href={project.links.live}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
            title={t.actions.liveDemo}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only">
              {t.actions.liveDemo} {t.a11y.opensInNewTab}
            </span>
          </a>
        </li>
      )}
      {repos.length === 0 && (
        <li className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Lock className="size-3.5" aria-hidden="true" />
          {pt.privateCode}
        </li>
      )}
    </ul>
  )
}
