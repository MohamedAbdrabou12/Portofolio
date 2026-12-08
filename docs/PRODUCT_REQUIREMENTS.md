# Product Requirements

Derived from P001 and P002 (`docs/prompts/`). Requirement IDs are referenced in commits and
`PROGRESS.md`. **Origin:** O = owner instruction, R = AI recommendation.

## Audiences
1. **Technical recruiters / hiring managers (UAE):** need to see quickly who Mohamed is, his verified
   experience, and how to contact him.
2. **Engineering managers / developers:** judge depth: architecture, code, decisions, tests.
3. **Potential clients:** what he can build, how he works, how to start a collaboration.

## Functional requirements

| ID | Requirement | Origin | Phase |
|---|---|---|---|
| FR-01 | Home: hero, title, intro, photo, animated background, skills, featured projects, philosophy, AI section, IT experience, CTAs | O | 3 |
| FR-02 | About: journey, background, education, IT, full stack, approach, AI approach, certificates | O | 3 |
| FR-03 | Experience: verified roles and contributions | O | 3 |
| FR-04 | Tech stack: categorized, with real usage examples, no percentages | O | 3 |
| FR-05 | Projects gallery: search, category filter, technology filter | O | 3 |
| FR-06 | Project detail / case study pages: overview, problem, role, team, stack, architecture, features, contributions, challenges, decisions, lessons, links | O | 3–4 |
| FR-07 | Contact: email, WhatsApp, LinkedIn, GitHub; contact, collaboration and feedback forms backed by the API | O | 3 |
| FR-08 | Engineering page: the workflow from requirements to deployment | O | 4 |
| FR-09 | AI Lab: training, demos, honest classification | O | 4 |
| FR-10 | AI Workflow / Human-AI collaboration: interactive prompt explorer using real prompts from this project | O | 4 |
| FR-11 | Architecture explorer (interactive diagram of this platform) | R | 4 |
| FR-12 | Playground: live API explorer against the public read-only API | O + R | 4 |
| FR-13 | Blog / Insights structure (markdown-driven) | O | 4 |
| FR-14 | MIRA assistant: floating, animated, persistent across routes, minimized and expanded states, RAG, tools, sources | O | 5 |
| FR-15 | CV download | O | 3 |
| FR-16 | Dark/light theme: persisted, system default, no flash | O | 2 |
| FR-17 | EN/AR with RTL | O | 2 |
| FR-18 | GitHub repo sync with caching | O | 6 |
| FR-19 | Admin API + dashboard (JWT) | O | 6 |
| FR-20 | Privacy-conscious analytics | O | 6 |
| FR-21 | Privacy policy page | O | 3 |
| FR-22 | MCP server exposing read-only portfolio tools/resources (demonstration) | O (conditional) | 5–6 |

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | Responsive 320 px → 2560 px, no horizontal overflow, touch targets ≥ 44 px |
| NFR-02 | WCAG 2.2 AA contrast in both themes, keyboard navigation, focus rings, `prefers-reduced-motion` |
| NFR-03 | Lighthouse targets: Performance ≥ 90 (mobile), Accessibility ≥ 95, SEO ≥ 95 |
| NFR-04 | Security: CORS allowlist, rate limits, body limit, secure headers, validation, no secrets in Git |
| NFR-05 | Truthfulness: every public claim traceable to `USER_PROFILE.md` |
| NFR-06 | Runnable with `docker compose up` and documented |
| NFR-07 | Automated checks in CI |

## Out of scope (until approved)
Paid services, domain purchase, sending email from an owner account, publishing private repos.
