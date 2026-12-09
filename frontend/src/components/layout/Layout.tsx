import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { MiraLauncher } from '@/features/mira/MiraLauncher'
import { Footer } from './Footer'
import { Header } from './Header'

export function Layout() {
  const { t } = useI18n()
  return (
    <>
      <a
        href="#main"
        className="bg-accent text-accent-fg fixed start-4 top-3 z-50 -translate-y-20 rounded-full px-4 py-2 text-sm font-medium transition-transform focus:translate-y-0"
      >
        {t.a11y.skipToContent}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MiraLauncher />
      <ScrollRestoration />
    </>
  )
}

function PageFallback() {
  const { t } = useI18n()
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center" role="status">
      <span className="font-mono text-sm text-muted">{t.common.loading}</span>
    </div>
  )
}
