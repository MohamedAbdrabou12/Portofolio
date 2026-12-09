# Progress

> The authoritative checkpoint. Update it at the end of every feature and every session.
> Last updated: 2026-12-10.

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
| DB authentication | ✅ connected (2026-12-09) | no saved credential existed (no pgpass, no PG env vars, no `backend/.env`; other local projects use their own roles, not borrowed). The owner's temporary local-only password worked and is stored only in the git-ignored `backend/.env`. The PostgreSQL password was **not** changed |
| Database `Portofoilo` | ✅ verified | already existed and was empty; `provision --check`: owner postgres, UTF8, en-US/en-US, libc, connection limit −1, `pg_default`. Nothing dropped or reset |
| Backend → PostgreSQL | ✅ migrated and serving | `alembic upgrade head` (3 revisions) and `alembic check` are clean on PG 17; content seeded; the dev API runs on it (`/api/health` database ok) |
| Admin account | ✅ `mohamedabdrabou840@gmail.com` | created with the CLI; a random password is in `%USERPROFILE%\.mohamed-ai\admin-credentials.txt` (owner-only ACL, outside the repo). Login, inbox, note, status, archive and logout were verified in a browser against PostgreSQL |
| Email (Gmail SMTP) | ⏸ **needs the owner's Gmail App Password** | everything else is built and tested (queue, retries, dashboard, real-socket SMTP test). Run `pwsh -File backend/scripts/set-email-credentials.ps1`, then `python -m app.modules.notifications.cli test-email`. Delivery is not claimed until that email arrives |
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
| LUMORA case study + project gallery (covers, status, link icons) | PR #4 (feat/portfolio-expansion) | squash | 6a82dfc ✅ | ✅ |
| P004 setup: PostgreSQL connected, admin account, Gmail tooling, LUMORA as client | PR #5 | squash | da71d15 ✅ | ✅ |
| AI-assisted engineering profile section | PR #6 (feat/ai-profile) | squash | 098446f ✅ | ✅ |
| MIRA assistant (Phase 5): knowledge, BM25, guardrails, tools, offline + Anthropic providers, widget | PR #7 (feat/mira) | squash | see `git log` | see PR checks |

From P003 onward, features merge through squash-merged PRs (ADR-013). Merged branches have been
deleted from origin after an ancestry check (only `main` remains).

### Latest verified test results (run locally, 2026-12-10)
- **P011 backup (before any redesign commit):**
  - Pre-redesign state `e6b9f8e`, preserved as branch `backup/pre-redesign-2026-12-10` and annotated tag
    `backup-pre-redesign-2026-12-10`, both pushed and verified with `git ls-remote`.
  - Archive `D:\Personal Portofolio Ecosystem\Backups\MOHAMED_AI_BACKUP_PRE_REDESIGN_2026-12-10.zip`:
    2,480,432 bytes, SHA-256 `91686da1…45fb44`, with a manifest and restore guide beside it. It holds
    the exact tree, a `git bundle --all`, secret-free extras, and the redesign WIP as a separate patch.
  - Secret scan of the archive and the history: 0 hits.
  - Restore drill in a temporary folder: the checksum is OK, `git fsck` is clean, and the tree is
    identical to `e6b9f8e` (284 files). See ADR-021.
