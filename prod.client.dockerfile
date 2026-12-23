# syntax=docker/dockerfile:1
#
# Production image for @openmario/client: static Vite build served by Caddy,
# which also proxies /api and /meili to the other compose services.
#
# VITE_* values are baked into the JS bundle, so changing PUBLIC_URL requires
# a rebuild (`docker compose up -d --build`).

############################################
# 1) Install deps for the client graph only
############################################
FROM oven/bun:1.4-alpine AS deps
WORKDIR /app

# Manifests first for better layer caching. Extra workspace package.json
# files are required so --frozen-lockfile can validate bun.lock on Bun 1.4.
COPY package.json bun.lock ./
COPY apps/server/package.json ./apps/server/
COPY apps/client/package.json ./apps/client/
COPY apps/mcp/package.json ./apps/mcp/
COPY apps/scraper/package.json ./apps/scraper/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/db/package.json ./packages/db/
COPY packages/meilisearch/package.json ./packages/meilisearch/
COPY packages/scraper/package.json ./packages/scraper/

RUN bun install --frozen-lockfile \
	--filter '@openmario/client' \
	--filter './'

############################################
# 2) Build the static bundle
############################################
FROM deps AS build
WORKDIR /app

COPY tsconfig.json ./
COPY apps/client ./apps/client
COPY packages/contracts ./packages/contracts
COPY packages/db ./packages/db
COPY packages/meilisearch ./packages/meilisearch

ARG VITE_SERVER_URL
ARG VITE_MEILI_HOST
ARG VITE_APP_TITLE
ARG VITE_DISCORD_WEBHOOK
ENV NODE_ENV=production \
	VITE_SERVER_URL=$VITE_SERVER_URL \
	VITE_MEILI_HOST=$VITE_MEILI_HOST \
	VITE_APP_TITLE=$VITE_APP_TITLE \
	VITE_DISCORD_WEBHOOK=$VITE_DISCORD_WEBHOOK

# Only bundles; type-checking stays in `bun run client:build`.
RUN cd apps/client && bun run --bun vite build

############################################
# 3) Runtime — static files + Caddy
############################################
FROM caddy:2-alpine AS production-client

COPY apps/client/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/client/dist /srv

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
	CMD wget -qO- http://127.0.0.1:3000/health || exit 1
