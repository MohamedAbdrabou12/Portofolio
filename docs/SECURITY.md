# Security and Privacy

## Threat model (summary)
| Asset | Threat | Control |
|---|---|---|
| Owner private data | Leakage through the site or NOVA | Private data never enters the repo, DB or knowledge base. References stay outside the repo |
| LLM budget | Abuse / cost exhaustion | Per-client rate limit, global daily budget, input size cap, history trimming |
| NOVA | Prompt injection → unwanted actions | Tools only *propose* allowlisted actions. Side effects need a user click. No file, env or shell access |
| Forms | Spam / flooding | Rate limit, honeypot field, minimum fill time, size limits, Pydantic validation |
| Admin API | Unauthorized access | JWT (short-lived), bcrypt hashes, admin routes isolated under `/api/v1/admin` |
| API | Injection | SQLAlchemy parameterized queries only. Strict Pydantic schemas (`extra="forbid"`) |
| Browser | XSS / clickjacking | CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. React escaping, no `dangerouslySetInnerHTML` on user data |

## Controls checklist
- [ ] CORS allowlist from `CORS_ORIGINS`
- [ ] Request body limit (64 KB default)
- [ ] Security headers middleware + Caddy headers
- [ ] Rate limiting (Redis; in-memory fallback for single-instance dev)
- [ ] Structured logs without message bodies, emails or IPs (salted hash only)
- [ ] Secrets only via env. `.env` is gitignored. `.env.example` is documented
- [ ] Admin endpoints authenticated, tested for 401/403
- [ ] Dependency audit (`pip-audit`, `npm audit`) in CI

## Data collected (also shown on the public privacy page)
| Form | Fields | Retention | Purpose |
|---|---|---|---|
| Contact | name, email, subject, message | Until handled, max 12 months | Replying to the visitor |
| Collaboration | name, email, company (optional), project type, budget range (optional), timeline, message | Same | Evaluating the request |
| Feedback | rating (optional), message, email (optional) | Same | Improving the site |
| Analytics | path + day aggregated counts | Indefinite (no personal data) | Understanding which pages are useful |
| NOVA | Messages are **not stored** by default. Rate-limit counters use a salted hash of the IP, expiring in ≤ 24 h | — | Abuse prevention |

No cookies are set for tracking. Theme and language preferences are stored in `localStorage`.
