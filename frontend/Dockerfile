# Build context: repository root (the frontend bundles /content as fallback data).
FROM node:22-alpine AS build
WORKDIR /srv/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY content/ /srv/content/
# The prompt explorer bundles the verbatim owner prompts (public, reviewed for private data).
COPY docs/prompts/ /srv/docs/prompts/
COPY frontend/ ./
# Public site origin (e.g. https://example.com). Empty: no sitemap; URLs use the request origin.
ARG VITE_SITE_URL=
ENV VITE_SITE_URL=${VITE_SITE_URL}
RUN npm run build

FROM nginx:1.29-alpine AS runtime
COPY infra/nginx/frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=build /srv/frontend/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz || exit 1