- **P010 "Atelier" redesign** (feat/redesign-atelier, ADR-020, `DESIGN_SYSTEM.md`):
  - **Brand:** Mohamed Abdrabou.ai across the UI, meta, OG image, favicon, JSON-LD, admin, emails and
    MIRA.
  - **Mobile menu:** root-caused (the header's `backdrop-filter` became the containing block of the
    fixed drawer) and fixed with a `<body>` portal, inert background, scroll lock, focus trap, and
    Escape/backdrop/link close.
  - **Hero:** compact and asymmetric, with a 64px portrait inside an identity card that shows the live
    API status.
  - **Home sections:** an editorial capabilities index, a new Meet MIRA section, and a process rail.
  - **MIRA:** an original SVG character with 7 moods (idle, greet, curious, think, speak, success,
    sleep) and a scroll lean. A shared mood store drives the panel's think → speak → success sequence.
  - **Motion:** CSS-only reveals and staggers, and scroll timelines behind `@supports`.
  - **Bugs found and fixed during QA:**
    - In RTL under reduced motion, the drawer stayed off-screen (specificity).
    - A latent RTL mask-reveal had the same flaw.
    - The light `--warn` contrast was too low (now 6.1:1).
  - **Checks:**
    - `e2e/mobile-nav.spec.ts`: **19 passed** (9 widths × EN/AR plus a Tab-trap test).
    - Full `npm run e2e`: **29 passed**.
    - `vitest`: **51 passed** (6 new).
    - `npm run audit`: **0 problems**.
    - lint, typecheck and build are clean.
    - Backend `pytest`: **135 passed**; ruff and mypy are clean.
  - **Bundle** (gzip, measured against live): entry JS 135.2 → 138.4 KB, CSS 10.8 → 13.9 KB.
  - **Deployed** (PR #15 → `51fd993`, `infra/deploy-free.ps1`: site and API). Verified against
    https://mohamed-ai.pages.dev:
    - The live HTML serves the new bundle, `<title>`, `og:site_name`, theme colors, favicon and OG image.
    - `/api/health` reports database ok.
    - MIRA names the platform "Mohamed Abdrabou.ai (formerly branded MOHAMED.AI)" with the updated
      source.
    - `npm run audit`: **0 problems**.
    - Playwright: **29 passed**, after re-pointing one journey test at the renamed launcher.
    - Admin endpoints return 401 without a session and with a forged cookie; the direct API returns 403.
- P008/P009 free deployment, **live** at https://mohamed-ai.pages.dev (ADR-019). Cloudflare Pages
  (site + `/api` proxy) → Vercel Hobby (FastAPI, `fra1`, https://mohamed-ai-api-peach.vercel.app,
  403 unless called through the proxy) → Neon Free (Frankfurt; 3 migrations at head, 13 content rows
  seeded) and Resend (sending-only key). Render was dropped: its API demanded a card (402). Hugging Face
  Spaces was ruled out because it blocks port 5432. Production checks run against the live site:
  - `/api/live` and `/api/health` (`database: ok`) pass through the proxy.
  - MIRA answers in EN and AR, including page context.
  - The contact form returns 422 on invalid input. A valid submission was stored and its notification
    was **sent** through Resend inside the request; inbox arrival is not yet confirmed by the owner.
  - Admin routes return 401 without a session, with a forged cookie, a wrong password or an unknown
    email. The admin account exists (id 1, active).
  - Visitor audit: **0 problems** across 13 routes × EN/AR × themes × viewports, after fixing CSP-blocked
    inlined fonts.
  - Playwright: **10 passed** against production.
  - Headers, robots and sitemap (18 URLs) are in place.

  Code: `NOTIFICATION_INLINE`, bundled content dir, `build_vercel.py`, `infra/deploy-free.ps1`, fonts no
  longer inlined, the proxy test moved out of `functions/`, `render.yaml` removed, keep-alive retargeted
  (`SITE_URL` repo variable set). Backend `pytest` **135 passed**.
- feat/p007-free-hosting (P007): free deployment prepared (ADR-018). Backend: `PROXY_SECRET` gate
  (403 without the proxy's header; `/api/live` and `/api/health` open), trusted `X-Client-IP` only behind
  the gate, Neon `postgresql://…?sslmode=require` URLs normalised to asyncpg, a database-free `/api/live`,
  `$PORT` in the entrypoint. Frontend: Cloudflare Pages Function `/api` proxy (secret and real client IP
  set, forged values overwritten), `_headers` (CSP/HSTS, caching). `render.yaml`, a `keep-alive` cron
  workflow and `backend/scripts/remote-admin.ps1`. Zod restored in Learning Journey (owner-confirmed, C5).
  Backend `pytest` **133 passed** (8 new), ruff and mypy clean; frontend lint and typecheck clean,
  `vitest` **45 passed** (2 new proxy tests), build OK (`dist/_headers` emitted).
- feat/p006-reviews (P006 priority 5): recruiter and client reviews. MIRA was probed with 12 realistic
  EN/AR visitor questions; six answers were honest but not useful and are fixed (client phrasing →
  services and an editable draft; auth/security, dashboard, booking and data questions → the real
  contribution lines per project; years of experience → dates and month counts; GitHub → the profile;
  relocation → the public location, no longer treated as pricing). Itkan Academy shows "in progress",
  consistent with its open-ended period and the experience entry. Home proof copy clarified ("All with
  public code; 3 in-depth case studies"). Backend `pytest` **125 passed**; frontend `vitest` 43,
  `npm run e2e` 10 passed, `npm run audit` 0 problems.
- feat/p006-design-polish (P006 priorities 2 and 4): page-by-page review in light and dark, EN and AR,
  desktop and mobile. Experience now shows education and training beside the timeline with the CV and
  case studies one click away; the Engineering explorer no longer stretches into an empty band; the
  projects filter labels have room to breathe. Docker: the CI smoke test now proves a stored write,
  MIRA offline, admin `401`, SPA deep links, `alembic check` inside the container, and persistence of
  the submission across `down`/`up`. `.dockerignore` also excludes `.env.*` and tool caches.
  `DEPLOYMENT.md` is a complete runbook (first deploy, verification, updates, rollback, backups and
  restore, security checklist). `npm run audit` 0 problems, `npm run e2e` 10 passed.
- feat/p006-arabic-complete (P006 priorities 1 and 3): every bilingual content field now has Arabic
  (127 strings across projects, skills, experience and education). MIRA action chips, sources and
  architecture layer names follow the visitor's language. `npm run audit` (axe WCAG 2.2 AA, horizontal
  overflow, console errors, untranslated prose in Arabic) over 13 routes × EN/AR × dark/light ×
  desktop/mobile (104 combinations): **0 problems** after fixes (label-in-name on the language toggle,
  four contrast failures, the light theme's success color). `npm run e2e` (Playwright, desktop + mobile):
  **10 passed** (recruiter journey with MIRA, client inquiry draft, contact validation, Arabic RTL, 404
  noindex). Keyboard: skip link focuses `main`, focus is always visible, MIRA traps focus and returns it
  on Escape, the mobile menu closes on Escape. Security probe: admin endpoints `401` without a session,
  login `429` after 5 failures, foreign origins get no CORS grant, strict headers on every API response.
  Performance: `motion` removed (CSS + IntersectionObserver instead, −35 KB gzip on first load); page
  titles no longer wait for a scroll reveal, so the home H1 shows ~0.6 s sooner on a slow-3G, 4× CPU
  profile. Backend `pytest` **119 passed**, frontend `vitest` **43 passed**, lint, types and build clean.
- feat/mira: backend `pytest` **102 passed** (knowledge contains no private data, EN/AR retrieval,
  private-question refusal before any model call, injection detection, tool allowlists, offline answers,
  rates never quoted, daily budget → offline, provider failure → offline, the Anthropic tool loop and
  refusal/error handling against a mocked SDK client, API validation). `ruff` and `mypy` clean.
  Frontend `vitest` **43 passed** (widget: sources, unsafe actions dropped, history, Escape + focus
  return, 429 message, contact draft pre-fill without submitting). `eslint`, `tsc` and build clean;
  the panel is a lazy 3 KB (gzip) chunk.
- Live (dev servers on PostgreSQL): `/api/v1/assistant/chat` answered project, private ("nationality"
  → refused), injection and pricing questions correctly in offline mode. Playwright: desktop EN and
  390 px AR (RTL) open → suggestion → answer with sources → Escape; no console errors.
- **MIRA LLM mode is not verified live**: it needs an Anthropic API key.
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
- ~~CI `docker-stack` "address already in use" on ports 80/443~~ fixed in PR #6: the proxy's host ports are now `HTTP_PORT`/`HTTPS_PORT` (default 80/443), and CI uses 8080/8443.
- Email (checked 2026-12-09): Gmail SMTP settings are now in the local `backend/.env`, and the server
  is reachable (greeting, STARTTLS and AUTH offered), but login is dropped by Gmail. The saved password
  does not have the App Password shape (16 letters), so it is most likely the account password. The
  owner needs to create an App Password and re-run `set-email-credentials.ps1`, then
  `cli test-email --verify`. Delivery is **not verified**.
- Email notifications are built but **not yet delivering**: the owner must set `EMAIL_PROVIDER` and
  credentials (see `DEPLOYMENT.md#email-notifications`), then confirm one real delivery in `/admin`.
- Admin sign-in is not yet verified against PostgreSQL (only SQLite), pending the DB password.
- ~~Many long content fields are English-only~~ translated in P006. The admin dashboard stays English-only by design (owner-only).

- Free hosting is **live** (P009, ADR-019). Still to confirm by the owner: (1) the Resend emails arrived
  in Gmail; (2) one real admin sign-in at https://mohamed-ai.pages.dev/admin (only the owner knows the
  password). Deploys are manual (`infra/deploy-free.ps1`).

## Open questions for the owner
1. ~~C1/C2 education dates~~ **Resolved (P005 §1):** ITI Mar 2025 – Jul 2025 (certificate), Route Oct 2023 – Jan 2024.
2. ~~C5 Zod in Learning Journey~~ **Resolved (P007):** owner confirmed he used Zod; restored in the stack and the sign-up/login contribution.
3. Publish the **Route certificate** image on the site? (Assumed yes, by analogy with ITI.)
4. ~~Feature LUMORA?~~ **Decided (P003 §6):** yes, presented as "In progress".
5. ~~Hosting~~ **Done (P009):** live on free plans (ADR-019). A custom domain stays optional (the only paid part).
6. Anthropic API key for MIRA's LLM mode (optional; it costs money per use, capped by `MIRA_DAILY_LLM_BUDGET`). Without one, MIRA runs in offline knowledge mode, which is live.
7. ~~Submission notifications?~~ **Decided (P003 §4):** both email and the admin dashboard. Email
   credentials are still needed (e.g. a Gmail app password for SMTP, or a Resend API key). Until
   then the notification is stored as pending and no delivery is claimed.
8. ~~LUMORA classification~~ **Decided (P004 §3):** client project; no local screenshots or client materials.
9. ~~PostgreSQL password~~ **Done (P004 §4):** connected with the temporary local-only password. Change it later with `backend/scripts/set-db-password.ps1` if you rotate it.
10. Gmail App Password for notifications (see the Environment report).

## Environment notes
- On this Windows machine, run Vitest from a shell whose cwd uses the canonical drive-letter case
  (`cd "/d/Personal Portofolio Ecosystem/Portofolio/frontend"`). A `d:` vs `D:` mismatch loads two
  Vitest instances and every suite fails with "failed to find the current suite".

## Blockers
- Docker is not installed locally, so container builds are verified in GitHub Actions CI instead.

## Next steps
1. Owner: Gmail App Password → `set-email-credentials.ps1` → `cli test-email` (the admin account exists).
2. Optional, owner: Anthropic API key → `LLM_PROVIDER=anthropic` in `backend/.env` → verify MIRA LLM mode live, then move "LLM integration" and "Tool calling" to "Shown on this site".
3. Quality, accessibility, performance and security pass; Docker and deployment preparation.
4. Add an analytics section to the privacy policy if analytics ships (the MIRA section exists).
5. Arabic for English-only case study fields (contributions, engineering notes on some projects) and MIRA action labels.
