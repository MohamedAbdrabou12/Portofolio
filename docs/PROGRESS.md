# Progress

> The authoritative checkpoint. Update it at the end of every feature and every session.
> Last updated: 2026-12-09.

## Current phase
**Phase 3 complete. P003 priorities are now being executed** (P003 §9 order): environment →
Phase 4 showcase → contact notifications + admin → portfolio expansion (AI profile, LUMORA) → MIRA →
final engineering and deployment.

## Environment report (verified 2026-12-09)
| Capability | Status | Evidence |
|---|---|---|
| Terminal | ✅ Git Bash + PowerShell 7 | commands executed this session |
| GitHub | ✅ `gh` CLI authenticated as MohamedAbdrabou12 (keyring), `repo` + `workflow` scopes | `gh auth status`. Repo is public, `main` is unprotected, squash merge is enabled |
| GitHub MCP | ⬜ not configured | no `mcpServers` in `~/.claude.json` and no `.mcp.json`. `gh` covers PRs, checks and merges |
| Chrome / browser MCP | ⬜ not available in this session | no browser MCP server or tool is exposed. Browser verification uses local Playwright Chromium (headless). To let Claude drive your real Chrome, enable the "Claude in Chrome" integration for Claude Code; it needs your approval in Chrome |
| Other MCP | `claude-artifacts` (publishing pages), VS Code diagnostics | tool list |
| PostgreSQL 17 | ✅ service `postgresql-x64-17` running (17.4, `E:\PostgreSql`), port 5432 accepting connections | `Get-Service`, `Test-NetConnection`, `psql --version` |
| DB authentication | ⏸ **needs the owner** | `pg_hba.conf` requires scram-sha-256 and no password is configured on this machine (`password authentication failed`). Run `pwsh -File backend/scripts/set-db-password.ps1` once (hidden input, writes the git-ignored `backend/.env`) |
| Database `Portofoilo` | ⏸ unverified (blocked by auth) | then run `cd backend; .venv\Scripts\python -m app.db.provision`. It creates the database with the requested UTF8 / en-US / libc settings if missing, reports any locale mismatch, and never drops anything |
| Backend → PostgreSQL | ⏸ wired, not yet connected | `DATABASE_HOST/PORT/NAME/USER/PASSWORD` settings build an escaped asyncpg URL (tests cover this) |
| Docker | ⬜ not installed | `docker` is not on PATH. Container builds are verified in CI (docker-stack job). Installing Docker Desktop (WSL2) is a system change for the owner to decide |

## Completed
"Pushed" means verified with `git ls-remote`. CI = GitHub Actions run (backend, frontend, docker-stack).

| Feature | Branch | Commit | Merged to main | CI |
|---|---|---|---|---|
| Phase 0 docs, ADRs, prompt record, README | main | 091b909 | (initial) | n/a (docs) |
| Foundation: FastAPI, React/Vite, Docker, CI | feat/foundation | cd71425, 9df7d7c | 9ebbb23 ✅ | ✅ 48161919798 (the first run failed on ruff import order; fixed in 9df7d7c) |
| "Signal" design system, layout shell, hero, themes, EN/AR + RTL | feat/design-system | 8a182b5 | 016f5b4 ✅ | ✅ 48163452192 |
| Content model + portfolio/projects API (search, facets) | feat/content-api | 3a1ad5f | f16d2a1 ✅ | ✅ 48164647373 |
| Portfolio pages: home, projects explorer, case studies, about, experience, stack | feat/portfolio-pages | c597a27 | 522414e ✅ | ✅ 48166413528 |
| Submissions API (rate-limited) + contact/collaboration/feedback forms + privacy page | feat/contact | c7838a9, aa7a7d5 | 0fe3d34 ✅ | ✅ 48168320292 (docker-stack passed on re-run; see Known issues) |

| Progress checkpoint docs | docs/progress-contact | 2c11c50 | ef258d9 ✅ | n/a (docs) |
| SEO: robots/sitemap plugin, OG image, JSON-LD, 404 noindex, image cache fix | feat/seo | f3c39e2 | 8d87646 ✅ | ✅ 48171235587 |

| P003 record, DB wiring, NOVA → MIRA | PR #1 (docs/p003-directives) | squash | 36cfd6e ✅ | ✅ backend, frontend, docker-stack |
| Phase 4: `/engineering` architecture explorer + `/ai-workflow` prompt explorer | PR #2 (feat/engineering-showcase) | squash | e724541 ✅ | ✅ backend, frontend, docker-stack |
| Contact & administration: notification outbox + protected `/admin` dashboard | PR #3 (feat/admin-notifications) | squash | ddd0e04 ✅ | ✅ backend, frontend, docker-stack (incl. PostgreSQL container) |
| LUMORA case study + project gallery (covers, status, link icons) | PR #4 (feat/portfolio-expansion) | squash | see `git log` | see PR checks |

