import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderWithApp } from '@/test/render'

describe('theme', () => {
  it('toggles and persists the theme on <html>', async () => {
    document.documentElement.dataset.theme = 'dark'
    renderWithApp(<p>page</p>)
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('mai-theme')).toBe('light')
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })
})

describe('language', () => {
  it('switches to Arabic with RTL and persists it', async () => {
    renderWithApp(<p>page</p>)
    await userEvent.click(screen.getByRole('button', { name: 'التبديل إلى العربية' }))
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(localStorage.getItem('mai-locale')).toBe('ar')
    expect(screen.getByRole('link', { name: 'تخطَّ إلى المحتوى' })).toBeInTheDocument()
  })
})

describe('layout', () => {
  it('provides a skip link, landmarks and public contact links', () => {
    renderWithApp(<p>page</p>)
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toBeInTheDocument()
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: /mohamedabdrabou840@gmail.com/ })).toHaveAttribute(
      'href',
      'mailto:mohamedabdrabou840@gmail.com',
    )
    // Private data must never be rendered.
    expect(document.body.textContent).not.toMatch(/\+20|201006641942/)
  })

  it('shows the live API status from /api/health', async () => {
    renderWithApp(<p>page</p>)
    expect(await screen.findByText(/online · vtest/)).toBeInTheDocument()
  })
})
