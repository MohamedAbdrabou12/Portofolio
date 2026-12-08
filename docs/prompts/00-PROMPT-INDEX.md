# Prompt Index

A chronological, auditable record of how Mohamed directs AI tools in this project.

- **Originals** are stored verbatim in `original-*.md` files and are never edited.
- **Phase files** (`01`…`11`) organize prompts by development phase: purpose, expected output,
  actual outcome and links to commits.
- **AI-improved versions**, when any exist, are stored separately and labeled `AI-SUGGESTED`.

| ID | Title | Date | Phase | Objective | Related feature | Status | Commit |
|---|---|---|---|---|---|---|---|
| P001 | Master Project Instructions: MOHAMED.AI | 2026-12-09 | 0 → 9 | Define the whole product, roles, standards, roadmap | All | In Progress | see `PROGRESS.md` |
| P002 | Additional Master Directives: ownership, references, prompt engineering, documentation | 2026-12-09 | 0 | References handling, owner role, prompt record, README, creative initiative | Docs, README, Human-AI section | In Progress | see `PROGRESS.md` |

Status values: Planned · Submitted · In Progress · Implemented · Verified · Superseded.

## How a prompt flows through the project
```
Owner prompt (verbatim) → decomposition into FR/NFR (PRODUCT_REQUIREMENTS.md)
 → ADRs (DECISIONS.md) → roadmap items (FEATURE_ROADMAP.md) → feature branch
 → tests → commit referencing the prompt ID → PROGRESS.md → owner review / acceptance
```
