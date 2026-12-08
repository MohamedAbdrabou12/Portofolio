# Architecture

## 1. System context

```mermaid
flowchart LR
  V[Visitor browser] -->|HTTPS| P[Caddy reverse proxy<br/>TLS, headers, compression]
  P -->|/| F[Frontend<br/>static React build on nginx]
  P -->|/api/*| B[Backend<br/>FastAPI modular monolith]
  B --> DB[(PostgreSQL)]
  B --> R[(Redis<br/>rate limits, cache)]
  B -->|optional, server-side key| LLM[LLM provider<br/>Anthropic / OpenAI]
  B -->|cached| GH[GitHub REST API]
  A[Admin, Mohamed] -->|JWT| P
```

## 2. Why a modular monolith

A single deployable FastAPI service, split into well-bounded modules. This matches the real load (a
personal site) and keeps operations cheap, while making the service boundaries explicit so a module
could be extracted later. See ADR-002.

Natural boundaries that could be extracted later, if there is a real reason:

| Candidate service | Why it is a boundary | Extract when |
|---|---|---|
| AI Assistant (MIRA) | Different scaling and cost profile, third-party LLM latency | LLM traffic dominates CPU/latency |
| Knowledge retrieval | Index build and embedding jobs | Switching to vector search with large corpora |
| Background worker | Email, GitHub sync | Email notifications are enabled |
| MCP server | Different protocol (stdio / streamable HTTP) and different clients | Implemented as a separate entrypoint over the same service layer |

## 3. Backend module layout

```
backend/app/
├─ main.py                  # app factory: middleware, routers, exception handlers
├─ core/
│  ├─ config.py             # pydantic-settings, env-based
│  ├─ logging.py            # JSON structured logs, no PII
│  ├─ errors.py             # AppError hierarchy + handlers → {"error": {code, message, details}}
│  ├─ security.py           # password hashing, JWT
│  ├─ ratelimit.py          # sliding window (Redis, in-memory fallback)
│  └─ middleware.py         # request id, security headers, body size limit
├─ db/                      # async engine/session, Base, seed from /content
└─ modules/
   ├─ profile/              # owner profile (public subset)
   ├─ projects/             # projects + case studies, filter/search/pagination
   ├─ skills/  experience/  education/
   ├─ contact/              # contact, collaboration and feedback submissions (one table, typed)
   ├─ knowledge_base/       # document loading, chunking, BM25 retrieval
   ├─ ai_assistant/         # MIRA: provider abstraction, guardrails, tool registry, chat API
   ├─ github_integration/   # public repo sync with TTL cache
   ├─ analytics/            # privacy-conscious page-view counts (no IP, no cookies)
   └─ admin/                # JWT-protected management endpoints
```

Each module: `models.py` (SQLAlchemy), `schemas.py` (Pydantic), `repository.py` (queries),
`service.py` (business rules), `router.py` (HTTP). Thin modules may omit layers. We do not
abstract for its own sake.

## 4. Content flow (single source of truth)

```mermaid
flowchart LR
  C[content/*.json<br/>EN + AR, versioned in Git] -->|seed on startup / CLI| DB[(DB)]
  C -->|bundled at build| FE[Frontend static fallback]
  DB -->|/api/v1/*| FEQ[Frontend TanStack Query]
  C -->|rendered to markdown| KB[MIRA knowledge base]
  ADM[Admin API] -->|edits| DB
```

The frontend renders from the API and uses the bundled content as `initialData` / fallback, so the
site still works if the API is unreachable. Admin edits update the DB. Git content stays the canonical
baseline. See ADR-006.

## 5. MIRA request flow

```mermaid
sequenceDiagram
  participant U as Visitor
  participant FE as MIRA widget
  participant API as /api/v1/assistant/chat
  participant G as Guardrails
  participant KB as Retriever (BM25)
  participant L as LLM provider
  U->>FE: message
  FE->>API: {messages, locale, page}
  API->>G: rate limit, size, injection heuristics
  API->>KB: top-k chunks
  API->>L: system policy + retrieved context + tool schemas
  L-->>API: text and/or tool call
  API->>API: validate tool call against allowlist
  API-->>FE: {reply, sources[], actions[]}
  FE->>U: render; actions need a click to run (navigate, open link, download CV, open prefilled form)
```

Without an LLM key, MIRA runs in **grounded offline mode**: deterministic intent matching plus
retrieved passages, clearly labeled. It never pretends to be an LLM. See `AI_ASSISTANT.md`.

## 6. Frontend architecture

- Vite SPA, React 19, React Router (data router, lazy route chunks).
- `src/app` providers: QueryClient, Theme (dark/light/system, persisted, pre-paint script),
  I18n (EN/AR, sets `lang` and `dir` on `<html>`), Router.
- `src/features/*` own their components, hooks and API calls. `src/components` holds design-system
  primitives.
- SEO: per-route `<title>`/meta/canonical via `<Seo>` (React 19 native metadata hoisting);
  `noindex` on the 404 page (an SPA serves it with status 200); build-time `robots.txt` and
  `sitemap.xml` from a small Vite plugin in `vite.config.ts` (sitemap only when `VITE_SITE_URL` is
  set); static default OG tags in `index.html` for non-JS scrapers; OG image `public/og.jpg`;
  JSON-LD `WebSite` + `Person` built from verified content only (`src/lib/structuredData.ts`).

## 7. Data model (initial)

| Table | Key columns |
|---|---|
| `projects` | id, slug (unique), category, featured, sort_order, period, team_size, role, stack (JSON), links (JSON), content (JSON, EN/AR), is_published, timestamps |
| `skills` | id, category, name, usage (JSON), sort_order |
| `experience` | id, org, title, period_start, period_end, location, bullets (JSON) |
| `education` | id, institution, program, dates, notes (JSON), certificate_asset |
| `submissions` | id, kind (`contact` \| `collaboration` \| `feedback`), name, email, subject, message, meta (JSON), status, created_at, ip_hash (salted, for abuse control only) |
| `page_views` | id, path, day, count (aggregated, no identifiers) |
| `admin_users` | id, email, password_hash, is_active |

JSON columns use the SQLAlchemy `JSON` type, which becomes JSON on SQLite and JSONB via a
variant on PostgreSQL, so tests run on SQLite. See ADR-005.
