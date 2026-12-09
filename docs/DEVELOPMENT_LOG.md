# Development Log

Chronological, factual log. Newest entries at the bottom.

## 2026-12-09: Session 1

- **Discovery.** Working dir `d:\Personal Portofolio Ecosystem` contains `Portofolio/` (a clone of
  the empty GitHub repo on `main`, with no commits) and `Referances/` (5 reference files).
  Toolchain: Node 22.16, npm 10.9, Python 3.12, Git 2.49, gh 2.106 (authenticated as
  MohamedAbdrabou12, `repo` + `workflow` scopes). **Not available:** Docker, PostgreSQL, Redis.
  Playwright Chromium is installed.
- Read the CV (2 pages), photo, ITI and Route certificates, and info.txt. Found conflicts C1/C2 (dates),
  which are recorded in `REFERENCE_INVENTORY.md`.
- Audited the 18 GitHub repos (12 public). Classified them. E-library is excluded (a Book Nook mirror).
  LUMORA is pending the owner's decision.
- Analyzed sequenx.com for structural inspiration only.
- Stored prompts P001 and P002 verbatim (extracted programmatically from the session transcript, so
  they were not retyped).
- Wrote the Phase 0 documentation set and ADR-001…012.
- **Foundation → contact (Phases 1–3).** Built and merged feat/foundation, feat/design-system,
  feat/content-api, feat/portfolio-pages and feat/contact (see PROGRESS.md for commits and CI runs).
- Contact: one discriminated `POST /api/v1/submissions` endpoint. The frontend mirrors the backend
  validation with Zod. Spam is accepted silently but never stored. Rate limits are keyed by an
  HMAC of the IP.
- Truthfulness corrections during review: the contact lede no longer claims messages "go straight to me"
  (there is no notification yet), and the privacy policy no longer promises a 12-month retention that the
  code does not enforce.
- CI docker-stack failed once with "address already in use" on the runner. A re-run passed (a runner flake).
- **SEO (feat/seo).** Build-time robots.txt/sitemap.xml plugin, generated OG image, JSON-LD, 404 noindex,
  and the `SITE_URL` build arg through Docker. The new escaping test caught a no-op `'<'` replacement
  in the JSON-LD serializer (in JS source it is just `<`), which was fixed to emit a literal `<`. Also
  fixed duplicate Cache-Control headers in nginx, and gave the non-fingerprinted `/assets/img/` a
  7-day cache instead of 1-year immutable.
- **P003 received.** Stored verbatim. Environment verified: gh is authenticated; PostgreSQL 17.4 is
  running, but scram auth needs the owner's password (a hidden-input setup script was added); there is
  no Docker and no browser MCP. Merged branches were deleted after an ancestry check. PR #1 was
  squash-merged.
- **Phase 4 (feat/engineering-showcase).** `/engineering` has an architecture explorer (data model
  of the real repo; a test fails if any linked file disappears). `/ai-workflow` has roles, the 10-step loop
  and a verbatim prompt explorer (bundled via a `@docs` alias with `?raw`, plus a safe mini markdown
  renderer). Nav: Stack moved to the footer to fit Engineering and AI Workflow at 1024 px (verified,
  no overflow in EN/AR). The prompt texts were checked for private data before publishing.
- **Contact & administration (feat/admin-notifications).** A transactional notification outbox
  (SMTP / Resend / disabled) with backoff retries, permanent-failure detection and stuck-send
  recovery, plus a protected `/admin` dashboard (bcrypt, HttpOnly cookie session, CSRF, rate-limited
  login, revocation). A live Playwright run caught a real bug the unit tests missed: the admin CLI,
  run on its own, failed because the `Submission` mapper was not registered. It was fixed by importing the
  model registry, and a subprocess test now guards it. Collaboration subjects are now human-readable
  ("Project inquiry: Web application") instead of raw keys. Compose passes unset variables as empty
  strings, so blank email settings now fall back to defaults and a half-configured provider fails at startup.
