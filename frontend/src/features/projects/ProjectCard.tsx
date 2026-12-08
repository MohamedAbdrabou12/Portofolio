import { ArrowUpRight, Users } from 'lucide-react'
import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Badge } from '@/components/ui/Badge'
import type { Project } from '@/features/content/types'
import { fmt } from '@/lib/format'

export function ProjectCard({ project, index }: { project: Project; index?: number }) {
  const { t, l } = useI18n()
  const pt = t.pages.projects
  return (
    <article className="card card-interactive group relative flex h-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">
          {index !== undefined && <span className="text-accent">{String(index + 1).padStart(2, '0')} / </span>}
          {pt.kinds[project.kind]}
        </p>
        {project.caseStudy && <Badge tone="signal">{pt.caseStudy}</Badge>}
      </div>
      <h3 className="mt-4 text-xl font-semibold">
        <Link to={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:rounded-[inherit]">
          {l(project.title)}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted">{l(project.tagline)}</p>
      <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-muted">{l(project.summary)}</p>
      <div className="mt-auto pt-6">
        {project.teamSize && (
          <p className="mb-3 flex items-center gap-1.5 text-xs text-muted">
            <Users className="size-3.5" aria-hidden="true" />
            {fmt(pt.team, { n: project.teamSize })}
          </p>
        )}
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
      </div>
      <ArrowUpRight
        aria-hidden="true"
        className="absolute end-5 top-16 size-5 text-muted opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
      />
    </article>
  )
}
