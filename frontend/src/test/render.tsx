import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { Providers } from '@/app/Providers'
import { Layout } from '@/components/layout/Layout'

/** Renders `element` inside the real providers and layout at `path`. */
export function renderWithApp(element: ReactElement, path = '/') {
  const router = createMemoryRouter(
    [{ element: <Layout />, children: [{ path: '*', element }] }],
    { initialEntries: [path] },
  )
  return { router, ...render(<Providers><RouterProvider router={router} /></Providers>) }
}
