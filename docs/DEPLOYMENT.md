# Deployment

> Status: Phase 1 scaffolding. Hosting is not chosen yet (it needs owner approval for any cost).

## Topology
`Caddy (80/443)` → `frontend` (nginx, static build) and `/api/*` → `backend` (uvicorn) →
`postgres` (volume `pgdata`) + `redis`.

## Planned procedures
- `docker compose up -d --build`
- Migrations: `docker compose run --rm backend alembic upgrade head` (also run automatically on container start)
- Backups: `pg_dump` cron to an off-host location (documented in Phase 8)

## Hosting options (to evaluate in Phase 8 with the owner)
| Option | Fit | Notes |
|---|---|---|
| Small VPS (Hetzner / DigitalOcean / Contabo) + Docker Compose | Best fit: full stack incl. Postgres + Redis | ~US$5–10/month. Needs owner approval |
| Managed containers (Fly.io / Render / Railway) | Good | Verify persistent volumes and pricing for Postgres and Redis before choosing |
| Static frontend (Netlify / Vercel / Cloudflare Pages) + separate API host | Possible | Splits deploys. CORS required |
