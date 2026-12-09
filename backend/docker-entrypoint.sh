#!/bin/sh
set -e
# Apply database migrations before serving (idempotent).
alembic upgrade head
# Seed once, before the workers start, so they never race on a fresh database.
# --sync makes content/*.json the source of truth on every deploy.
python -m app.db.seed --sync
export SEED_ON_STARTUP=false
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"   --proxy-headers --forwarded-allow-ips="${FORWARDED_ALLOW_IPS:-*}"   --workers "${WEB_CONCURRENCY:-2}" --no-server-header
