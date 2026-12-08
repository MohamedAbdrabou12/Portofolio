import { createBrowserRouter } from 'react-router'
import { RouteError } from '@/components/ErrorBoundary'
import { Layout } from '@/components/layout/Layout'

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const routes = [
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: page(() => import('@/pages/HomePage')) },
      { path: 'projects', lazy: page(() => import('@/pages/ProjectsPage')) },
      { path: 'projects/:slug', lazy: page(() => import('@/pages/ProjectDetailPage')) },
      { path: 'about', lazy: page(() => import('@/pages/AboutPage')) },
      { path: 'experience', lazy: page(() => import('@/pages/ExperiencePage')) },
      { path: 'stack', lazy: page(() => import('@/pages/StackPage')) },
      { path: '*', lazy: page(() => import('@/pages/NotFoundPage')) },
    ],
  },
]

export const router = createBrowserRouter(routes)
