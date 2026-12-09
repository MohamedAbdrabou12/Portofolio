/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithApp } from '@/test/render'
import { AiProfileSection } from './AiProfileSection'
import { capabilities } from './capabilities'

const repoRoot = resolve(process.cwd(), '..')
const REPO = 'https://github.com/MohamedAbdrabou12/Portofolio/blob/main/'

describe('AI capability claims', () => {
  it('covers every topic P003 §5 lists', () => {
    const names = capabilities.map((c) => c.name.en).join(' | ')
    for (const topic of [
      'Prompt engineering',
      'Context engineering',
      'Claude Code',
      'LLM integration',
      'OpenAI API',
      'RAG',
      'Code review',
      'debugging',
      'Agentic',
      'Tool calling',
      'MCP',
      'documentation and testing',
    ]) {
      expect(names).toContain(topic)
    }
  })

  it('never claims MCP or the OpenAI API beyond the evidence', () => {
    const tiers = (name: string) => capabilities.find((c) => c.name.en.includes(name))!.tiers
    expect(tiers('MCP')).toEqual(['learning'])
    expect(tiers('OpenAI API')).toEqual(['training'])
  })

  it('does not mark anything as both shipped here and still being built', () => {
    for (const c of capabilities) {
      expect(c.tiers.includes('building') && c.tiers.includes('portfolio'), c.name.en).toBe(false)
    }
  })

  it('links only to repository files that exist', () => {
    const files = capabilities
      .flatMap((c) => c.evidence.map((e) => e.href))
      .filter((h) => h.startsWith(REPO))
      .map((h) => h.slice(REPO.length))
    expect(files.filter((f) => !existsSync(resolve(repoRoot, f)))).toEqual([])
  })
})

describe('AiProfileSection', () => {
  it('states professional experience plainly and filters by evidence tier', async () => {
    renderWithApp(<AiProfileSection />, '/about')
    expect(screen.getByText(/I have not held an AI-specific job/)).toBeInTheDocument()
    const all = screen.getAllByRole('heading', { level: 3 }).length
    await userEvent.click(screen.getByRole('button', { name: /^Learning/ }))
    expect(screen.getByRole('button', { name: /^Learning/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { level: 3, name: /MCP/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3, name: /OpenAI API/ })).toBeNull()
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeLessThan(all)
  })
})
