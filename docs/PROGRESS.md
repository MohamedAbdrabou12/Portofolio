# Progress

> The authoritative checkpoint. Update it at the end of every feature and every session.
> Last updated: 2026-12-09.

## Current phase
**Phase 3: Core portfolio.** Content APIs, all portfolio pages, contact forms and the privacy page are
done and merged to `main`. The remaining Phase 3 work is SEO (sitemap, robots, JSON-LD, OG image).
Phase 4 (engineering showcase) follows.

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

`main` = `0fe3d34`, verified on origin.

### Latest verified test results (run locally on feat/contact, 2026-12-09)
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
- Contact submissions are stored in the database, but there is no notification or admin inbox yet.
  The owner can read them only with database access until Phase 6 (admin API + dashboard). An
  automated retention purge is also planned for Phase 6. The privacy policy promises only
  deletion on request.
- Many long content fields are English-only and fall back from Arabic. Full AR translation is pending.

## Open questions for the owner
1. **C1:** ITI dates. CV says Mar–Sep 2025, the certificate says Mar 2 – Jul 25, 2025. The site currently uses the certificate dates.
2. **C2:** Route Academy. CV says 2023, the certificate says Oct 2023 – Jan 2024. The site currently uses the certificate dates.
3. Publish the **Route certificate** image on the site? (Assumed yes, by analogy with ITI.)
4. Feature **LUMORA-ELITE-FITNESS** (public repo, not in the CV)? It is not featured until confirmed.
5. Hosting and domain (Phase 8) need your approval for any cost.
6. LLM provider key for NOVA. Without one, NOVA runs in offline knowledge mode.
7. How should you be notified of new contact submissions (email via an SMTP provider, which needs
   credentials, or the admin dashboard only)?

## Blockers
- Docker is not installed locally, so container builds are verified in GitHub Actions CI instead.

## Next steps
1. `feat/seo`: sitemap.xml, robots.txt, JSON-LD (Person + WebSite), per-page meta audit, OG image.
2. Phase 4: Engineering page, architecture explorer of this platform, Human-AI workflow page with a
   prompt explorer built from `docs/prompts/`, AI Lab, Playground (live API), Insights.
3. Phase 5: NOVA (knowledge base, retriever, provider abstraction, guardrails, widget).
4. Re-add analytics and NOVA sections to the privacy policy when those features ship.
