# Architecture and Foundation

Prompts and prompt excerpts that drive this phase. Full originals: `original-P001-master-instructions.md`, `original-P002-additional-directives.md` (verbatim, unedited).

| Source (section) | Purpose | Expected output | Actual outcome |
|---|---|---|---|
| P001 §10–12, §18 Phase 1 | FastAPI modular monolith + React/TS foundation, Docker, tests. | Working skeleton with health check, CI. | Planned for Phase 1. |

## Follow-up prompts

| Source (section) | Purpose | Expected output | Actual outcome |
|---|---|---|---|
| P003 §1–§3 | Use terminal, GitHub, browser and PostgreSQL 17; self-merge PRs; connect the real local database. | Verified tool access; DB wired via env vars. | ADR-013 (PR + squash), ADR-014 (DB topology), `app.db.provision`, `set-db-password.ps1`. |

_Owner follow-up prompts for this phase are appended here with new IDs (P003, …)._
