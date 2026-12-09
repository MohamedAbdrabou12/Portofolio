# CLAUDE.md — Mohamed Abdrabou.ai (formerly MOHAMED.AI) operating instructions

This file is the permanent operating manual for AI collaborators (Claude Code and others)
working in this repository. Read it at the start of every session, together with
`docs/PROGRESS.md`. Do not rely on conversation history as the only source of project knowledge.

## 1. What we are building and why

**Mohamed Abdrabou.ai** is the personal engineering ecosystem of **Mohamed Abdrabou**, a Full Stack Developer,
AI-assisted software engineer and IT specialist based in Dubai, UAE.

It is not a template portfolio. It is a production-quality product:

- A bilingual (EN primary, AR optional with real RTL) React + TypeScript web experience.
- A FastAPI backend with real data, real forms and real APIs.
- **MIRA**, a retrieval-grounded AI assistant with safe, allowlisted tools.
- Full documentation of the **human-directed, AI-assisted** development process. Mohamed is the
  Product Owner and AI Workflow Director, and Claude is an implementation collaborator under his
  direction (see `docs/prompts/`).

Its goal is to make a recruiter, engineering manager or client conclude:
*"This developer understands how to design, build, integrate, review and deliver real software systems."*

The original specifications are preserved verbatim in
`docs/prompts/original-P001-master-instructions.md` and
`docs/prompts/original-P002-additional-directives.md`. They are the requirements baseline.

## 2. Session start checklist

1. Read this file.
2. Read `docs/PROGRESS.md` (the last verified checkpoint and the exact next steps).
3. Read the docs relevant to the task (`docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, and so on).
4. Run `git status`, `git log --oneline -15` and `git branch -a`.
5. Resume from the last verified checkpoint. Do not redo completed work.

## 3. Repository structure

```
Portofolio/
├─ CLAUDE.md                # this file
├─ README.md                # public showcase README
├─ content/                 # single source of truth for portfolio content (JSON, EN+AR)
├─ backend/                 # FastAPI modular monolith (Python 3.12)
│  ├─ app/
│  │  ├─ core/              # config, logging, security, errors, rate limiting
│  │  ├─ db/                # engine, session, base, seed
│  │  └─ modules/<name>/    # models.py, schemas.py, repository.py, service.py, router.py
│  ├─ knowledge/            # MIRA knowledge documents (markdown, public facts only)
│  ├─ alembic/              # migrations
│  └─ tests/
├─ frontend/                # Vite + React 19 + TypeScript + Tailwind v4
│  ├─ public/               # approved, optimized public assets only
│  └─ src/
│     ├─ app/               # providers, router, layout
│     ├─ components/        # design-system primitives
│     ├─ features/<name>/   # feature-based modules (mira, projects, contact, …)
│     ├─ i18n/              # typed EN/AR dictionaries
│     ├─ lib/               # api client, utilities
│     └─ pages/
├─ infra/                   # reverse proxy config, deployment scripts
├─ docker-compose.yml       # production-oriented stack
├─ docker-compose.dev.yml   # local dev services (postgres, redis)
└─ docs/                    # all project documentation (see docs/PROJECT_OVERVIEW.md)
```

Original reference materials live **outside** the repo in `../Referances/` (sic). They are
project inputs and are **never committed**. Approved, optimized derivatives live in
`frontend/public/assets/`. See `docs/REFERENCE_INVENTORY.md`.

## 4. Owner information rules (strict)

- Source of truth: `docs/USER_PROFILE.md`, which is verified against the CV, info.txt and certificates.
- Public contact info: email `mohamedabdrabou840@gmail.com`, UAE phone/WhatsApp `+971551612360`,
  LinkedIn, GitHub, Dubai UAE.
- **Never publish:** the Egyptian phone number, nationality, age, marital status, visa or residence
  details, or any other private data.
- **Never invent** employers, titles, clients, certificates, awards, metrics, user counts,
  testimonials or achievements. No fake skill percentages.
- Distinguish **proven experience**, **training**, **independent exploration** and **this-project
  demonstrations** (for example, MCP is a demonstration here, not production experience).
- Team projects: credit only Mohamed's verified contributions. Book Nook lives at
  `github.com/Naira98/Book-Nook` (not his account). The Book Nook AI recommendation feature is
  **not** his work. `NklTsl` is another person (team lead), not Mohamed.
- Mohamed's role in *this* project is Product Owner / AI Workflow Director / reviewer. Do not claim
  he hand-wrote every line, and do not claim AI built it without his direction.
- Conflicts between sources are recorded in `docs/REFERENCE_INVENTORY.md#conflicts`.

## 5. Engineering standards

- **Backend:** FastAPI, Pydantic v2, SQLAlchemy 2.x async, Alembic. Layers: router → service →
  repository. Centralized exception handling, a consistent error envelope, `/api/v1` versioning,
  pagination on lists. Typed code; `ruff` lint and format clean; `mypy` on `app/`.
- **Frontend:** strict TypeScript, feature-based folders, TanStack Query for server state,
  React Hook Form + Zod for forms, accessible components (keyboard, focus, ARIA, reduced motion).
  `eslint`, `tsc --noEmit` and `vitest` must pass.
- **Content:** edit `content/*.json` (EN + AR). Backend seeds the DB from it; the frontend
  bundles it as a static fallback so pages render even if the API is down.
- **No fake functionality:** no mock API responses presented as real, no dead buttons, and no
  forms that pretend to submit.
- **Security first:** CORS allowlist, rate limits, request size limits, secure headers, no secrets
  in code, admin endpoints authenticated, and visitor input to MIRA treated as untrusted.
- Avoid overengineering. Add a dependency only when it earns its place.

## 6. Design principles

Brand: **Mohamed Abdrabou.ai** ("Atelier", ADR-020): charcoal / warm paper, one muted-blue accent and a
restrained violet, Inter with a single Instrument Serif italic accent, a compact type scale, a small
real portrait, and MIRA as an original SVG character whose moods are cosmetic only. CSS-only motion
(IntersectionObserver reveals, scroll timelines behind `@supports`) that is fully off under
`prefers-reduced-motion`. Full dark and light themes (no flash of the wrong theme), and EN/AR with
logical CSS properties for RTL. Anything `position: fixed` that must cover the page (drawers, dialogs)
is portalled to `<body>`: the header's `backdrop-filter` would otherwise clip it.
See `docs/DESIGN_SYSTEM.md`.

## 7. Git workflow

- Remote: `origin` → `https://github.com/MohamedAbdrabou12/Portofolio.git`, default branch `main`.
- One feature per branch: `feat/<area>-<name>`, `fix/…`, `docs/…`.
- Per feature: implement → test → lint/typecheck → review → update docs → commit → push → open a PR
  → wait for CI (backend, frontend, docker-stack) → **squash-merge it yourself** with
  `gh pr merge --squash --delete-branch` (the owner authorized autonomous merges in P003 §2, ADR-013)
  → verify `main` on origin (`git ls-remote`) → update `docs/PROGRESS.md`.
- Never merge failing, incomplete or unreviewed work, and never bypass checks or protection.
- Conventional commits: `feat(frontend): …`, `feat(backend): …`, `feat(ai): …`, `fix(ui): …`, `docs: …`.
- **Never** force-push, rewrite history or discard uncommitted work. Delete only branches that
  are fully merged into `main`. Never commit `.env`, keys, tokens or `../Referances/` originals.
- Never claim a push or deployment succeeded without verifying it.

## 8. Testing requirements

- Backend: `cd backend && .venv/Scripts/python -m pytest` (hermetic SQLite; never reads `backend/.env`).
- Local database: the owner's PostgreSQL 17 (`E:\PostgreSql`, service `postgresql-x64-17`, database
  `Portofoilo`) via `DATABASE_*` in the git-ignored `backend/.env` (connected and migrated 2026-12-09).
  To rotate the password use `backend/scripts/set-db-password.ps1`. Never print, log or commit it. Never drop or reset
  that database. See ADR-014.
