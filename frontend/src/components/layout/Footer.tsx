import { Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router'
import { footerNav } from '@/app/nav'
import { useI18n } from '@/app/providers/i18n'
import { GithubIcon as Github, LinkedinIcon as Linkedin } from '@/components/ui/BrandIcons'
import { LogoMark, Wordmark } from '@/components/ui/Logo'
import { useApiHealth } from '@/features/system/useApiHealth'
import { cn } from '@/lib/cn'
import { site } from '@/lib/site'

function ApiStatus() {
  const { t } = useI18n()
  const { data, isError, isPending } = useApiHealth()
  const online = !isError && data?.status === 'ok'
  return (
    <p className="flex items-center gap-2 font-mono text-xs text-muted" aria-live="polite">
      <span
        aria-hidden="true"
        className={cn(
          'size-2 rounded-full',
          isPending ? 'bg-line-strong' : online ? 'bg-success' : 'bg-warn',
        )}
      />
      {t.footer.apiStatus}:{' '}
      {isPending ? t.common.loading : online ? `${t.footer.apiOnline} · v${data.version}` : t.footer.apiOffline}
    </p>
  )
}

export function Footer() {
  const { t, l } = useI18n()
  const c = site.contact
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const
  const links = [
    { href: `mailto:${c.email}`, label: c.email, icon: Mail, ext: false },
    { href: c.whatsapp, label: `WhatsApp ${c.phoneDisplay}`, icon: MessageCircle, ext: true },
    { href: c.linkedin, label: 'LinkedIn', icon: Linkedin, ext: true },
    { href: c.github, label: 'GitHub', icon: Github, ext: true },
  ]
  return (
    <footer className="border-t border-line pb-20 sm:pb-0">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label={t.a11y.home}>
            <LogoMark />
            <Wordmark />
          </Link>
          <p className="mt-4 max-w-sm text-sm text-muted">{t.footer.tagline}</p>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-muted">{t.footer.builtWith}</p>
        </div>

        <nav aria-label={t.a11y.footerNav}>
          <ul className="grid gap-2 text-sm">
            {footerNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-muted transition-colors hover:text-fg">
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="grid content-start gap-2 text-sm">
          {links.map(({ href, label, icon: Icon, ext }) => (
            <li key={href}>
              <a
                href={href}
                {...(ext ? external : {})}
                className="inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span dir="ltr">{label}</span>
                {ext && <span className="sr-only"> {t.a11y.opensInNewTab}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {l(site.name)} · {l({ en: 'Dubai, UAE', ar: 'دبي، الإمارات' })}
          </p>
          <ApiStatus />
          <a href={c.repository} {...external} className="hover:text-fg">
            {t.footer.source}
            <span className="sr-only"> {t.a11y.opensInNewTab}</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
