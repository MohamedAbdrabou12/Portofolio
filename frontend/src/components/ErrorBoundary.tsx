import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useRouteError } from 'react-router'
import { useI18n } from '@/app/providers/i18n'
import { Button } from '@/components/ui/Button'

export function ErrorPanel({ onRetry }: { onRetry?: () => void }) {
  const { t } = useI18n()
  return (
    <div role="alert" className="card mx-auto my-10 max-w-lg p-6 text-center">
      <h2 className="text-lg font-semibold">{t.common.errorTitle}</h2>
      <p className="mt-2 text-sm text-muted">{t.common.errorBody}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          {t.actions.retry}
        </Button>
      )}
    </div>
  )
}

/** Isolates a section so one failing widget cannot take down the page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI error', error, info.componentStack)
  }
  render() {
    return this.state.failed ? (
      <ErrorPanel onRetry={() => this.setState({ failed: false })} />
    ) : (
      this.props.children
    )
  }
}

/** Router-level error element (failed lazy chunk, render error in a route). */
export function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="container-page py-24">
      <ErrorPanel onRetry={() => window.location.reload()} />
    </div>
  )
}
