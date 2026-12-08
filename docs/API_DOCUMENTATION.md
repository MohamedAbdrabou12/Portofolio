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
| POST | `/api/v1/submissions` | — (rate-limited) | ✅ | Contact / collaboration / feedback form. `201` receipt. See below |

### Content lifecycle
`content/*.json` → validated by strict Pydantic schemas (unknown fields rejected) → seeded on startup
(insert-missing only) → served from the DB. `python -m app.db.seed --sync` overwrites DB rows from content.

### `POST /api/v1/submissions`
One endpoint, three forms, discriminated on `kind`. Unknown fields are rejected (`422 validation_error`).

| `kind` | Required | Optional |
|---|---|---|
| `contact` | `name` (2–120), `email`, `subject` (3–160), `message` (10–5000) | — |
| `collaboration` | `name`, `email`, `project_type` (`web_app`\|`backend_api`\|`frontend`\|`ai_integration`\|`consulting`\|`other`), `message` | `company` (≤ 120), `budget` (`undisclosed`\|`lt_1k`\|`1k_5k`\|`5k_15k`\|`gt_15k`), `timeline` (`flexible`\|`lt_1m`\|`1_3m`\|`gt_3m`) |
| `feedback` | `message` | `rating` (1–5), `email`, `page` (site path) |

All kinds accept the anti-spam fields `website` (honeypot; must stay empty), `elapsed_ms`
(time the form was open) and `locale` (`en`\|`ar`).

Response `201`: `{ "id": 1, "kind": "contact", "status": "received", "received_at": "…" }`.
Submissions flagged as spam (honeypot filled, or sent less than 2.5 s after the form opened)
get the same `201` shape with `id: null` and are **not stored**, so bots get no signal.

Limits: 5 submissions per client per hour, 200 per hour globally (`429 rate_limited` +
`Retry-After`). Clients are keyed by a salted HMAC of the IP; raw IPs are never stored.
Request bodies over the configured size limit get `413`.
Stored submissions are only readable via the database for now; the authenticated admin API
arrives in Phase 6.
