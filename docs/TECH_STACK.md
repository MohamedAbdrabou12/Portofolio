# Tech Stack (this platform)

Versions are pinned in `frontend/package.json` and `backend/pyproject.toml`. This table records
*why* each piece is here.

| Layer | Choice | Why | Alternatives considered |
|---|---|---|---|
| Frontend runtime | React 19 + TypeScript (strict) | Owner's primary stack. Native metadata hoisting | — |
| Build | Vite | Fast, simple static output | Next.js (needs a Node server; see ADR-003) |
| Styling | Tailwind CSS v4 + CSS variables | Tokens, theming, RTL logical utilities | CSS Modules |
| Routing | React Router | Standard, lazy routes | TanStack Router |
| Server state | TanStack Query | Caching, retries, fallback data | SWR |
| Forms | React Hook Form + Zod | Owner experience. Schema shared with types | Formik |
| Motion | Motion (Framer Motion) | Declarative, respects reduced motion | GSAP |
| Icons | lucide-react | Consistent stroke icons, tree-shakable | — |
| Frontend tests | Vitest + Testing Library; Playwright E2E | Vite-native | Jest, Cypress |
| Backend | FastAPI + Pydantic v2 | Owner's primary stack. OpenAPI for free | Django |
| ORM / migrations | SQLAlchemy 2.x async + Alembic | Owner experience. Typed | — |
| DB | PostgreSQL 16 (prod), SQLite (tests) | See ADR-005 | — |
| Cache / limits | Redis 7 | Rate limits and GitHub cache across workers | In-memory only |
| LLM | Provider protocol: offline (default) / Anthropic Claude via the official `anthropic` SDK | No lock-in. Works without keys | — |
| Retrieval | BM25 (pure Python) | See ADR-007 | pgvector |
| Backend quality | pytest, httpx, ruff, mypy | — | — |
| Proxy | Caddy 2 | Automatic HTTPS | nginx + certbot |
| Containers | Docker, Docker Compose | Owner requirement | — |
| CI | GitHub Actions | Repo is on GitHub | — |