- Frontend: `cd frontend && npm run lint && npm run typecheck && npm test && npm run build`.
- E2E: Playwright (`frontend/e2e`, `npm run e2e`) against running dev servers or `E2E_BASE_URL`.
- Visitor audit: `npm run audit` (axe, overflow, console errors, untranslated Arabic) across every public
  route, both locales, both themes, desktop and mobile. Expect `0 problem(s) found`.
- Report only results that were actually executed. Record them in `docs/PROGRESS.md`.

## 9. Deployment requirements

Docker Compose stack: `proxy` (Caddy, automatic HTTPS) → `frontend` (static nginx) and `backend`
(uvicorn), `postgres`, `redis`. Health checks and persistent volumes are required. No purchases
(domain or hosting) without Mohamed's approval. **Live (free, no card):** https://mohamed-ai.pages.dev:
Cloudflare Pages + `/api` proxy → Vercel (API) → Neon + Resend (ADR-019). Redeploy with
`pwsh -File infra/deploy-free.ps1` after merging; production secrets live only in the dashboards. Docker is **not installed** on the current dev machine,
so container builds are verified in CI. See `docs/DEPLOYMENT.md`.

## 10. Prompt engineering record

Every instruction Mohamed gives that shapes the project is logged in `docs/prompts/` with an ID,
date, phase, purpose and outcome. Originals are kept verbatim and never rewritten. Improved
versions are stored separately and marked as AI suggestions.

## 11. Current phase

See `docs/PROGRESS.md` (authoritative) and `docs/FEATURE_ROADMAP.md`.
