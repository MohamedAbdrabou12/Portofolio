# Deployment

> Status: the Docker stack is complete and verified in CI on every pull request (build, health checks,
> TLS proxy, reads, a database write, MIRA, admin auth, migrations at head, data surviving a restart).
> **Live for free** at https://mohamed-ai.pages.dev (Cloudflare Pages + Vercel + Neon + Resend, no card):
> see [Free hosting](#free-hosting). The Compose stack below remains the self-hosted option.

## Topology
```
Internet ─► Caddy (80/443, automatic HTTPS, security headers, CSP)
              ├─ /api/*  ─► backend  (uvicorn, 2 workers, FastAPI)  ─► postgres (volume pgdata)
              │                                                       └► redis (rate limits, cache)
              └─ /*      ─► frontend (nginx, static SPA build)
```
Only Caddy publishes ports. Every service has a health check, and Caddy starts only after the frontend
and backend report healthy. The backend container applies migrations and syncs `content/*.json` on
every start (`backend/docker-entrypoint.sh`), so a deploy is always `build → up`.

## What CI verifies on every pull request
The `docker-stack` job in `.github/workflows/ci.yml` builds every image with throwaway secrets, starts
the stack with `--wait`, and then, through the HTTPS proxy:
- `/api/health` is `ok`; projects are served from PostgreSQL; the SPA shell, a deep link, `robots.txt`
  and `og.jpg` are served; the CSP header is present;
- the admin API returns `401` without a session; MIRA answers in offline mode;
- a contact submission is **stored** (numeric id returned);
- `alembic check` passes inside the backend container (schema at head);
- after `docker compose down` and `up` again, the stored submission is still there (the `pgdata`
  volume persists) and the API serves projects again.

## Prerequisites (owner decisions)
1. **A server** that runs Docker: a small Linux VPS with 1–2 GB RAM is enough. Compare current
   prices before choosing; see "Hosting options" below. **Needs approval: monthly cost.**
2. **A domain** with an `A` record (and `AAAA` for IPv6) pointing at the server. **Needs approval:
   yearly cost.**
3. Ports 80 and 443 open to the internet (Caddy needs 80 for the certificate challenge).

## First deployment
On the server (Ubuntu shown; any Linux with Docker Engine and the Compose plugin works):
```bash
# 1. Docker Engine + Compose plugin (official convenience script; review it first if you prefer)
curl -fsSL https://get.docker.com | sh

# 2. Code
git clone https://github.com/MohamedAbdrabou12/Portofolio.git && cd Portofolio

# 3. Configuration: never commit this file
cp .env.example .env
python3 -c "import secrets; print(secrets.token_urlsafe(32))"   # POSTGRES_PASSWORD
python3 -c "import secrets; print(secrets.token_urlsafe(48))"   # JWT_SECRET
python3 -c "import secrets; print(secrets.token_urlsafe(48))"   # IP_HASH_SALT
nano .env   # set DOMAIN, SITE_URL=https://<domain>, the three secrets, and (optional) email below
chmod 600 .env

# 4. Build and start (first build takes a few minutes)
docker compose up -d --build --wait

# 5. Create your admin account (hidden password prompt; never an env variable)
docker compose exec backend python -m app.modules.admin.cli create-admin --email you@example.com
```

### Environment variables (root `.env`)
| Variable | Required | Purpose |
|---|---|---|
| `DOMAIN` | yes | Hostname Caddy serves and gets a certificate for (`localhost` for a local trial) |
| `SITE_URL` | yes for production | `https://<domain>`: canonical URLs, sitemap, Open Graph tags, links in emails |
| `POSTGRES_PASSWORD`, `JWT_SECRET`, `IP_HASH_SALT` | yes | Random secrets (commands above); the stack refuses to start without them |
| `POSTGRES_USER`, `POSTGRES_DB` | no | Default `mohamed_ai` |
| `HTTP_PORT`, `HTTPS_PORT` | no | Host ports, default 80/443 |
| `EMAIL_PROVIDER` + SMTP/Resend settings | no | See "Email notifications"; `disabled` queues notifications |
| `LLM_PROVIDER` | no | `offline` (default, free). `anthropic` needs `ANTHROPIC_API_KEY` and is optional |

## Verify a deployment
```bash
docker compose ps                                   # every service "healthy"
curl -fsS https://<domain>/api/health               # {"status":"ok",...}
curl -fsS https://<domain>/api/v1/projects | head -c 200
curl -sI https://<domain>/ | grep -i strict-transport-security
```
Then in a browser: the home page in EN and AR, a case study, MIRA, the contact form (a real
message), and `/admin` (sign in, the message is in the inbox).

## Updates and rollback
```bash
git pull && docker compose up -d --build --wait     # migrations + content sync run on start
docker compose logs -f --tail=100 backend           # watch the start
```
Rollback: `git checkout <previous-tag-or-commit> && docker compose up -d --build --wait`. Migrations
are additive so far; before downgrading across a migration, take a backup and run
`docker compose exec backend alembic downgrade <revision>`.

## Backups and restore
The database is the only state worth keeping (submissions, notes, admin users). Content lives in Git.
```bash
# Backup (daily cron example: 0 3 * * * cd /path/Portofolio && ./backup.sh)
docker compose exec -T postgres pg_dump -U mohamed_ai -d mohamed_ai -Fc > backup-$(date +%F).dump
# Copy it off the server (another machine or object storage); a backup on the same disk is not a backup.

# Restore into a running stack
docker compose exec -T postgres pg_restore -U mohamed_ai -d mohamed_ai --clean --if-exists < backup-YYYY-MM-DD.dump
```
Test a restore once after the first deployment. `docker compose down -v` deletes the volume and
**all data**: never use `-v` in production.

## Security checklist
- `.env` is `chmod 600`, never committed; secrets are random and unique to this server.
- Only 80/443 are open (`ufw allow 80,443/tcp` plus SSH). PostgreSQL and Redis have no host ports.
- Caddy sends HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy and removes
  the `Server` header. The API adds its own headers and a strict CSP for JSON responses.
- Admin: HttpOnly + Secure + SameSite=Strict cookie, CSRF token on changes, login rate limit
  (5 failures, then `429`), sessions revocable with "Sign out everywhere".
- Keep the server patched (`unattended-upgrades`) and rebuild images monthly for base-image fixes.

## Admin dashboard
- Create the first admin as shown above. `set-password` and `list-admins` work the same way. Locally:
  `cd backend; .venv\Scripts\python -m app.modules.admin.cli …`.
- Sign in at `/admin`. The cookie is `Secure`, so production must be served over HTTPS (Caddy does this).
  Browsers accept it on `http://localhost`; `ADMIN_COOKIE_SECURE=false` exists only for dev over plain
  HTTP on another hostname and is rejected in production.

## Email notifications
**Gmail (recommended, P004 §1), locally:** `pwsh -File backend/scripts/set-email-credentials.ps1`
(hidden input for the Gmail App Password; writes the SMTP settings below to `backend/.env`), then
`cd backend; .venv\Scripts\python -m app.modules.notifications.cli test-email --verify`. With
`--verify` the CLI also checks over IMAP (read-only) that the message arrived in the inbox. The CLI
also has `status` (notifications by status) and `dispatch` (deliver due notifications once).

Set in the root `.env` (Docker) or `backend/.env` (local):
- `EMAIL_PROVIDER=smtp` with `SMTP_HOST`, `SMTP_PORT` (587 STARTTLS, or 465 with `SMTP_SSL=true`),
  `SMTP_USERNAME`, `SMTP_PASSWORD` and `EMAIL_FROM`. For Gmail, use an App Password (Google account
  → Security → 2-Step Verification → App passwords), never the account password.
- or `EMAIL_PROVIDER=resend` with `RESEND_API_KEY` and an `EMAIL_FROM` on a domain verified in Resend.
- `NOTIFY_EMAIL_TO` (default: the owner's public address) and `SITE_URL` (for the dashboard link).
- The app refuses to start if a provider is selected without its credentials. While
  `EMAIL_PROVIDER=disabled`, notifications queue as `pending` and are sent once a provider is configured.
- On the server: `docker compose exec backend python -m app.modules.notifications.cli test-email`.
- Delivery is **not** claimed to work until a real message has arrived.

## SEO configuration
- `SITE_URL` (passed to the frontend build as `VITE_SITE_URL`): when set, the build emits `sitemap.xml`
  (static routes + every project in `content/projects.json`), adds the `Sitemap:` line to `robots.txt`,
  and injects default Open Graph tags into `index.html` (social scrapers do not run JavaScript).
- When it is empty, only `robots.txt` is emitted and canonical/OG URLs use the request origin.
- After the first deploy, submit the sitemap in Google Search Console (free).
- The OG image `frontend/public/og.jpg` is generated by `npm run og` (sharp, from the approved headshot).

## Local development database
The owner's native PostgreSQL 17 (Windows service `postgresql-x64-17`, binaries in `E:\PostgreSql\bin`)
is the **local development** database (ADR-014). The Docker stack keeps its own `postgres` container.
1. `pwsh -File backend/scripts/set-db-password.ps1`: hidden password prompt, which writes the
   `DATABASE_*` settings to the git-ignored `backend/.env`.
2. `cd backend; .venv\Scripts\python -m app.db.provision` creates `Portofoilo` if it is missing
   (`--check` only reports).
3. `.venv\Scripts\python -m alembic upgrade head`, then start the API.

## Free hosting

**Live since 2026-12-09** (P007–P009, ADR-018 and ADR-019). Everything runs on free plans with no card.

| Part | Service | Address / id |
|---|---|---|
| Website + `/api` proxy | Cloudflare Pages (classic, Direct Upload) | **https://mohamed-ai.pages.dev** (project `mohamed-ai`) |
| API | Vercel Hobby, Python Function, region `fra1` | https://mohamed-ai-api-peach.vercel.app (project `mohamed-ai-api`), reachable only through the proxy |
| Database | Neon Free, AWS Frankfurt, Postgres 17 | project `mohamed-ai` (`damp-star-95324927`), database `mohamed_ai`, direct endpoint |
| Email | Resend Free, sending-only key | sender `onboarding@resend.dev` → `mohamedabdrabou840@gmail.com` |
| Keep-alive | GitHub Actions cron (`keep-alive`) | repo variable `SITE_URL` |

```
Visitor ──HTTPS──> Cloudflare Pages (static site, _headers CSP/HSTS)
                     └─ /api/* Pages Function ──X-Proxy-Secret, X-Client-IP──> Vercel (FastAPI)
                                                                               ├─ Neon (Postgres)
                                                                               └─ Resend (HTTPS API)
GitHub Actions ──every 10 min──> https://mohamed-ai.pages.dev/api/live   (no database query)
```

**Why Vercel for the API.** Render needs a card to create services (its API returned 402, so it was
dropped). Hugging Face Spaces blocks outbound port 5432, so it cannot reach Neon. Vercel runs FastAPI
natively, needs no card on Hobby, and gives HTTPS, environment variables and runtime logs. Its Hobby plan
is for personal, non-commercial use, which a personal portfolio is. Overages are never billed; the account
is paused instead.

**Serverless adjustments (ADR-019).**
- `NOTIFICATION_INLINE=true` and `NOTIFICATION_DISPATCHER=false`: a submission delivers due email inside
  its own request, bounded at 8 s. A failure never fails the visitor's request; it stays pending and is
  retried on the next submission or the admin's *retry* button.
- `SEED_ON_STARTUP=false`: migrations and the content sync run from this machine (below), not at cold start.
- `backend/scripts/build_vercel.py` assembles `backend/.vercel-build/` (API code, MIRA knowledge, `content/`,
  and a `pyproject.toml` with `tool.vercel.entrypoint = "app.main:app"`, `framework: fastapi`, region `fra1`).
- Rate limits use the in-memory store per function instance, which is weaker than Redis but needs no extra service.

**Production configuration** (values live only in the dashboards, set from files and the Neon CLI
without being printed).
- Vercel: `ENVIRONMENT=production`, `DATABASE_URL` (Neon direct URL, normalised to asyncpg),
  `JWT_SECRET`, `IP_HASH_SALT`, `PROXY_SECRET`, `RESEND_API_KEY` (all *sensitive*), `EMAIL_PROVIDER=resend`,
  `EMAIL_FROM`, `NOTIFY_EMAIL_TO`, `NOTIFICATION_INLINE=true`, `NOTIFICATION_DISPATCHER=false`,
  `SEED_ON_STARTUP=false`, `LLM_PROVIDER=offline`, `SITE_URL` and `CORS_ORIGINS` = the Pages URL.
- Pages (encrypted): `API_ORIGIN` = the Vercel URL, `PROXY_SECRET` (same value as Vercel's).

**Redeploy** (from an up-to-date `main`; the CLIs signed in once with `npx vercel login` / `npx wrangler login`):
```powershell
pwsh -File infra/deploy-free.ps1              # API + site, then prints live health
pwsh -File infra/deploy-free.ps1 -Only site   # frontend only
```
Neither service deploys automatically on push: both were created from the CLI, and continuous deploys
would need long-lived API tokens stored as GitHub secrets. Run the script after merging.

**Database tasks from this machine** (the Neon CLI supplies the URL; nothing is typed or printed):
```powershell
pwsh -File backend/scripts/remote-admin.ps1 -Command list-admins -NeonProject damp-star-95324927   # also runs migrations
pwsh -File backend/scripts/remote-admin.ps1 -Command set-password -Email mohamedabdrabou840@gmail.com -NeonProject damp-star-95324927
```
Content edits: `DATABASE_URL="$(neon connection-string main --project-id damp-star-95324927 --database-name mohamed_ai --role-name mohamed_ai_owner)" backend/.venv/Scripts/python -m app.db.seed --sync`.

**Verified on 2026-12-09.**
- `/api/live` and `/api/health` (`database: ok`) answer through the proxy. A direct call to the Vercel API
  returns 403, and admin routes return 401 without a session, with a forged cookie, a wrong password or an
  unknown email.
- MIRA answers in English and Arabic, including page context.
- The contact form returns 422 on invalid input. A valid message was stored, and its notification was
  `sent` through Resend inside the request.
- Visitor audit against production: **0 problems** (13 routes × EN/AR × dark/light × desktop/mobile).
  Playwright journeys against production: **10 passed**.
- Security headers, `robots.txt`, `sitemap.xml` (18 URLs) and immutable asset caching are in place.

**Free-plan limits.**
| Service | Limit that matters | Effect here |
|---|---|---|
| Vercel Hobby | Personal use; function invocations and duration quotas; paused (never billed) if exceeded | Far above portfolio traffic |
| Neon Free | 0.5 GB storage, monthly compute hours, scales to zero | `/api/live` never wakes it |
| Resend Free | 100/day, 3,000/month; only the account's own address without a verified domain | The only recipient is the owner |
| Cloudflare Pages | 500 builds/month, 100,000 Function requests/day | Far above expected traffic |
| GitHub Actions | Cron may run late; pauses after 60 days without repo activity | Push anything or re-enable it |

A custom domain is optional and the only part that costs money. Pages, Vercel and Resend all accept one
later without code changes. With a verified domain, Resend can also send from it.

## Hosting options (paid, owner decision)
| Option | Fit | Notes |
|---|---|---|
| Small Linux VPS + Docker Compose | Best fit: runs this exact stack, including Postgres and Redis | Lowest monthly cost of the three; compare current prices |
| Managed containers (Fly.io, Render, Railway) | Good | Check persistent volumes and the price of managed Postgres and Redis |
| Static frontend host + separate API host | Possible | Splits deploys; needs CORS and two configurations |
