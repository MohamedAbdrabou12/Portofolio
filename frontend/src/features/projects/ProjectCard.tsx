import { ArrowUpRight, Users } from 'lucide-react'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Badge } from '@/components/ui/Badge'
import type { Project } from '@/features/content/types'
import { reactMira } from '@/features/mira/mood'
import { fmt } from '@/lib/format'
import { ProjectCover, ProjectLinks, StatusBadge } from './ProjectVisual'

export function ProjectCard({ project, index }: { project: Project; index?: number }) {
  const { t, l } = useI18n()
  const pt = t.pages.projects
  return (
    <article
      className="card card-interactive group relative flex h-full flex-col overflow-hidden"
      // MIRA glances at the work a visitor is looking at (ignored while she is busy or asleep).
      onPointerEnter={() => reactMira('curious', 1400)}
      onFocus={() => reactMira('curious', 1400)}
    >
      <div className="relative border-b border-line">
        <ProjectCover
          project={project}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
        />
        {project.status && <StatusBadge status={project.status} className="absolute start-4 top-4" />}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">
            {index !== undefined && (
              <span className="text-accent">{String(index + 1).padStart(2, '0')} / </span>
            )}
            {pt.kinds[project.kind]}
          </p>
          {project.caseStudy && <Badge tone="signal">{pt.caseStudy}</Badge>}
        </div>
        <h3 className="mt-4 flex items-start justify-between gap-3 text-xl font-semibold">
          <Link
            to={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-[inherit]"
          >
            {l(project.title)}
          </Link>
          <ArrowUpRight
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
          />
        </h3>
        <p className="mt-1 text-sm text-muted">{l(project.tagline)}</p>
        <p className="mt-4 text-sm leading-relaxed">
          <span className="font-medium text-fg">{pt.myRole}: </span>
          <span className="text-muted">{l(project.role)}</span>
        </p>
        <div className="mt-auto pt-6">
          <ul className="flex flex-wrap gap-1.5" aria-label={t.pages.project.stack}>
            {project.stack.slice(0, 5).map((s) => (
              <li key={s}>
                <Badge>{s}</Badge>
              </li>
            ))}
            {project.stack.length > 5 && (
              <li>
                <Badge>+{project.stack.length - 5}</Badge>
              </li>
            )}
          </ul>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
            <p className="flex items-center gap-1.5 text-xs text-muted">
              {project.teamSize ? (
                <>
                  <Users className="size-3.5" aria-hidden="true" />
                  {fmt(pt.team, { n: project.teamSize })}
                </>
              ) : (
                project.period?.start.slice(0, 4)
              )}
            </p>
            <ProjectLinks project={project} />
          </div>
        </div>
      </div>
    </article>
  )
}
