import {
  Database,
  ExternalLink,
  LayoutTemplate,
  Lock,
  Server,
  ShieldCheck,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { Picture } from '@/components/ui/Picture'
import type { Domain, Project, ProjectStatus } from '@/features/content/types'
import { cn } from '@/lib/cn'

const DOMAIN_ICON: Record<Domain, LucideIcon> = {
  backend: Server,
  frontend: LayoutTemplate,
  auth: ShieldCheck,
  database: Database,
  devops: Workflow,
  ai: Sparkles,
}

/** Small deterministic hash so each project gets stable, distinct artwork. */
function seed(text: string): number {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

/** Short display name: the part of the title before a colon. */
function shortName(project: Project): string {
  return (project.title.en.split(':')[0] ?? project.title.en).trim()
}

/**
 * Generated cover artwork for projects without a verified screenshot. It is decorative
 * (the card already names the project), so it is hidden from assistive technology and never
 * pretends to be a screenshot.
 */
function ArtCover({ project }: { project: Project }) {
  const s = seed(project.slug)
  const x = 20 + (s % 60)
  const y = 15 + ((s >> 8) % 50)
  const hue = s % 2 === 0 ? 'var(--accent)' : 'var(--signal)'
  const other = s % 2 === 0 ? 'var(--signal)' : 'var(--accent)'
  // A few deterministic "trace" lines, echoing an architecture diagram.
  const traces = Array.from({ length: 4 }, (_, i) => {
    const r = seed(`${project.slug}:${i}`)
    const y0 = 20 + (r % 60)
    const x1 = 30 + ((r >> 4) % 40)
    const y1 = 20 + ((r >> 10) % 60)
    return `M0 ${y0} H${x1} V${y1} H100`
  })
  return (
    <div
      aria-hidden="true"
      className="bg-sunken relative size-full overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at ${x}% ${y}%, color-mix(in oklab, ${hue} 32%, transparent), transparent 60%), radial-gradient(circle at ${100 - x}% ${100 - y / 2}%, color-mix(in oklab, ${other} 18%, transparent), transparent 55%)`,
      }}
    >
      <div className="bg-grid absolute inset-0 opacity-60" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {traces.map((d, i) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke={i % 2 ? other : hue}
            strokeOpacity={0.35}
            strokeWidth={0.4}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <span className="absolute end-4 top-4 flex gap-1.5 text-muted">
        {project.domains.slice(0, 4).map((d) => {
          const Icon = DOMAIN_ICON[d]
          return <Icon key={d} className="size-4" />
        })}
      </span>
      <p
        dir="ltr"
        className="absolute inset-x-5 bottom-4 line-clamp-2 text-[clamp(1.4rem,3.2vw,2rem)] leading-[1.05] font-semibold tracking-tight text-fg/85"
      >
        {shortName(project)}
      </p>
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
        <ArtCover project={project} />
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
