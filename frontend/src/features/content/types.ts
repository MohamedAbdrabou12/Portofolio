/** Mirrors backend/app/modules/{projects,portfolio}/schemas.py. */
import type { Localized } from '@/app/providers/i18n'

export type Category = 'main' | 'supporting' | 'training'
export type Kind = 'client' | 'team' | 'personal' | 'training'
export type Domain = 'backend' | 'frontend' | 'auth' | 'database' | 'devops' | 'ai'
export type ProjectStatus = 'in_progress' | 'completed'

export interface Project {
  slug: string
  order: number
  featured: boolean
  category: Category
  kind: Kind
  status?: ProjectStatus | null
  title: Localized
  tagline: Localized
  period: { start: string; end: string | null } | null
  teamSize: number | null
  role: Localized
  summary: Localized
  problem: Localized | null
  objectives: Localized[]
  stack: string[]
  domains: Domain[]
  architecture: { summary: Localized; layers: { name: string; items: string[] }[] } | null
  contributions: Localized[]
  teamContext: Localized | null
  engineering: { title: Localized; body: Localized }[]
  links: {
    repo?: { url: string; label: Localized } | null
    frontendRepo?: { url: string; label: Localized } | null
    live?: string | null
  }
  evidence: Localized | null
  caseStudy: boolean
  /** A real screenshot (only for verified live demos). */
  cover?: {
    base: string
    widths: number[]
    width: number
    height: number
    alt: Localized
    source: 'live_demo'
  } | null
  gaps?: Localized[]
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  size: number
}

export interface Experience {
  id: string
  order: number
  title: Localized
  org: Localized
  context: Localized | null
  location: Localized
  employment: Localized
  start: string
  end: string | null
  projectSlug: string | null
  highlights: Localized[]
  stack: string[]
}

export interface Education {
  id: string
  order: number
  kind: 'degree' | 'training'
  program: Localized
  institution: Localized
  location: Localized | null
  start: string
  end: string | null
  highlights: Localized[]
  certificate: { image: string; widths: number[]; width: number; height: number } | null
}

export interface SkillCategory {
  id: string
  title: Localized
  summary: Localized
  skills: { name: string; usage: Localized; level?: 'training' | 'practice' | 'production' | null }[]
}

export interface ProjectFilters {
  q?: string
  category?: Category
  domain?: Domain
  tech?: string
}
