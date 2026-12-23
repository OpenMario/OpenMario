/**
 * Prepares Postgres and Meilisearch for the production stack.
 * Runs on every `docker compose up`; a no-op once the stack is populated.
 *
 *   docker compose run --rm init                      same as on startup
 *   docker compose run --rm -e RESEED=1 init          rebuild search from Postgres
 *
 * The existing public schema is never modified: drizzle-kit push can drop columns, so
 * schema changes on a live database stay a deliberate, manual step.
 */
import { $, SQL } from 'bun';

const { DATABASE_URL, MEILI_HOST, MEILI_MASTER_KEY, RESEED } = process.env;

const INDEXES = [
   'companies',
   'professors',
   'sections',
   'courses',
   'submissions',
   'positions',
   'locations'
];

const sql = new SQL(DATABASE_URL!);
const [{ count }] = await sql`
   select count(*)::int as count from information_schema.tables
   where table_schema = 'public' and table_type = 'BASE TABLE'`;

if (count === 0) {
   console.log('Empty database: creating schema');
   // The migration history can't bootstrap an empty database (0000 is an
   // introspection snapshot), so build it from the Drizzle schema.
   await $`bunx drizzle-kit push --force`.cwd('/app');
   // Saving a salary refreshes this view concurrently, which needs the unique
   // index that only the migration creates.
   await sql.unsafe(
      await Bun.file(
         '/app/packages/db/drizzle/migrations/0002_recreate_submissions_m_view.sql'
      ).text()
   );
} else {
   console.log(`Database already has ${count} tables: leaving schema alone`);
}

await sql.close();

const missing: string[] = [];
for (const index of INDEXES) {
   const res = await fetch(`${MEILI_HOST}/indexes/${index}/stats`, {
      headers: { Authorization: `Bearer ${MEILI_MASTER_KEY}` }
   });
   if (res.status === 404) missing.push(index);
   else if (!res.ok) throw new Error(`Meilisearch returned ${res.status}`);
   // An empty index means the stack first booted before data was restored.
   else if ((await res.json()).numberOfDocuments === 0) missing.push(index);
}

for (const index of RESEED ? INDEXES : missing) {
   await $`bun run search_index/index.ts ${index}`.cwd(
      '/app/packages/meilisearch'
   );
}

console.log('Stack ready');
