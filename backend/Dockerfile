# Build context: repository root (the backend seeds data from /content).
FROM python:3.12-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /srv/backend

FROM base AS deps
COPY backend/requirements.txt .
RUN pip install --prefix=/install -r requirements.txt

FROM base AS runtime
RUN groupadd --system app && useradd --system --gid app --home /srv app
COPY --from=deps /install /usr/local
COPY backend/ /srv/backend/
COPY content/ /srv/content/
RUN chmod +x /srv/backend/docker-entrypoint.sh && chown -R app:app /srv
USER app
ENV CONTENT_DIR=/srv/content ENVIRONMENT=production
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:%s/api/health' % __import__('os').environ.get('PORT', '8000'), timeout=4).status==200 else 1)"
ENTRYPOINT ["/srv/backend/docker-entrypoint.sh"]
