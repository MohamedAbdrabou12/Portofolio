import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router'
import { CTA_ROUTE, primaryNav } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { ButtonLink } from '@/components/ui/Button'
import { LogoMark, Wordmark } from '@/components/ui/Logo'
import { cn } from '@/lib/cn'
import { site } from '@/lib/site'
import { LocaleToggle, ThemeToggle } from './Toggles'

export function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])

  // Close the menu on navigation (adjusting state during render on location change).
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

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative rounded-full px-3 py-1.5 text-[0.84rem] transition-colors duration-300',
      isActive
        ? 'text-fg bg-[color-mix(in_oklab,var(--fg)_8%,transparent)]'
        : 'text-muted hover:text-fg',
    )

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-[border-color,background-color] duration-300',
        scrolled ? 'glass border-line' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg"
          aria-label={t.a11y.home}
        >
          <LogoMark className="max-[400px]:hidden" />
          <Wordmark className="max-[360px]:text-[0.86rem]" />
        </Link>

        <nav aria-label={t.a11y.primaryNav} className="hidden lg:block">
          <ul className="flex items-center gap-0.5 rounded-full border border-line bg-[color-mix(in_oklab,var(--bg-elev)_70%,transparent)] p-1">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={linkClass} end={item.to === '/'}>
                  {t.nav[item.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5">
          <LocaleToggle />
          <ThemeToggle />
          <ButtonLink to={CTA_ROUTE} size="sm" className="ms-2 max-lg:hidden">
            {t.actions.letsTalk}
          </ButtonLink>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t.a11y.openMenu}
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
      {/* Reading progress (CSS scroll timeline; hidden where unsupported or reduced motion). */}
      <div
        aria-hidden="true"
        className="scroll-progress pointer-events-none absolute inset-x-0 -bottom-px h-px bg-accent/70"
      />

      {open && <MobileMenu onClose={close} returnFocus={toggleRef} />}
    </header>
  )
}

/**
 * Mobile navigation drawer.
 *
 * Rendered in a portal on <body>: the header gets `backdrop-filter` once the page scrolls, and a
 * filtered ancestor becomes the containing block of `position: fixed` descendants. That clipped
 * the old in-header menu to the 64px header box (it rendered 1px tall on phones, P010).
 */
function MobileMenu({
  onClose,
  returnFocus,
}: {
  onClose: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  const { t } = useI18n()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.getElementById('root')
    const html = document.documentElement
    const gap = window.innerWidth - html.clientWidth
    const prev = { overflow: html.style.overflow, padding: html.style.paddingInlineEnd }
    // Lock background scroll without a layout jump, and take the page out of the tab order.
    html.style.overflow = 'hidden'
    if (gap > 0) html.style.paddingInlineEnd = `${gap}px`
    root?.setAttribute('inert', '')
    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href],button') ?? [])
    focusables()[1]?.focus() // the first link (index 0 is the close button)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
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
    const toggle = returnFocus.current
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      html.style.overflow = prev.overflow
      html.style.paddingInlineEnd = prev.padding
      root?.removeAttribute('inert')
      toggle?.focus()
    }
  }, [onClose, returnFocus])

  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  return createPortal(
    <div data-menu-layer className="fixed inset-0 z-[70] lg:hidden">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="menu-backdrop absolute inset-0 bg-black/45 backdrop-blur-[2px]"
      />
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        className="menu-panel bg-bg absolute inset-y-0 end-0 flex w-[min(22rem,88vw)] flex-col border-s border-line shadow-2xl shadow-black/40"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 px-5">
          <span className="eyebrow">{t.nav.menu}</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-10 items-center justify-center rounded-full text-fg hover:bg-[color-mix(in_oklab,var(--fg)_8%,transparent)]"
            aria-label={t.a11y.closeMenu}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-5 pb-6" aria-label={t.a11y.primaryNav}>
          <ul className="menu-links flex flex-col">
            {[{ to: '/', key: 'home' as const }, ...primaryNav].map((item, i) => (
              <li key={item.to} style={{ '--i': i } as CSSProperties} className="border-b border-line">
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-baseline justify-between gap-4 py-3.5 text-xl font-medium tracking-tight transition-colors',
                      isActive ? 'text-fg' : 'text-muted hover:text-fg',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={cn('size-1.5 rounded-full', isActive ? 'bg-accent' : 'bg-transparent')}
                        />
                        {t.nav[item.key]}
                      </span>
                      <span className="font-mono text-[0.7rem] text-muted" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shrink-0 border-t border-line px-5 py-5">
          <ButtonLink to={CTA_ROUTE} size="lg" className="w-full" onClick={onClose}>
            {t.actions.letsTalk}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
          </ButtonLink>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
            <a href={site.contact.github} {...external} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 hover:text-fg">
              <GithubIcon className="size-4" /> GitHub
              <span className="sr-only"> {t.a11y.opensInNewTab}</span>
            </a>
            <a href={site.contact.linkedin} {...external} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 hover:text-fg">
              <LinkedinIcon className="size-4" /> LinkedIn
              <span className="sr-only"> {t.a11y.opensInNewTab}</span>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
