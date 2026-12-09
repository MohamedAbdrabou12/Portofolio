/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import EngineeringPage from '@/pages/EngineeringPage'
import WorkflowPage from '@/pages/WorkflowPage'
import { renderWithApp } from '@/test/render'
import { flows, nodes } from './architecture'
import { loop } from '@/features/workflow/loop'
import { prompts, splitSections } from '@/features/workflow/prompts'

// Vitest runs from frontend/, so the repository root is its parent.
const repoRoot = resolve(process.cwd(), '..')

describe('architecture model', () => {
  it('links only to files that exist in the repository', () => {
    const paths = [
      ...nodes.flatMap((n) => n.files),
      ...loop.map((s) => s.artifact),
      ...prompts.map((p) => p.file),
    ]
    const missing = paths.filter((p) => !existsSync(resolve(repoRoot, p)))
    expect(missing).toEqual([])
  })

  it('flows reference known nodes', () => {
    const ids = new Set(nodes.map((n) => n.id))
    expect(flows.flatMap((f) => f.steps.map((s) => s.node)).filter((id) => !ids.has(id))).toEqual(
      [],
    )
  })
})

describe('EngineeringPage', () => {
  it('shows component details and steps through a flow', async () => {
    renderWithApp(<EngineeringPage />, '/engineering')
    await userEvent.click(screen.getByRole('button', { name: /Redis/ }))
    expect(screen.getByRole('heading', { level: 3, name: 'Redis' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Send a contact message' }))
    expect(screen.getByText('Step 1/7')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Pause flow' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('Step 2/7')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Caddy' })).toBeInTheDocument()
    // Status labels are honest: MIRA is live now that it ships.
    const mira = screen.getByRole('button', { name: /MIRA assistant/ })
    expect(mira).not.toHaveAccessibleName(/Planned/)
  })
})

describe('Prompt explorer', () => {
  it('bundles the original prompts verbatim and splits them into sections', () => {
    expect(prompts.map((p) => p.id)).toEqual(['P001', 'P002', 'P003'])
    expect(prompts[2]!.text).toContain('AUTONOMOUS ENGINEERING EXECUTION DIRECTIVES')
    expect(splitSections(prompts[2]!.text).length).toBeGreaterThan(10)
  })

  it('switches prompts and filters sections by search', async () => {
    renderWithApp(<WorkflowPage />, '/ai-workflow')
    await userEvent.click(screen.getByRole('button', { name: /P003/ }))
    const reader = screen.getByLabelText('Prompt P003, original text')
    expect(
      within(reader).getByRole('heading', { name: /AUTONOMOUS ENGINEERING EXECUTION DIRECTIVES/ }),
    ).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), 'PostgreSQL 17')
    expect(await screen.findByText(/matching sections/)).toBeInTheDocument()
    expect(
      within(reader).getAllByText('PostgreSQL 17', { selector: 'mark' }).length,
    ).toBeGreaterThan(0)
  })
})
