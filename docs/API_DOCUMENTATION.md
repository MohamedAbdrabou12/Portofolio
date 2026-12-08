# API Documentation

Base path: `/api/v1`. The interactive OpenAPI docs are at `/api/docs` (Swagger UI) and
`/api/openapi.json`. This file summarizes the contract and is updated with every endpoint change.

## Conventions
- JSON only. Successful list responses: `{ "items": [...], "total": n, "page": p, "size": s }`.
- Errors: `{ "error": { "code": "string", "message": "string", "details": any } }` with a proper HTTP status.
- Every response carries an `X-Request-ID` header.
- Rate-limited endpoints return `429` with `Retry-After`.

## Endpoints

| Method | Path | Auth | Status | Description |
|---|---|---|---|---|
| GET | `/api/health` | — | ✅ | Liveness + DB check. `200 {status:"ok", version, environment, database:"ok", time}` or `503` with `database:"unavailable"` |
| GET | `/api/v1/profile` | — | ✅ | Public profile (contacts are the approved public subset only) |
| GET | `/api/v1/experience` | — | ✅ | `{experience: Experience[]}` |
| GET | `/api/v1/education` | — | ✅ | `{education: Education[]}` incl. certificate image metadata |
| GET | `/api/v1/skills` | — | ✅ | `{categories: SkillCategory[]}`. Every skill has a real `usage`; AI skills carry `level` (training/practice) |
| GET | `/api/v1/projects` | — | ✅ | Paginated. Query: `category` (main\|supporting\|training), `domain`, `tech` (exact, case-insensitive), `q` (EN/AR free text, ≤ 80 chars, AND across terms), `featured`, `page` (≥ 1), `size` (1–50) |
| GET | `/api/v1/projects/facets` | — | ✅ | Filter values with counts: categories, domains, technologies |
| GET | `/api/v1/projects/{slug}` | — | ✅ | One project (`404 not_found` with `details.slug`) |

### Content lifecycle
`content/*.json` → validated by strict Pydantic schemas (unknown fields rejected) → seeded on startup
(insert-missing only) → served from the DB. `python -m app.db.seed --sync` overwrites DB rows from content.
