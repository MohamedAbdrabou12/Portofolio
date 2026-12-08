import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api'
import { bundled, filterProjects } from './bundled'
import type { Education, Experience, Page, Project, ProjectFilters, SkillCategory } from './types'

export type Source = 'api' | 'bundled'
export interface WithSource<T> {
  data: T
  source: Source
}

/** API errors that mean "backend unreachable/down", where bundled content is the right fallback. */
function isUnavailable(e: unknown): boolean {
  return e instanceof ApiError && (e.status === 0 || e.status >= 500)
}

async function withFallback<T>(load: () => Promise<T>, fallback: () => T): Promise<WithSource<T>> {
  try {
    return { data: await load(), source: 'api' }
  } catch (e) {
    if (isUnavailable(e)) return { data: fallback(), source: 'bundled' }
    throw e
  }
}

function toQuery(f: ProjectFilters): string {
  const p = new URLSearchParams({ size: '50' })
  for (const [k, v] of Object.entries(f)) if (v) p.set(k, String(v))
  return p.toString()
}

export function useProjects(filters: ProjectFilters = {}) {
  const empty = !filters.q && !filters.category && !filters.domain && !filters.tech
  return useQuery({
    queryKey: ['projects', filters],
    queryFn: ({ signal }) =>
      withFallback(
        async () => (await api.get<Page<Project>>(`/v1/projects?${toQuery(filters)}`, signal)).items,
        () => filterProjects(bundled.projects, filters),
      ),
    placeholderData: keepPreviousData,
    // Render instantly from bundled content, then refresh from the API.
    initialData: empty ? { data: filterProjects(bundled.projects, {}), source: 'bundled' as Source } : undefined,
    initialDataUpdatedAt: 0,
  })
}

export function useProject(slug: string) {
  const local = bundled.projects.find((p) => p.slug === slug)
  return useQuery({
    queryKey: ['project', slug],
    queryFn: ({ signal }) =>
      withFallback(
        () => api.get<Project>(`/v1/projects/${encodeURIComponent(slug)}`, signal),
        () => {
          if (!local) throw new ApiError(404, 'not_found', 'Project not found')
          return local
        },
      ),
    initialData: local ? { data: local, source: 'bundled' as Source } : undefined,
    initialDataUpdatedAt: 0,
    retry: (count, e) => !(e instanceof ApiError && e.status === 404) && count < 1,
  })
}

function documentQuery<T>(key: string, path: string, pick: (raw: never) => T, local: T) {
  return {
    queryKey: [key],
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      withFallback(async () => pick((await api.get(path, signal)) as never), () => local),
    initialData: { data: local, source: 'bundled' as Source },
    initialDataUpdatedAt: 0,
  }
}

export const useExperience = () =>
  useQuery(
    documentQuery<Experience[]>('experience', '/v1/experience', (r: { experience: Experience[] }) => r.experience, bundled.experience),
  )
export const useEducation = () =>
  useQuery(
    documentQuery<Education[]>('education', '/v1/education', (r: { education: Education[] }) => r.education, bundled.education),
  )
export const useSkills = () =>
  useQuery(
    documentQuery<SkillCategory[]>('skills', '/v1/skills', (r: { categories: SkillCategory[] }) => r.categories, bundled.skills),
  )
