/** English UI strings: the typed source of truth. `ar.ts` must match this shape (ADR-009). */
export const en = {
  meta: {
    siteName: 'MOHAMED.AI',
    defaultTitle: 'Mohamed Abdrabou | Full Stack Developer',
    defaultDescription:
      'Mohamed Abdrabou: Full Stack Developer (FastAPI, React, TypeScript, PostgreSQL) and AI-assisted software engineer based in Dubai, UAE.',
  },
  a11y: {
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    primaryNav: 'Primary',
    footerNav: 'Footer',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    switchLanguage: 'التبديل إلى العربية',
    opensInNewTab: '(opens in a new tab)',
    home: 'MOHAMED.AI home',
  },
  nav: {
    home: 'Home',
    projects: 'Projects',
    engineering: 'Engineering',
    ai: 'AI Lab',
    aiWorkflow: 'AI Workflow',
    stack: 'Stack',
    about: 'About',
    experience: 'Experience',
    playground: 'Playground',
    insights: 'Insights',
    contact: 'Contact',
    privacy: 'Privacy',
  },
  actions: {
    letsTalk: "Let's talk",
    startProject: 'Start a project',
    viewProjects: 'View projects',
    downloadCv: 'Download CV',
    viewCaseStudy: 'Read case study',
    viewCode: 'Source code',
    liveDemo: 'Live demo',
    backTo: 'Back to',
    retry: 'Try again',
    copy: 'Copy',
    copied: 'Copied',
  },
  common: {
    languageShort: 'AR',
    loading: 'Loading…',
    errorTitle: 'Something went wrong',
    errorBody: 'This section could not be loaded. The rest of the site still works.',
    offlineData: 'Showing bundled data: the live API is unreachable.',
    location: 'Dubai, United Arab Emirates',
    present: 'Present',
  },
  footer: {
    tagline: 'Building intelligent systems. Engineering real solutions.',
    builtWith: 'Built with React, FastAPI and PostgreSQL: designed, directed and reviewed by Mohamed, implemented with AI assistance.',
    source: 'View this site’s source',
    rights: 'Mohamed Abdrabou',
    apiStatus: 'API status',
    apiOnline: 'online',
    apiOffline: 'unreachable',
  },
  home: {
    heroEyebrow: 'Dubai, UAE · Open to opportunities',
    heroTitle: 'Building intelligent systems.',
    heroTitleAccent: 'Engineering real solutions.',
    heroIntro:
      'I’m Mohamed Abdrabou, a Full Stack Developer working with FastAPI, React, TypeScript and PostgreSQL. I design backends, build interfaces, and use AI tools as an engineering multiplier, with every result reviewed and tested.',
    photoAlt: 'Portrait of Mohamed Abdrabou',
    codeComment: '// verified profile: no invented metrics',
  },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist or has moved.',
    cta: 'Go home',
  },
}

/** Recursively widens string literals so translations can differ. */
type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> }
export type Dictionary = Widen<typeof en>
