import type { Dictionary } from '@/i18n'

export interface NavItem {
  to: string
  key: keyof Dictionary['nav']
}

/** Header navigation. Only routes that exist are listed, so there are no dead links. */
export const primaryNav: NavItem[] = []

/** Footer navigation (secondary pages). */
export const footerNav: NavItem[] = [{ to: '/', key: 'home' }]

/** Target of the persistent "Let's talk" call to action. */
export const CTA_ROUTE = '/contact'
