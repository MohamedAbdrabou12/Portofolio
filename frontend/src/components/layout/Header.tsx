import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { CTA_ROUTE, primaryNav } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { ButtonLink } from '@/components/ui/Button'
import { LogoMark, Wordmark } from '@/components/ui/Logo'
import { cn } from '@/lib/cn'
import { LocaleToggle, ThemeToggle } from './Toggles'

export function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Close the mobile menu on navigation (adjusting state during render on location change).
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: lock scroll, focus first link, close on Escape, keep focus inside.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusables = () =>
      Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a,button') ?? [])
    focusables()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      } else if (e.key === 'Tab') {
        const items = focusables()
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-3 py-2 text-sm transition-colors',
      isActive ? 'text-fg bg-[color-mix(in_oklab,var(--fg)_7%,transparent)]' : 'text-muted hover:text-fg',
    )

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-[border-color,background-color] duration-300',
        scrolled || open ? 'glass border-line' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label={t.a11y.home}>
          <LogoMark />
          <Wordmark />
        </Link>

        <nav aria-label={t.a11y.primaryNav} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={linkClass} end={item.to === '/'}>
                  {t.nav[item.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LocaleToggle />
          <ThemeToggle />
          <ButtonLink to={CTA_ROUTE} size="sm" className="ms-2 hidden sm:inline-flex">
            {t.actions.letsTalk}
          </ButtonLink>
          {primaryNav.length > 0 && (
            <button
              ref={toggleRef}
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-fg lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label={t.a11y.primaryNav}
          className="bg-bg fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line lg:hidden"
        >
          <nav className="container-page py-6" aria-label={t.a11y.primaryNav}>
            <ul className="flex flex-col">
              {primaryNav.map((item, i) => (
                <li key={item.to} className="border-b border-line">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between py-4 font-display text-2xl',
                        isActive ? 'text-fg' : 'text-muted',
                      )
                    }
                  >
                    {t.nav[item.key]}
                    <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <ButtonLink to={CTA_ROUTE} size="lg" className="mt-8 w-full">
              {t.actions.letsTalk}
            </ButtonLink>
          </nav>
        </div>
      )}
    </header>
  )
}
