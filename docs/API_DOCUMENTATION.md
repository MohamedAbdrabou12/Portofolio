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

(Updated as modules land.)
