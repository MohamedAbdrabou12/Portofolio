/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { bundled } from '@/features/content/bundled'

const publicDir = resolve(process.cwd(), 'public')

describe('project presentation stays truthful', () => {
  it('every cover is a screenshot of a linked live demo, and all its files exist', () => {
    for (const p of bundled.projects) {
      if (!p.cover) continue
      expect(p.links.live, `${p.slug} has a cover but no live demo`).toBeTruthy()
      for (const w of p.cover.widths) {
        for (const ext of ['avif', 'webp']) {
          const file = resolve(publicDir, `.${p.cover.base}-${w}.${ext}`)
          expect(existsSync(file), file).toBe(true)
        }
      }
    }
  })

  it('in-progress projects are never shown with a finished period or a demo link', () => {
    const inProgress = bundled.projects.filter((p) => p.status === 'in_progress')
    expect(inProgress.map((p) => p.slug)).toContain('lumora')
    for (const p of inProgress) {
      expect(p.period?.end ?? null).toBeNull()
      expect(p.links.live ?? null).toBeNull()
    }
  })
})