From P003 onward, features merge through squash-merged PRs (ADR-013). Merged branches have been
deleted from origin after an ancestry check (only `main` remains).

### Latest verified test results (run locally, 2026-12-09)
- feat/admin-notifications: backend `pytest` **63 passed** (admin auth, CSRF, revocation, inbox
  workflow, notification delivery/backoff/permanent failure/stuck recovery, template escaping, Resend
  transport, settings validation, and the admin CLI in a fresh interpreter). `ruff` and `mypy` are clean.
  Frontend: `eslint`, `tsc` and `vitest` are clean. The migration round-trips and `alembic check` passes (SQLite).
- Live end-to-end (Playwright against the dev servers, SQLite): public submission `201` → unauthenticated
  admin API `401` → wrong password shows the generic error → login sets `mai_admin` as
  `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/admin` → `/admin` is `noindex` → search, detail,
  internal note, status change and archive all work (archived items leave the default inbox) → 390 px
  has no horizontal overflow → sign-out revokes the session (`401` afterwards) → no console errors.
- **Email delivery is not verified.** No provider credentials exist yet, so notifications are queued
  as `pending` (shown in the dashboard banner). Delivery is covered by tests with fake and mocked
  providers only.

Earlier:
- feat/seo: `vitest` **25 passed** (adds SEO tests, including a guard that JSON-LD never contains
  private fields and that `<` is escaped). Lint, typecheck and build are clean. The build was checked
  with and without `VITE_SITE_URL`. A real browser check (Playwright) found one canonical per page,
  JSON-LD `WebSite`+`Person` on `/`, `Person` on `/about`, `noindex` without a canonical on unknown
  routes, and no console errors.

Earlier, on feat/contact:
- Backend: `pytest`: **45 passed**. `ruff check` and `ruff format --check` are clean. `mypy` (strict, `app/`) is clean.
- Frontend: `vitest`: **21 passed**. `eslint`, `tsc --noEmit` and `vite build` are clean. The contact route
  chunk is about 42 KB gzipped and loaded lazily.
- Manual end-to-end: a submission through the Vite proxy to the local backend (SQLite) returned
  `201` with a stored id. Invalid input returned `422`.
- Visual QA (Playwright, 1440 px and 390 px; dark, light and Arabic RTL) for `/contact`,
  `/contact?type=collaboration` and `/privacy`: no horizontal overflow and no console errors.

## Known issues
- CI `docker-stack` can fail intermittently with "address already in use" when the proxy binds its
  ports on the GitHub runner. A re-run passes and the compose file is unchanged. If it recurs, consider
  mapping the proxy to high ports in CI only.
- Email notifications are built but **not yet delivering**: the owner must set `EMAIL_PROVIDER` and
  credentials (see `DEPLOYMENT.md#email-notifications`), then confirm one real delivery in `/admin`.
- Admin sign-in is not yet verified against PostgreSQL (only SQLite), pending the DB password.
- Many long content fields are English-only and fall back from Arabic. Full AR translation is pending.

## Open questions for the owner
1. **C1:** ITI dates. CV says Mar–Sep 2025, the certificate says Mar 2 – Jul 25, 2025. The site currently uses the certificate dates.
2. **C2:** Route Academy. CV says 2023, the certificate says Oct 2023 – Jan 2024. The site currently uses the certificate dates.
3. Publish the **Route certificate** image on the site? (Assumed yes, by analogy with ITI.)
4. ~~Feature LUMORA?~~ **Decided (P003 §6):** yes, presented as "In progress".
5. Hosting and domain (Phase 8) need your approval for any cost.
6. LLM provider key for MIRA. Without one, MIRA runs in offline knowledge mode.
7. ~~Submission notifications?~~ **Decided (P003 §4):** both email and the admin dashboard. Email
   credentials are still needed (e.g. a Gmail app password for SMTP, or a Resend API key). Until
   then the notification is stored as pending and no delivery is claimed.
8. LUMORA: is it your own venture or a client's? It is shown as "Personal project" until you confirm. Can screenshots of its local build (without client photos) be published?
9. PostgreSQL password: run `backend/scripts/set-db-password.ps1` (see the Environment report).

## Environment notes
- On this Windows machine, run Vitest from a shell whose cwd uses the canonical drive-letter case
  (`cd "/d/Personal Portofolio Ecosystem/Portofolio/frontend"`). A `d:` vs `D:` mismatch loads two
  Vitest instances and every suite fails with "failed to find the current suite".

## Blockers
- Docker is not installed locally, so container builds are verified in GitHub Actions CI instead.
- The local PostgreSQL password is required for the real-database verification (owner action above).

## Next steps
1. Owner: email credentials, then a real delivery test; create the admin with the CLI.
2. Portfolio: AI-assisted engineering profile section (LUMORA and the project gallery are done).
3. MIRA (Phase 5), then quality, security and deployment.
4. Re-add analytics and MIRA sections to the privacy policy when those features ship.
