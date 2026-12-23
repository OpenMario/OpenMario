# syntax=docker/dockerfile:1
#
# One-shot job run by docker compose before the apps start: creates the schema
# on an empty database and builds missing search indexes. See scripts/stack-init.ts.
FROM oven/bun:1.4-alpine
WORKDIR /app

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
	--filter '@openmario/meilisearch' \
	--filter '@openmario/db' \
	--filter './'

COPY tsconfig.json drizzle.config.ts ./
COPY packages/db ./packages/db
COPY packages/meilisearch ./packages/meilisearch
COPY scripts/stack-init.ts ./packages/meilisearch/stack-init.ts

CMD ["bun", "run", "packages/meilisearch/stack-init.ts"]
