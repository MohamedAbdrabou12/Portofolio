import { Languages, Moon, Sun } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { useTheme } from '@/app/providers/theme'

const iconBtn =
  'inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:text-fg ' +
  'hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useI18n()
  const label = theme === 'dark' ? t.a11y.switchToLight : t.a11y.switchToDark
  return (
    <button type="button" onClick={toggleTheme} className={iconBtn} aria-label={label} title={label}>
      {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  )
}

export function LocaleToggle() {
  const { locale, setLocale, t } = useI18n()
  const next = locale === 'en' ? 'ar' : 'en'
  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      className={iconBtn + ' w-auto gap-1.5 px-3 font-mono text-xs'}
      aria-label={t.a11y.switchLanguage}
      title={t.a11y.switchLanguage}
      lang={next}
    >
      <Languages className="size-4" aria-hidden="true" />
      <span aria-hidden="true">{t.common.languageShort}</span>
    </button>
  )
}
