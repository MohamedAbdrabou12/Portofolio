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

## P003 additions (owner directives, 2026-12-09)
- 🟨 Environment: GitHub automation (PR + squash, ADR-013), local PostgreSQL 17 wiring (ADR-014). DB auth is pending the owner's password
- ✅ Contact: email notification outbox + providers (ADR-015); admin auth + API + `/admin` dashboard (ADR-016). Real delivery awaits the owner's email credentials
- ✅ Profile: "AI-Assisted Software Engineering & Development Workflow" section on `/about#ai-engineering`: 12 capabilities, each tagged with its evidence tier (client work, shown here, formal training, being built, learning) and linked evidence; plain statement that there is no AI-specific job
- ✅ LUMORA case study, shown as **In progress** (repo-verified facts; gaps stated)
- ✅ Project gallery upgrade: real live-demo screenshots (`npm run shots`) or generated artwork, status badges, GitHub / demo / private indicators
- ✅ Docs: NOVA renamed to **MIRA** (ADR-017). Code rename happens with Phase 5

## Phase 4: Engineering showcase
- ✅ Engineering page (`/engineering`): quality gates and how work ships
- ✅ Architecture explorer: 12 components in 5 layers (10 live, 2 marked planned), 3 playable request flows, links to the code
- ✅ Human-AI workflow (`/ai-workflow`): roles, 10-step loop with artifacts, verbatim prompt explorer (search + outline), course corrections
- ⬜ AI Lab · Playground (live API) · Insights (blog)

## Phase 5: MIRA
- ✅ Knowledge base (content JSON + curated markdown) + BM25 retriever with Arabic normalization
- ✅ Provider abstraction: offline (live) and Anthropic via the official SDK (implemented and tested with a mock; live verification needs an API key). OpenAI not implemented
- ✅ Guardrails (private-data refusal before any model call, injection logging), rate limits, daily LLM budget, strict allowlisted tools
- ✅ Widget: lazy-loaded accessible dialog (focus trap, Escape, live log), suggestions, sources, action chips, contact draft pre-fill, EN/AR
- ⬜ LLM mode verified live (owner: Anthropic API key)
- ⬜ MCP server (read-only tools/resources) demo

## Phase 6: Backend advanced
- ⬜ GitHub sync + cache · analytics · retention purge (admin auth, API, dashboard, inbox and notifications are done; see P003 additions)

## Phase 7: Quality
- ✅ Playwright E2E journeys, responsive + a11y audit (`npm run audit`), security probe, performance pass (P006)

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
| MIRA guided tour | Onboarding | Low |
