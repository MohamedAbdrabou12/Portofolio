/**
 * Content bundled at build time from /content (ADR-006). Used as instant initial data and
 * as a fallback when the API is unreachable, never as a substitute for a working API.
 */
import educationJson from '@content/education.json'
import experienceJson from '@content/experience.json'
import projectsJson from '@content/projects.json'
import skillsJson from '@content/skills.json'
import type { Education, Experience, Project, ProjectFilters, SkillCategory } from './types'

export const bundled = {
  projects: projectsJson.projects as unknown as Project[],
  experience: experienceJson.experience as unknown as Experience[],
  education: educationJson.education as unknown as Education[],
  skills: skillsJson.categories as unknown as SkillCategory[],
}

function searchText(p: Project): string {
  const parts = [p.slug, ...p.stack, ...p.domains]
  for (const l of [p.title, p.tagline, p.summary, p.role]) parts.push(l.en, l.ar ?? '')
  return parts.join(' ').toLowerCase()
}

/** Same semantics as the backend filter (AND across terms, exact tech match). */
export function filterProjects(projects: Project[], f: ProjectFilters): Project[] {
  const terms = (f.q ?? '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8)
  return projects
    .filter((p) => !f.category || p.category === f.category)
    .filter((p) => !f.domain || p.domains.includes(f.domain))
    .filter((p) => !f.tech || p.stack.some((s) => s.toLowerCase() === f.tech!.toLowerCase()))
    .filter((p) => {
      if (!terms.length) return true
      const text = searchText(p)
      return terms.every((t) => text.includes(t))
    })
    .sort((a, b) => a.order - b.order)
}
