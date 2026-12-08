import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import ProjectsPage from '@/pages/ProjectsPage'
import { renderWithApp } from '@/test/render'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { render } from '@testing-library/react'
import { Providers } from '@/app/Providers'

describe('ProjectsPage', () => {
  it('filters by search and category, syncing the URL, with API-down fallback', async () => {
    const { router } = renderWithApp(<ProjectsPage />, '/projects')
    expect(await screen.findByRole('heading', { name: 'Itkan Academy' })).toBeInTheDocument()
    expect(await screen.findByText(/live API is unreachable/)).toBeInTheDocument()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search projects' }), 'angular')
    expect(await screen.findByText('1 project')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dar El-Rahman' })).toBeInTheDocument()
    expect(router.state.location.search).toContain('q=angular')

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    const type = screen.getByRole('group', { name: 'Type' })
    await userEvent.click(within(type).getByRole('button', { name: 'Training' }))
    expect(await screen.findByText('2 projects')).toBeInTheDocument()
    expect(within(type).getByRole('button', { name: 'Training' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows an empty state', async () => {
    renderWithApp(<ProjectsPage />, '/projects?q=kubernetes')
    expect(await screen.findByText('No projects match these filters.')).toBeInTheDocument()
  })
})

describe('ProjectDetailPage', () => {
  function renderDetail(path: string) {
    const router = createMemoryRouter([{ path: '/projects/:slug', element: <ProjectDetailPage /> }], {
      initialEntries: [path],
    })
    return render(
      <Providers>
        <RouterProvider router={router} />
      </Providers>,
    )
  }

  it('renders the case study with contributions and an interactive architecture', async () => {
    renderDetail('/projects/itkan-academy')
    expect(await screen.findByRole('heading', { level: 1, name: 'Itkan Academy' })).toBeInTheDocument()
    expect(screen.getByText('Team of 5')).toBeInTheDocument()
    const layer = screen.getByRole('button', { name: /Async/ })
    await userEvent.click(layer)
    expect(layer).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Celery workers')).toBeInTheDocument()
  })

  it('renders the not-found page for unknown slugs', async () => {
    renderDetail('/projects/does-not-exist')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
