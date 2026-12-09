# Security and Privacy

## Threat model (summary)
| Asset | Threat | Control |
|---|---|---|
| Owner private data | Leakage through the site or MIRA | Private data never enters the repo, DB or knowledge base. References stay outside the repo |
| LLM budget | Abuse / cost exhaustion | Per-client rate limit, global daily budget, input size cap, history trimming |
| MIRA | Prompt injection → unwanted actions | Tools only *propose* allowlisted, strictly typed actions, re-validated server-side and again in the widget (internal `/` paths, `https:`/`mailto:` only). Side effects need a user click. No file, env or shell access. Visitor text and retrieved context are delimited in the user turn, never the system prompt |
| MIRA | Private-data probing | Private questions (EN + AR patterns) are refused before retrieval or any model call; the knowledge base contains only public facts |
| MIRA | Key leakage | `ANTHROPIC_API_KEY` is a server-side `SecretStr`, never logged or sent to the browser; the daily budget fails closed if its counter store is down |
| Forms | Spam / flooding | Rate limit, honeypot field, minimum fill time, size limits, Pydantic validation |
| Admin API | Unauthorized access | bcrypt hashes, CLI-only account creation, short-lived signed session in an `HttpOnly; Secure; SameSite=Strict` cookie, CSRF header, login rate limit, uniform login errors, session revocation, `no-store` (ADR-016) |
| Notification email | Header injection / HTML injection from visitor input | CR/LF stripped from headers, visitor data HTML-escaped, visitor address used only as `Reply-To` |
| Admin UI | Indexing / leaking private records | `/admin` is `noindex` and disallowed in robots.txt; records are fetched only from the authenticated API, never bundled |
| API | Injection | SQLAlchemy parameterized queries only. Strict Pydantic schemas (`extra="forbid"`) |
| Browser | XSS / clickjacking | CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. React escaping, no `dangerouslySetInnerHTML` on user data |

## Controls checklist
- [ ] CORS allowlist from `CORS_ORIGINS`
- [ ] Request body limit (64 KB default)
- [ ] Security headers middleware + Caddy headers
- [ ] Rate limiting (Redis; in-memory fallback for single-instance dev)
- [ ] Structured logs without message bodies, emails or IPs (salted hash only)
- [ ] Secrets only via env. `.env` is gitignored. `.env.example` is documented
- [x] Admin endpoints authenticated, tested for 401/403 (`tests/test_admin.py`)
- [ ] Dependency audit (`pip-audit`, `npm audit`) in CI

## Data collected (also shown on the public privacy page)
| Form | Fields | Retention | Purpose |
|---|---|---|---|
| Contact | name, email, subject, message | Until handled, max 12 months | Replying to the visitor |
| Collaboration | name, email, company (optional), project type, budget range (optional), timeline, message | Same | Evaluating the request |
| Feedback | rating (optional), message, email (optional) | Same | Improving the site |
| Analytics | path + day aggregated counts | Indefinite (no personal data) | Understanding which pages are useful |
| MIRA | Messages are **not stored** by default. Rate-limit counters use a salted hash of the IP, expiring in ≤ 24 h | — | Abuse prevention |

No cookies are set for tracking. Theme and language preferences are stored in `localStorage`.
