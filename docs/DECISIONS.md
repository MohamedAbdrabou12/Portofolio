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
| ADR-007 | MIRA retrieval: in-process BM25 over curated markdown; vectors later | AI recommendation | Accepted |
| ADR-008 | MIRA tools return *proposed actions*; the client runs allowlisted actions only after a user click | AI recommendation (security) | Accepted |
| ADR-009 | Lightweight typed i18n dictionaries instead of i18next | AI recommendation | Accepted |
| ADR-010 | Caddy as the reverse proxy (automatic HTTPS) | AI recommendation | Proposed, pending hosting choice |
| ADR-011 | References kept outside the repo; only optimized, approved derivatives are public | Owner (P002 §1) + AI | Accepted |
| ADR-012 | CI (GitHub Actions) builds the Docker images, because Docker is not installed locally | AI recommendation | Accepted |
| ADR-013 | Pull requests with squash merge, merged autonomously once checks pass | Owner (P003 §2) + AI | Accepted (supersedes local `--no-ff` merges) |
| ADR-014 | Database topology: the owner's native PostgreSQL 17 (`Portofoilo`) for local development; the Compose `postgres` container for production; SQLite for hermetic tests | Owner (P003 §3) + AI | Accepted |
| ADR-015 | Email notifications through a transactional outbox with a pluggable provider (SMTP / Resend) | Owner (P003 §4) + AI | Accepted |
| ADR-016 | Admin auth: database-backed admins, bcrypt hashes, a CLI for provisioning, an httpOnly session cookie and a CSRF token | Owner (P003 §4) + AI (security) | Accepted |
| ADR-017 | Assistant renamed from NOVA to **MIRA** (Mohamed's Intelligent Responsive Assistant) | Owner (P003 §7) | Accepted (supersedes the name in ADR-007/008) |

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
is seeded idempotently from it. The frontend bundles it as fallback data. MIRA's knowledge base is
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
**Decision:** MIRA tools are pure functions that return a validated `Action` (`navigate`, `open_url`
from an allowlist, `download_cv`, `open_form` with a prefilled draft). Nothing is sent or submitted by the
model. Submissions happen only via the normal form, after explicit user confirmation.
**Consequences:** prompt injection cannot trigger side effects. MIRA never claims an action is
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

### ADR-013 Pull requests + squash merge
**Context:** P003 authorizes Claude to merge its own completed work without asking each time.
**Decision:** every feature lands through a GitHub PR that is squash-merged with `gh pr merge --squash
--delete-branch`, and only after CI (backend, frontend, docker-stack) passes and the diff has been
reviewed. No force-push, and no bypassing of checks or protection. Merged branches are deleted.
**Consequences:** one commit per feature on `main`, which keeps the history readable. The PR body
records tests and review notes.

### ADR-014 Database topology
**Decision:** three separate databases, never competing:
1. **Local development:** the owner's native PostgreSQL 17 service (`localhost:5432`, database
   `Portofoilo`), configured with `DATABASE_HOST/PORT/NAME/USER/PASSWORD` in the git-ignored
   `backend/.env`. The password is entered with `backend/scripts/set-db-password.ps1` (hidden input).
   `python -m app.db.provision` creates the database with the requested settings if it is missing,
   reports any locale mismatch, and never drops or alters anything.
2. **Production / full stack:** the `postgres` service in `docker-compose.yml` (its own volume). Inside
   a container `localhost` is the container itself, so the backend uses host `postgres` there.
3. **Automated tests:** a throwaway SQLite file per run (ADR-005), plus the CI Postgres migration
   round-trip. Tests never read `backend/.env`.

### ADR-015 Email notifications (outbox)
**Decision:** saving a submission also inserts a `notification` row (status `pending`) in the
**same transaction**, so a submission is never lost when email fails. A background dispatcher sends
pending notifications through an `EmailProvider` (`smtp`, e.g. Gmail with an app password, or
`resend` over HTTPS; `disabled` when no credentials are set). It retries with exponential backoff
and records attempts, the last error and `sent_at`. A unique constraint on `(submission_id, channel)`
prevents duplicates. No Celery: the volume is tiny and an in-process worker is enough.
**Consequences:** real delivery is claimed only after a verified send. The admin can retry failures.

