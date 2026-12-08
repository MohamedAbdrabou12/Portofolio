import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import { renderWithApp } from '@/test/render'
import { jsonLdString } from './seo'
import { personJsonLd } from './structuredData'

describe('SEO', () => {
  it('escapes "<" so JSON-LD cannot break out of its script element', () => {
    expect(jsonLdString({ a: '</script><script>alert(1)</script>' })).not.toContain('<')
  })

  it('person data contains only approved public facts', () => {
    const json = JSON.stringify(personJsonLd('en'))
    expect(json).toContain('Mohamed Abdrabou')
    expect(json).toContain('https://github.com/MohamedAbdrabou12')
    // Private data must never appear in structured data.
    expect(json).not.toMatch(/\+20|nationality|birthDate|gender|maritalStatus/i)
    expect(json).not.toContain('telephone')
  })

  it('home page emits canonical, og:image and WebSite + Person JSON-LD', async () => {
    renderWithApp(<HomePage />, '/')
    await screen.findAllByRole('heading', { level: 1 })
    const ld = document.querySelector('script[type="application/ld+json"]')
    const data = JSON.parse(ld?.textContent ?? '[]') as { '@type': string }[]
    expect(data.map((d) => d['@type'])).toEqual(['WebSite', 'Person'])
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/\/$/)
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toMatch(
      /\/og\.jpg$/,
    )
  })

  it('404 page is noindex and has no canonical', () => {
    renderWithApp(<NotFoundPage />, '/nope')
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
    expect(document.querySelector('link[rel="canonical"]')).toBeNull()
  })
})
