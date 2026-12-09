# Prompt Index

A chronological, auditable record of how Mohamed directs AI tools in this project.

- **Originals** are stored verbatim in `original-*.md` files and are never edited. P003 was submitted
  with the owner's note "Add this for the previous prompt and start working".
- **Phase files** (`01`…`11`) organize prompts by development phase: purpose, expected output,
  actual outcome and links to commits.
- **AI-improved versions**, when any exist, are stored separately and labeled `AI-SUGGESTED`.

| ID | Title | Date | Phase | Objective | Related feature | Status | Commit |
|---|---|---|---|---|---|---|---|
| P001 | Master Project Instructions: MOHAMED.AI | 2026-12-09 | 0 → 9 | Define the whole product, roles, standards, roadmap | All | In Progress | see `PROGRESS.md` |
| P002 | Additional Master Directives: ownership, references, prompt engineering, documentation | 2026-12-09 | 0 | References handling, owner role, prompt record, README, creative initiative | Docs, README, Human-AI section | In Progress | see `PROGRESS.md` |
| P003 | Autonomous Engineering Execution Directives: browser MCP, GitHub automation, PostgreSQL 17, email + admin, AI profile, LUMORA, MIRA | 2026-12-09 | 1 → 9 | More autonomy (self-merge via PR), real local DB, contact notifications + admin dashboard, AI-workflow profile, LUMORA case study, rename NOVA → MIRA | Workflow, backend, admin, content, assistant | In Progress | see `PROGRESS.md` |

| P004 | Delivery and Autonomy Directives: Gmail SMTP, admin account, LUMORA as a client project, finish PostgreSQL, faster autonomous execution | 2026-12-09 | 4 → 9 | Unblock environment (DB, admin), simplest email path, reclassify LUMORA, then AI profile, MIRA, quality and deployment | Environment, contact, content, assistant | Done | PRs #5–#7 |
| P005 | Final Implementation and Quality: confirmed education dates, Gmail verification, no paid LLM, delete `D:\c`, full audit, premium design, MIRA as a portfolio guide, real case studies, recruiter/client reviews, Docker and deployment readiness | 2026-12-09 | 9 → final | Finish and polish the product to a shareable standard | All | Implemented | see `PROGRESS.md` |
| P006 | Completion and Quality: full Arabic localization, design polish and light theme, accessibility/security/SEO/performance reviews with fixes, Docker and deployment preparation, recruiter and client reviews, one final report | 2026-12-09 | final | Finish the existing scope to a production-ready standard without new features | All | Implemented | see `PROGRESS.md` |
| P007 | Free deployment (no money) and owner confirmation that he used Zod (resolves C5) | 2026-12-09 | final | Deploy on free tiers; restore Zod in Learning Journey | Deployment, Content | Implemented | ADR-018, `DEPLOYMENT.md#free-hosting` |
| P008 | Autonomous deployment: take ownership, configure Cloudflare Pages, Render, Neon, Resend and GitHub; stop only at human-only steps | 2026-12-09 | final | Execute the deployment instead of describing it | Deployment | Implemented (Render replaced in P009) | `DEPLOYMENT.md#free-hosting` |
| P009 | Render needs a card: replace it with a genuinely free no-card host, finish deployment, full production QA | 2026-12-09 | final | Live, verified free deployment | Deployment, QA | Implemented | ADR-019, `DEPLOYMENT.md#free-hosting` |
| P010 | Complete creative UI/UX redesign ("Mohamed Abdrabou.ai"), mobile navigation fix, MIRA as an animated character, scroll storytelling, QA and deploy | 2026-12-09 | final | A premium, original, accessible redesign, shipped | Design, Frontend, QA, Deployment | Implemented | ADR-020, `DESIGN_SYSTEM.md`, `original-P010-creative-redesign-and-mira-character.md` |
| P011 | Verified pre-redesign backup (ZIP outside the repo, git bundle, checkpoint branch and tag, manifest, restore guide and drill) before any redesign change | 2026-12-10 | final | A restorable copy of the stable state | Operations | Implemented | ADR-021, `original-P011-pre-redesign-backup.md` |

P004 is stored verbatim except for one redacted value (a temporary local database password), per P003 §3.

Status values: Planned · Submitted · In Progress · Implemented · Verified · Superseded.

## How a prompt flows through the project
```
Owner prompt (verbatim) → decomposition into FR/NFR (PRODUCT_REQUIREMENTS.md)
 → ADRs (DECISIONS.md) → roadmap items (FEATURE_ROADMAP.md) → feature branch
 → tests → commit referencing the prompt ID → PROGRESS.md → owner review / acceptance
```
