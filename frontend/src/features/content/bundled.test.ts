import { describe, expect, it } from 'vitest'
import { bundled, filterProjects } from './bundled'

const slugs = (f: Parameters<typeof filterProjects>[1]) => filterProjects(bundled.projects, f).map((p) => p.slug)

describe('filterProjects (mirrors backend semantics)', () => {
  it('orders by `order` and returns everything without filters', () => {
    expect(slugs({})[0]).toBe('itkan-academy')
    expect(slugs({})).toHaveLength(bundled.projects.length)
  })
  it('matches technology exactly and case-insensitively', () => {
    expect(slugs({ tech: 'fastapi' })).toEqual(['itkan-academy', 'lumora', 'book-nook'])
  })
  it('ANDs free-text terms across EN and AR fields', () => {
    expect(slugs({ q: 'quran' })).toEqual(['itkan-academy', 'dar-el-rahman'])
    expect(slugs({ q: 'القرآن' })).toEqual(['itkan-academy', 'dar-el-rahman'])
    expect(slugs({ q: 'quran celery' })).toEqual(['itkan-academy'])
  })
  it('combines category and domain', () => {
    expect(slugs({ category: 'training', domain: 'devops' })).toEqual(['dbms-bash'])
  })
})

describe('content truthfulness', () => {
  it('never attributes the Book Nook AI recommendations to Mohamed', () => {
    const book = bundled.projects.find((p) => p.slug === 'book-nook')!
    expect(book.contributions.map((c) => c.en).join(' ').toLowerCase()).not.toContain('recommend')
  })
  it('does not feature the E-library mirror', () => {
    expect(bundled.projects.some((p) => /e-library/i.test(p.slug))).toBe(false)
  })
})
