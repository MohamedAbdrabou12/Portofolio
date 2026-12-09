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
- **Portfolio expansion (feat/portfolio-expansion).** LUMORA added as a featured case study, built
  only from its repository (README, PROJECT_MASTER.md, PR history). It is marked **In progress**, has no
  demo link (not deployed) and no screenshot (client media is kept out of its Git by policy), and both
  gaps are shown on the page. Project cards now have covers: real screenshots captured from the two
  verified live demos (`frontend/scripts/project-screenshots.mjs`), otherwise generated artwork that is
  decorative and never presented as a screenshot. Status badges appear only where the status is known.
  Icon links: GitHub (BE/FE tags when there are two repos), live demo, or a lock when no public code exists.
  Tests guard that covers come from linked demos (files must exist) and that in-progress projects have
  no end date or demo link. "What I built" became "My contributions", because AI-assisted projects list
  directed work too.
- **P004 received.** Stored verbatim (one password value redacted). Database finished: no saved credential
  existed, the owner's temporary local password worked, and the existing, empty `Portofoilo` matched every
  requested setting. Migrated, seeded and served from PostgreSQL 17 without changing any password or
  touching other databases. Admin account created for the owner with a random password stored in a private
  file. Login and dashboard verified in a browser on PostgreSQL. Email: Gmail SMTP is a one-command setup
  (`set-email-credentials.ps1`) plus a `test-email` CLI. A new test drives the real SMTP client over a
  socket (protocol, Reply-To, header-injection guard). LUMORA reclassified as a client project.
- **AI-assisted engineering profile (P003 §5).** A section on `/about` maps every topic P003 lists to an
  evidence tier instead of a skill level. MCP is marked "Learning" (no server built), the OpenAI API
  "Formal training" only, and RAG, LLM integration and tool calling "Being built here" until MIRA ships.
  It reuses the 10-step loop and real course corrections from `/ai-workflow`. Tests pin these limits so a
  later edit cannot quietly inflate a claim. The original CV is untouched; no generated CV was created.
- **CI found a real race.** The docker-stack job failed twice: first on a runner that already held port 443
  (fixed with configurable host ports, 8080/8443 in CI), then with an unhealthy backend. The logs showed two
  uvicorn workers seeding a fresh database at once and one dying on a unique-key violation. Seeding now
  runs once in the entrypoint (`--sync`, so content changes reach deployed databases, which the old
  insert-only seed never did), and the startup hook tolerates a concurrent seed. A regression test covers it.
- **MIRA shipped (feat/mira).** A pure-Python BM25 retriever over passages generated from the same
  `content/*.json` the site renders, plus three curated markdown documents. The knowledge base has no
  private source to leak from. Private questions are refused before retrieval or any model call. Offline
  mode is the default and is live. The Claude provider uses the official SDK with strict tools that only
  propose actions, and it is tested against a mocked client, so it is not claimed live until a key exists.
  Browser QA caught a duplicated "offline mode" label (text and badge), now only the badge. A live probe
  showed "How much do you charge?" missing the rates intent; the pattern now covers charge, fee and quote.
  Drafts reach the contact form through router state, not the URL. In the AI profile, RAG moved to "Shown
  on this site"; LLM integration and tool calling stay "Being built here" until verified live.
- **P005: MIRA becomes a portfolio guide.** A `Guide` now reads intent, persona and the page the
  visitor is on, and composes offline answers from the structured content: role and contributions per
  project, recruiter facts, client inquiry drafts, honest "not shown" for technologies he has not used.
  Case study pages gained an outline sidebar and an "Ask MIRA about this project" entry. Browser QA found
  that the follow-up chip "What was the architecture of Book Nook?" got the same role summary back and the
  same chip again; project questions now carry an aspect (architecture, stack, decisions, links, status,
  team, similar) and suggestions skip the aspect just answered. A research pass against GitHub corrected
  two overstated claims: Zod is not used in Learning Journey, and Book Nook's cart and checkout pages were
  created by teammates (Mohamed refactored their UI).
- **P006: Arabic complete, audit tooling, faster first paint.** 127 English-only content strings were
  translated (two agents in parallel, each told to add only `ar` values and validate the JSON; the
  diffs were checked to change nothing else). Itkan's Arabic name was used in two word orders; it is
  now "أكاديمية إتقان" everywhere. MIRA's chips showed the server's English labels in Arabic; the panel
  now names pages and projects from the site's own localized titles. A new audit script found what
  screenshots would not: the language toggle's accessible name did not contain its visible "AR"/"EN"
  (WCAG 2.5.3), and the light theme's success green was 3.8:1 on white. The `e2e` npm script pointed
  at a suite that did not exist; it is real now. Measuring load on a throttled phone showed the hero
  headline waited for a fade; headlines now only lift, and the animation library was replaced by CSS.
- **P006: reviewing as a recruiter and as a client.** A probe of twelve real visitor questions showed
  MIRA being honest but unhelpful: "available to relocate?" matched the pricing intent through the word
  "available" and offered a project draft, "how many years" dumped the timeline, and "I run a gym…"
  missed the client intent. Location is now checked before pricing, years are answered with dates, and
  capability topics quote the projects' own contribution lines. A test caught its own bug: "emirates"
  contains "rates". CI now proves the Docker stack writes to PostgreSQL and keeps data across restarts.
