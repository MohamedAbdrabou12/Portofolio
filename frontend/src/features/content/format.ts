import type { Locale } from '@/i18n'

/** "2025-10" → "Oct 2025" / "أكتوبر 2025"; "2019" stays "2019". */
export function formatMonth(value: string, locale: Locale): string {
  const [y, m] = value.split('-')
  if (!m) return y ?? value
  const d = new Date(Date.UTC(Number(y), Number(m) - 1, 1))
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-AE' : 'en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
    numberingSystem: 'latn',
  }).format(d)
}

export function formatRange(start: string, end: string | null, locale: Locale, present: string) {
  return `${formatMonth(start, locale)} – ${end ? formatMonth(end, locale) : present}`
}
