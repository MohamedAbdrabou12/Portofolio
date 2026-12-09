import type { Dictionary } from '@/i18n'

export interface NavItem {
  to: string
  key: keyof Dictionary['nav']
}

/** Header navigation. Only routes that exist are listed, so there are no dead links. */
export const primaryNav: NavItem[] = [
  { to: '/projects', key: 'projects' },
  { to: '/engineering', key: 'engineering' },
  { to: '/ai-workflow', key: 'aiWorkflow' },
  { to: '/experience', key: 'experience' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
]

/** Footer navigation (secondary pages). */
export const footerNav: NavItem[] = [
  { to: '/', key: 'home' },
  { to: '/projects', key: 'projects' },
  { to: '/engineering', key: 'engineering' },
  { to: '/ai-workflow', key: 'aiWorkflow' },
  { to: '/stack', key: 'stack' },
  { to: '/experience', key: 'experience' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
  { to: '/privacy', key: 'privacy' },
]

/** Target of the persistent "Let's talk" call to action. */
export const CTA_ROUTE = '/contact'
