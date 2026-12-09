import education from '@content/education.json'
import profile from '@content/profile.json'
import { ORIGIN } from '@/lib/seo'
import type { Locale } from '@/i18n'

/**
 * schema.org data built only from verified public content (content/*.json).
 * Never add private fields (phone numbers beyond the approved one, nationality, age, …).
 */
export function personJsonLd(locale: Locale) {
  const c = profile.contact
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${ORIGIN}/#person`,
    name: profile.name.en,
    alternateName: profile.name.ar,
    jobTitle: profile.title[locale] ?? profile.title.en,
    description: profile.tagline[locale] ?? profile.tagline.en,
    url: `${ORIGIN}/`,
    image: `${ORIGIN}${profile.photo}-640.webp`,
    email: `mailto:${c.email}`,
    sameAs: [c.linkedin, c.github],
    address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' },
    alumniOf: education.education.map((e) => ({
      '@type': 'EducationalOrganization',
      name: e.institution.en,
    })),
    knowsAbout: ['FastAPI', 'Django', 'Python', 'React', 'TypeScript', 'PostgreSQL', 'REST APIs'],
  }
}

export function websiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${ORIGIN}/#website`,
    name: 'Mohamed Abdrabou.ai',
    url: `${ORIGIN}/`,
    inLanguage: locale === 'ar' ? ['ar', 'en'] : ['en', 'ar'],
    author: { '@id': `${ORIGIN}/#person` },
  }
}
