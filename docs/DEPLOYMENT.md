# Deployment

> Status: the Docker stack is complete and verified in CI on every pull request (build, health checks,
> TLS proxy, reads, a database write, MIRA, admin auth, migrations at head, data surviving a restart).
> A **free** deployment (Cloudflare Pages + Render + Neon + Resend, no card) is prepared: see
> [Free hosting](#free-hosting). It needs the owner's one-time sign-ups. Until then nothing is live.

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

The no-cost deployment (P007, ADR-018). Every service below has a free plan that needs **no
card**: sign in to each with your GitHub account. Secrets go **only** into the dashboards, never into chat,
Git or this document.

```
Visitor ──HTTPS──> Cloudflare Pages (static site + _headers)
                     └─ /api/* Pages Function ──X-Proxy-Secret, X-Client-IP──> Render (FastAPI, Docker)
                                                                               ├─ Neon (Postgres)
                                                                               └─ Resend (email API)
GitHub Actions keep-alive ──every 10 min──> https://<site>/api/live   (no database query)
```

Pick the Pages project name first (below: `mohamed-ai`). The site will be `https://mohamed-ai.pages.dev`.
If the name is taken, use your own name in every step.

### 1. Database: Neon
1. <https://neon.tech> → sign up with GitHub → **New project**: Postgres 17, region **AWS Europe Central 1
   (Frankfurt)** (same region as the API).
2. **Connect** → turn **Connection pooling off** (the direct host, without `-pooler`) → copy the connection
   string. It looks like `postgresql://user:…@ep-….eu-central-1.aws.neon.tech/neondb?sslmode=require`.
   The backend accepts it unchanged.

### 2. Email: Resend
1. <https://resend.com> → sign up **with mohamedabdrabou840@gmail.com** (without a verified domain,
   Resend only delivers to the account's own address, which is the notification inbox).
2. **API Keys** → create a key with *Sending access* → copy it.

### 3. API: Render
1. <https://render.com> → sign up with GitHub → **New → Blueprint** → choose this repository. Render reads
   `render.yaml` and asks for the values marked `sync: false`:
   - `DATABASE_URL`: the Neon string from step 1
   - `SITE_URL` and `CORS_ORIGINS`: `https://mohamed-ai.pages.dev`
   - `RESEND_API_KEY`: the key from step 2
2. **Apply.** The first build takes a few minutes. Migrations and the content seed run on start.
3. Note the service URL (`https://mohamed-ai-api.onrender.com` or similar). In **Environment**, reveal
   and copy the generated `PROXY_SECRET`.
4. If Render asks for a card at the Blueprint step, use **New → Web Service** instead: Docker, *Free*
   instance, Dockerfile path `./backend/Dockerfile`, build context `.`, health check path `/api/live`.
   Then add the variables from `render.yaml` by hand. For the three `generateValue` keys, use long random
   strings, e.g. `python -c "import secrets; print(secrets.token_urlsafe(48))"`.

Check it: `https://<render-url>/api/live` returns `{"status":"ok"}`, and `/api/v1/profile` returns **403**.
The 403 is correct: only the Pages proxy may call it.

### 4. Website: Cloudflare Pages
1. <https://dash.cloudflare.com> → sign up → **Workers & Pages → Create → Pages → Connect to Git** →
   this repository, production branch `main`.
2. Build settings: framework preset *None*, root directory **`frontend`**, build command
   **`npm run build`**, output directory **`dist`**.
3. Variables (**Settings → Variables and Secrets**, production):
   - `NODE_VERSION` = `22` and `VITE_SITE_URL` = `https://mohamed-ai.pages.dev` (both used at build time;
     the second emits `sitemap.xml` and canonical URLs)
   - `API_ORIGIN` = the Render URL from step 3
   - `PROXY_SECRET` = the value copied from Render (type **Secret**)
4. Save and deploy (or **Retry deployment** after adding the variables). Every push to `main` redeploys
   both the site and, through `autoDeploy`, the API.

### 5. Keep-alive and admin
1. GitHub → repository **Settings → Secrets and variables → Actions → Variables** → new variable
   `SITE_URL` = `https://mohamed-ai.pages.dev`. The `keep-alive` workflow then pings `/api/live` every
   10 minutes, so visitors don't wait about a minute for a cold start. Without the variable it does nothing.
2. Create your admin account from this machine. Both the Neon string and the password are typed with hidden input:
   `pwsh -File backend/scripts/remote-admin.ps1 -Email mohamedabdrabou840@gmail.com`

### 6. Verify (before calling it deployed)
- `https://mohamed-ai.pages.dev` loads in EN/AR, dark/light. A deep link like `/projects/itkan-academy`
  loads directly.
- `https://mohamed-ai.pages.dev/api/health` → `"database":"ok"`. MIRA answers.
- Send a contact message → it appears in `/admin` → **the email arrives** in Gmail (only then is
  email delivery verified).
- `curl -sI https://mohamed-ai.pages.dev` shows the CSP and HSTS headers from `frontend/public/_headers`.

### Free-plan limits
| Service | Limit that matters | Effect here |
|---|---|---|
| Render | 512 MB RAM, 750 instance-hours/month, sleeps after 15 idle minutes | One service fits; keep-alive avoids cold starts |
| Neon | 0.5 GB storage, monthly compute hours, scales to zero when idle | `/api/live` never queries it; the retry sweep is hourly |
| Resend | 100 emails/day, 3,000/month, own address only without a domain | Far above contact-form volume |
| Cloudflare Pages | 500 builds/month, 100,000 Function requests/day | Far above expected traffic |
| GitHub Actions | Scheduled workflows pause after 60 days without repository activity | Push anything or re-enable the workflow |

A custom domain is optional and is the only part that costs money. Pages and Resend both accept one
later, without code changes.

## Hosting options (paid, owner decision)
| Option | Fit | Notes |
|---|---|---|
| Small Linux VPS + Docker Compose | Best fit: runs this exact stack, including Postgres and Redis | Lowest monthly cost of the three; compare current prices |
| Managed containers (Fly.io, Render, Railway) | Good | Check persistent volumes and the price of managed Postgres and Redis |
| Static frontend host + separate API host | Possible | Splits deploys; needs CORS and two configurations |
