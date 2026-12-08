import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { safeStorage } from '@/lib/storage'
import { dictionaries, type Dictionary, type Locale } from '@/i18n'

const KEY = 'mai-locale'

/** Bilingual value as stored in content/*.json. Arabic falls back to English when absent. */
export interface Localized {
  en: string
  ar?: string
}

interface I18nContextValue {
  locale: Locale
  dir: 'ltr' | 'rtl'
  t: Dictionary
  setLocale: (l: Locale) => void
  /** Pick the current-locale string from a content value. */
  l: (value: Localized | string | undefined) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function initialLocale(): Locale {
  return safeStorage.get(KEY) === 'ar' || document.documentElement.lang === 'ar' ? 'ar' : 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const dir = locale === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  const setLocale = useCallback((l: Locale) => {
    safeStorage.set(KEY, l)
    setLocaleState(l)
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir,
      t: dictionaries[locale],
      setLocale,
      l: (v) =>
        v === undefined ? '' : typeof v === 'string' ? v : (locale === 'ar' && v.ar) || v.en,
    }),
    [locale, dir, setLocale],
  )
  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n(): I18nContextValue {
  const ctx = use(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
