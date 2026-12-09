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
      { path: 'engineering', lazy: page(() => import('@/pages/EngineeringPage')) },
      { path: 'ai-workflow', lazy: page(() => import('@/pages/WorkflowPage')) },
      { path: 'contact', lazy: page(() => import('@/pages/ContactPage')) },
      { path: 'privacy', lazy: page(() => import('@/pages/PrivacyPage')) },
      { path: '*', lazy: page(() => import('@/pages/NotFoundPage')) },
    ],
  },
  {
    // Private dashboard: its own shell, no public header/footer, never indexed.
    path: 'admin',
    errorElement: <RouteError />,
    lazy: async () => ({ Component: (await import('@/features/admin/AdminApp')).AdminApp }),
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/features/admin/Inbox')).Inbox }),
      },
      {
        path: 'submissions/:id',
        lazy: async () => ({
          Component: (await import('@/features/admin/SubmissionView')).SubmissionView,
        }),
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
