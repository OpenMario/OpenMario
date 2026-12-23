<img src="apps/client/public/openmario.png" alt="OpenMario" width="360">

Co-op salaries, employer reviews, courses and professors for Drexel students.
It's free and you don't need an account: [openmario.com](https://openmario.com)

Questions, bugs or ideas: [Discord](https://discord.gg/ENRP6mtcwU) or a GitHub issue.

## What's on the site

- [Salaries](https://openmario.com/salary): what co-ops pay. You can submit your own anonymously.
- [Companies](https://openmario.com/companies): co-op employers, their positions and reviews.
- [Courses](https://openmario.com/courses/explore): search courses and sections.
- [Planner](https://openmario.com/courses/plan): build a schedule and catch time conflicts.
- [Professors](https://openmario.com/professors): ratings and teaching history.
- [MCP server](https://openmario.com/mcp): ask Claude, Cursor or another AI client about the same data.

## Run it locally

You need [Docker](https://docs.docker.com/get-docker/) (running) and [Bun](https://bun.sh) 1.4 or newer.

```bash
git clone https://github.com/OpenMario/OpenMario.git
cd OpenMario
bun run dev:setup
bun run dev
```

The site is at http://localhost:5173 and the API at http://localhost:3000/api.

`dev:setup` creates `.env`, starts Postgres and Meilisearch, installs
dependencies and builds the schema. It won't run against a database that isn't
on localhost.

The database starts empty. There's a sanitized dump (courses, sections,
companies and positions, no user data) in the private
[OpenMario/backup](https://github.com/OpenMario/backup) repo. Ask a maintainer
for access, then:

```bash
gh repo clone OpenMario/backup ../openmario-backup -- --depth 1
bun run dev:setup -- --restore ../openmario-backup/openmario-sanitized-20261024.dump --seed-search
```

`bun run dev:down` stops the services. `bun run dev:reset` also deletes the local data.

## Code layout

TypeScript, in a Bun and Turborepo monorepo.

| Path | Contents |
|------|----------|
| `apps/client` | Frontend: React, Vite, TanStack Router, Chakra UI |
| `apps/server` | API: Bun, Hono, oRPC, better-auth |
| `apps/mcp` | [MCP server](apps/mcp/README.md) |
| `apps/scraper` | Drexel course scraper (needs a Drexel login) |
| `packages/db` | Drizzle schema and migrations |
| `packages/contracts` | API types shared by client and server |
| `packages/meilisearch` | Search indexes and seeding |

Postgres holds the data. Meilisearch is a search index built from it.

## Contributing

Branch off `staging` and open your pull request against `staging`, not `main`.
[CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Deployment

`docker-compose.yml` runs the whole stack:

```bash
cp .env.prod.example .env    # set PUBLIC_URL and the secrets
docker compose up -d --build
```

Point your reverse proxy or tunnel at `HTTP_PORT` (default 3000) for the site
and `MCP_PORT` (default 3100) for MCP. Nothing else is reachable from outside the machine.

| Service | Role |
|---------|------|
| `client` | Caddy: serves the frontend, proxies `/api` to `server` and search to `meilisearch` |
| `server` | API |
| `mcp` | MCP server |
| `postgres` | Database (volume `postgres-data`) |
| `meilisearch` | Search engine (volume `meili-data`) |
| `kestra` | Syncs Postgres to Meilisearch every 5 minutes (volume `kestra-storage`) |
| `init` | Runs once per `up`: creates the schema on an empty database, installs the sync's SQL and fills empty search indexes |

`PUBLIC_URL` is baked into the frontend, so rebuild after changing it. `init`
never alters an existing schema. Apply schema changes yourself before deploying
code that needs them.

### Search sync

[Kestra](https://kestra.io) runs [`search_sync`](kestra/flows/search-sync.yml)
every 5 minutes. Each run builds all search documents in Postgres, compares them
with what was last sent, and sends only the difference, including deletions. The
next run picks up after a failed one. Once a night everything is re-sent.

- **UI:** `http://localhost:8080` on the server, login from `KESTRA_USERNAME` /
  `KESTRA_PASSWORD`. Remotely: `ssh -L 8080:localhost:8080 <server>`. Anyone who
  can log in can run code in the container, so never expose the port publicly.
- **Changing a search document:** update both the seeder in
  `packages/meilisearch/search_index/seeds` and `documents()` in
  [`sync.sql`](packages/meilisearch/search_index/sync.sql). They must match.
- **Changing a flow:** edit the file and redeploy. Edits made in the UI are
  overwritten on the next start.

### Moving existing data in

Restore before the first full `up`, and the search indexes are built from it:

```bash
docker compose up -d --wait postgres
docker compose exec -T postgres sh -c \
  'pg_restore --no-owner --no-privileges --clean --if-exists -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  < openmario.dump
docker compose up -d --build
```

If you restore later, rebuild search with
`docker compose run --rm -e RESEED=1 init`.

## License

[MIT](LICENSE)
