# Architecture Decision Records

Format: context → decision → consequences. **Origin** distinguishes owner instructions from
engineering recommendations made by the AI collaborator (P002 §8).

| ID | Decision | Origin | Status |
|---|---|---|---|
| ADR-001 | Monorepo: `frontend/`, `backend/`, `content/`, `infra/`, `docs/` | AI recommendation | Accepted |
| ADR-002 | Modular monolith first, no microservices | Owner (P001 §11) + AI | Accepted |
| ADR-003 | Vite SPA instead of Next.js | AI recommendation | Accepted |
| ADR-004 | Tailwind CSS v4 + CSS variables for theming | AI recommendation | Accepted |
| ADR-005 | Tests on SQLite (aiosqlite), production on PostgreSQL | AI recommendation | Accepted |
| ADR-006 | `content/*.json` as the canonical content source; API-first rendering with static fallback | AI recommendation | Accepted |
| ADR-007 | NOVA retrieval: in-process BM25 over curated markdown; vectors later | AI recommendation | Accepted |
| ADR-008 | NOVA tools return *proposed actions*; the client runs allowlisted actions only after a user click | AI recommendation (security) | Accepted |
| ADR-009 | Lightweight typed i18n dictionaries instead of i18next | AI recommendation | Accepted |
| ADR-010 | Caddy as the reverse proxy (automatic HTTPS) | AI recommendation | Proposed, pending hosting choice |
| ADR-011 | References kept outside the repo; only optimized, approved derivatives are public | Owner (P002 §1) + AI | Accepted |
| ADR-012 | CI (GitHub Actions) builds the Docker images, because Docker is not installed locally | AI recommendation | Accepted |

---

### ADR-001 Monorepo
**Context:** one owner, tightly coupled frontend/backend/content, and an existing empty repo.
**Decision:** single repo with top-level `frontend`, `backend`, `content`, `infra`, `docs`.
**Consequences:** atomic commits across layers and one CI. Path-filtered CI jobs keep it fast.

### ADR-002 Modular monolith
**Context:** P001 asks for awareness of service boundaries but forbids splitting "for appearance".
**Decision:** one FastAPI app with strict module boundaries (router → service → repository).
Candidate extraction points are documented in `ARCHITECTURE.md §2`.
**Consequences:** cheap hosting and simple ops. An MCP server, if built, reuses the service layer
through a separate entrypoint rather than a separate codebase.

### ADR-003 Vite SPA instead of Next.js
**Context:** the backend is Python, so SSR in Node would add a second server runtime. SEO matters but
the content set is small.
**Decision:** Vite + React SPA served as static files. SEO via per-route metadata, sitemap, JSON-LD,
and an optional build-time prerender of public routes (Playwright script) if measurements show a need.
**Consequences:** simple static hosting and a fast CDN path. Crawlers that do not execute JS see less,
which the planned prerender step mitigates.

### ADR-004 Tailwind v4 + CSS variables
**Decision:** design tokens as CSS custom properties (`--color-*`) switched by `[data-theme]`, exposed to
Tailwind via `@theme`. Logical properties (`ms-`, `me-`, `ps-`, `pe-`) are used everywhere for RTL.
**Consequences:** themes and RTL need no component rewrites.

### ADR-005 SQLite for tests, PostgreSQL in production
**Context:** no local Postgres or Docker on the dev machine. Tests must run anywhere quickly.
**Decision:** models use portable types (`JSON().with_variant(JSONB, "postgresql")`). Tests use
`sqlite+aiosqlite`. Migrations are written for PostgreSQL and checked in CI against a Postgres
service container.
**Consequences:** fast tests. PG-specific features (full-text, pgvector) need guarded code paths.

### ADR-006 Content as code
**Decision:** bilingual JSON in `content/`, validated by Pydantic (backend) and Zod (frontend). The DB
is seeded idempotently from it. The frontend bundles it as fallback data. NOVA's knowledge base is
generated from it plus curated markdown.
**Consequences:** one place to correct facts. The accuracy review happens in Git diffs.

### ADR-007 BM25 retrieval
**Context:** the corpus is small (tens of documents) and per-query embedding calls add cost, latency and a
provider dependency.
**Decision:** a pure-Python BM25 index over heading-aware markdown chunks, built at startup. Sources are
returned with every answer. The retriever interface allows adding a pgvector implementation later.
**Consequences:** deterministic, testable, free. It is weaker on paraphrase, so the index includes
curated synonyms and the LLM does the reasoning.

### ADR-008 Proposed actions, not autonomous execution
**Decision:** NOVA tools are pure functions that return a validated `Action` (`navigate`, `open_url`
from an allowlist, `download_cv`, `open_form` with a prefilled draft). Nothing is sent or submitted by the
model. Submissions happen only via the normal form, after explicit user confirmation.
**Consequences:** prompt injection cannot trigger side effects. NOVA never claims an action is
complete unless the backend confirmed it.

### ADR-009 Typed i18n dictionaries
**Decision:** `en.ts` is the typed source. `ar.ts` must satisfy the same type, so missing keys fail
the typecheck. Content JSON carries `{en, ar}` fields.
**Consequences:** zero runtime dependency and compile-time completeness.

### ADR-010 Caddy
**Decision:** Caddy terminates TLS (automatic Let's Encrypt), applies security headers and routes
`/api` to the backend. Hosting provider is chosen in Phase 8 with the owner (cost approval).

### ADR-011 References outside the repo
See `REFERENCE_INVENTORY.md`.

### ADR-012 CI builds containers
**Decision:** GitHub Actions runs backend tests, frontend lint/type/test/build, Postgres migration
checks and `docker build` for both images.
