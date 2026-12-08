# content/

Canonical, version-controlled portfolio content (English + Arabic). See ADR-006.

- The backend validates it with Pydantic and seeds the database idempotently.
- The frontend bundles it as fallback data.
- MIRA's knowledge base is generated from it.

Every fact must be traceable to `docs/USER_PROFILE.md`.