### ADR-016 Admin authentication
**Decision:** `admin_users` table with bcrypt hashes (cost 12; passwords of 12 characters to 72 bytes).
Admins are created on the server with `python -m app.modules.admin.cli create-admin` (interactive,
hidden password), so there are no hardcoded, default or env-supplied credentials. Login issues a
signed HS256 session token (PyJWT, 8 h) in an `HttpOnly; Secure; SameSite=Strict` cookie scoped to
`/api/v1/admin`. Mutating requests must echo a CSRF token (an HMAC of the session id) in
`X-CSRF-Token`. Login is rate-limited (5 per 15 min per client) and returns the same error for an
unknown email or a wrong password, with a dummy hash to keep timing uniform. A per-admin
`token_version` revokes every session on logout or password change. Admin responses are `no-store`.
**Consequences:** no tokens in localStorage, and admin data never reaches the public bundle.
bcrypt was chosen over the originally planned Argon2 because it is already a mature, single
dependency with no native build issues on Windows dev machines; both meet the requirement.

### ADR-017 MIRA
**Decision:** the assistant planned as NOVA is now **MIRA: Mohamed's Intelligent Responsive
Assistant**. All capabilities and safety rules from ADR-007/008 carry over unchanged.


### ADR-018 Free hosting
> **Partly superseded by ADR-019:** the API runs on Vercel, not Render. The proxy, Neon, Resend and
> keep-alive parts still apply.

**Context:** P007 asks for a deployment that costs nothing. The Compose stack (ADR-010) needs a VPS,
which is paid.
**Decision:** split the stack over free tiers, keeping the Compose stack as the self-hosted option:
- **Frontend:** Cloudflare Pages (static build, `_headers` for CSP/HSTS). A Pages Function
  (`frontend/functions/api/[[path]].js`) proxies `/api/*` to the backend, so the browser stays
  same-origin: the admin cookie remains first-party `SameSite=Strict` and the CSP keeps
  `connect-src 'self'`.
- **Backend:** Render free web service from `render.yaml` (Docker, one worker, in-memory rate limits,
  no Redis). `PROXY_SECRET` makes it refuse every request that did not come through the proxy, and
  only then trusts the proxy's `X-Client-IP` (rate limits and IP hashing stay correct).
- **Database:** Neon free Postgres (direct endpoint). `postgresql://…?sslmode=require` URLs are
  normalised to asyncpg.
- **Email:** Resend's HTTPS API, because Render's free plan blocks outbound SMTP.
- **Cold starts:** Render sleeps after 15 idle minutes. A GitHub Actions cron pings the database-free
  `/api/live` every 10 minutes, so the API stays warm while Neon still scales to zero. The retry sweep
  runs hourly for the same reason; new submissions are still sent immediately.
**Consequences:** no money and no card for the default `*.pages.dev` and `*.onrender.com` names.
Limits: Neon's 0.5 GB storage and monthly compute hours, Render's 512 MB RAM and 750 instance-hours
(one service fits), and Resend's 100 emails/day. Until a domain is verified in Resend, mail can only
go to the Resend account's own address (the owner's inbox, which is the only recipient). GitHub pauses
scheduled workflows after 60 days without repository activity. Admin accounts are created from the
owner's machine (`backend/scripts/remote-admin.ps1`) because the free plan has no shell.

### ADR-019 API on Vercel instead of Render
**Context:** P009. Render requires a card to create any service (its API returned 402), and the owner
will not add one. Hugging Face Spaces blocks outbound port 5432 by default, so it cannot reach Neon.
**Decision:** run the FastAPI app as one Vercel Python Function (Hobby plan, region `fra1` next to Neon),
deployed from the CLI out of a generated bundle (`backend/scripts/build_vercel.py`, which adds `content/`
and `tool.vercel.entrypoint`). Code changes are limited to what serverless needs:
- `NOTIFICATION_INLINE`: email is delivered inside the submitting request (bounded, never fails it),
  because a frozen function cannot run the background dispatcher. Retries happen on the next submission
  or an admin retry.
- The content directory falls back to a bundled `backend/content`.
- Migrations and seeding run from the owner's machine through the Neon CLI, not at cold start.

The Cloudflare proxy (`PROXY_SECRET`, `X-Client-IP`), Neon, Resend and the keep-alive are unchanged.
**Consequences:** no card and no cost. Hobby is for personal, non-commercial use, which this portfolio
is; overages pause the account instead of billing it. Cold starts take about 6 s (warm about 1 s through
the proxy), so the keep-alive stays. Deploys are manual (`infra/deploy-free.ps1`) until long-lived
tokens are added as GitHub secrets. In-memory rate limits are per instance.
