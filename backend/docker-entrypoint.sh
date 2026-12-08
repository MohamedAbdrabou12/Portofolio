#!/bin/sh
set -e
# Apply database migrations before serving (idempotent).
alembic upgrade head
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 \
  --proxy-headers --forwarded-allow-ips="${FORWARDED_ALLOW_IPS:-*}" \
  --workers "${WEB_CONCURRENCY:-2}" --no-server-header
