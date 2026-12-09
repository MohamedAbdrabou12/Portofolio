import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LockKeyhole, LogOut } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, Outlet } from 'react-router'
import { ThemeToggle } from '@/components/layout/Toggles'
import { LogoMark, Wordmark } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { ApiError } from '@/lib/api'
import { makeAdminApi, type AdminApi, type Session } from './api'
import { AdminContext } from './context'

/** Private dashboard shell: checks the cookie session, then renders the nested admin routes. */
export function AdminApp() {
  const client = useQueryClient()
  // The CSRF token is read from the cached session at request time.
  const api = useMemo(
    () => makeAdminApi(() => client.getQueryData<Session>(['admin', 'session'])?.csrf_token),
    [client],
  )
  const session = useQuery({
    queryKey: ['admin', 'session'],
    queryFn: api.session,
    retry: false,
    staleTime: 60_000,
  })

  const logout = useMutation({
    mutationFn: api.logout,
    onSettled: () => {
      // Drop every cached private record on sign-out.
      client.removeQueries({ queryKey: ['admin'] })
      void session.refetch()
    },
  })

  return (
    <div className="min-h-dvh bg-bg">
      <title>Admin · Mohamed Abdrabou.ai</title>
      <meta name="robots" content="noindex, nofollow" />
      <header className="border-b border-line">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/admin" aria-label="Admin home" className="flex items-center gap-2">
              <LogoMark className="size-8" />
              <Wordmark className="max-sm:hidden" />
            </Link>
            <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">
              admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {session.data && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="max-sm:sr-only">Sign out</span>
              </Button>
            )}
          </div>
        </div>
      </header>
      <main id="main" className="container-page py-8">
        {session.isPending ? (
          <p role="status" className="font-mono text-sm text-muted">
            Checking session…
          </p>
        ) : session.data ? (
          <AdminContext value={{ api, session: session.data }}>
            <Outlet />
          </AdminContext>
        ) : session.error instanceof ApiError && session.error.status === 401 ? (
          <LoginForm
            api={api}
            onSuccess={(s) => {
              client.setQueryData(['admin', 'session'], s)
            }}
          />
        ) : (
          <p role="alert" className="text-danger">
            The admin API is unreachable. Check that the backend is running.
          </p>
        )}
      </main>
    </div>
  )
}

function LoginForm({ api, onSuccess }: { api: AdminApi; onSuccess: (s: Session) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useMutation({
    mutationFn: () => api.login(email, password),
    onSuccess: (s) => {
      setPassword('')
      onSuccess(s)
    },
  })
  const error = login.error instanceof ApiError ? login.error : null
  const message =
    error?.code === 'rate_limited'
      ? `Too many attempts. Try again in ${Math.ceil((error.retryAfter ?? 900) / 60)} minutes.`
      : error?.code === 'invalid_credentials'
        ? 'Invalid email or password.'
        : login.error
          ? 'Sign-in failed. Please try again.'
          : null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    login.mutate()
  }

  return (
    <div className="mx-auto mt-10 max-w-sm">
      <div className="card p-6 md:p-8">
        <span className="inline-flex size-11 items-center justify-center rounded-xl border border-line text-signal">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Admin sign-in</h1>
        <p className="mt-1 text-sm text-muted">Private dashboard for Mohamed Abdrabou.ai submissions.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-line bg-sunken px-4 py-3 text-base font-normal outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-line bg-sunken px-4 py-3 text-base font-normal outline-none focus:border-accent"
            />
          </label>
          {message && (
            <p role="alert" className="text-danger text-sm">
              {message}
            </p>
          )}
          <Button type="submit" disabled={login.isPending}>
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        Accounts are created on the server with{' '}
        <code className="font-mono">python -m app.modules.admin.cli</code>.
      </p>
    </div>
  )
}
