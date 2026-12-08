# Feature Roadmap

Status legend: ⬜ planned · 🟨 in progress · ✅ done (tested, committed, pushed) · ⏸ blocked

## Phase 0: Discovery and planning
- ✅ Repository, references, GitHub and reference-site audit
- ✅ Documentation set, prompt record, ADRs

## Phase 1: Foundation
- ✅ Backend skeleton: config, logging, errors, health, DB, Alembic, tests
- ✅ Frontend skeleton: Vite/React/TS/Tailwind, lint, tests
- ✅ Docker: Dockerfiles, compose (prod + dev), Caddy
- ✅ CI: GitHub Actions

## Phase 2: Design system
- ✅ Tokens, typography, color, both themes with no flash
- ✅ i18n EN/AR + RTL
- ✅ Layout shell: header, mobile nav, footer, skip link
- ✅ Primitives: Button, Card, Badge, Section, Eyebrow, Picture, Reveal (CodeBlock with the first page that needs it)
- ✅ Motion system (reduced-motion aware), grid background, brand mark

## Phase 3: Core portfolio
- ✅ Content model (`content/*.json`) + content APIs (profile, projects, skills, experience, education)
- ✅ Home · About · Experience · Stack · Projects (search/filter) · Project detail
- ✅ Contact (3 forms) + submissions API (rate-limited, anti-spam) + privacy page
- ✅ CV download (hero, about, contact)
- ✅ SEO: per-page meta + canonical, robots.txt, sitemap.xml (when a domain is set), OG image, JSON-LD, 404 noindex

## Phase 4: Engineering showcase
- ⬜ Engineering workflow page
- ⬜ Architecture explorer (interactive)
- ⬜ Human-AI workflow + prompt explorer (real prompts)
- ⬜ AI Lab · Playground (live API) · Insights (blog)

## Phase 5: NOVA
- ⬜ Knowledge base + BM25 retriever
- ⬜ Provider abstraction (Anthropic, OpenAI, offline)
- ⬜ Guardrails, rate limiting, tool registry
- ⬜ Widget UI (orb, states, minimized/expanded, a11y)
- ⬜ MCP server (read-only tools/resources) demo

## Phase 6: Backend advanced
- ⬜ GitHub sync + cache · analytics · admin auth + API + dashboard (incl. submissions inbox, notifications, retention purge)

## Phase 7: Quality
- ⬜ Playwright E2E, responsive sweep, a11y, Lighthouse, security review

## Phase 8: Deployment
- ⏸ Hosting choice + domain: **needs owner approval (cost)**

## Phase 9: Final review

## Creative additions (R = recommendation, prioritized)
| Idea | Value | Priority |
|---|---|---|
| Architecture explorer of *this* platform | Proves system thinking with a real system | High |
| Prompt explorer built from `docs/prompts/` | Shows prompt engineering with authentic artifacts | High |
| Live API playground | Lets engineers poke the real backend | Medium |
| Contribution explorer per project ("me vs team") | Honest attribution as a feature | Medium |
| Knowledge graph (skills ↔ projects) | Visual discovery | Low |
| NOVA guided tour | Onboarding | Low |
