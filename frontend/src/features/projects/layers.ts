import type { Project } from '@/features/content/types'

export interface Layer {
  name: string
  items: string[]
}

/** Stack items grouped into layers when a project has no written architecture. */
const LAYER_RULES: [string, RegExp][] = [
  ['Client', /react|angular|vue|next|html|css|tailwind|bootstrap|typescript|javascript|zod|tanstack|router|vite/i],
  ['API', /fastapi|django|flask|express|node|rest|graphql|jwt|pydantic/i],
  ['Data', /postgres|mysql|sqlite|mongo|redis|sqlalchemy|alembic|prisma|asyncpg/i],
  ['Infra', /docker|bash|linux|celery|nginx|github actions|ci|aws|render|vercel/i],
]

export function projectLayers(project: Project): Layer[] {
  if (project.architecture?.layers.length) {
    return project.architecture.layers.slice(0, 4).map((l) => ({ name: l.name, items: l.items }))
  }
  const layers: Layer[] = LAYER_RULES.map(([name]) => ({ name, items: [] }))
  for (const tech of project.stack) {
    const at = LAYER_RULES.findIndex(([, re]) => re.test(tech))
    if (at >= 0) layers[at]!.items.push(tech)
  }
  return layers.filter((l) => l.items.length > 0)
}

