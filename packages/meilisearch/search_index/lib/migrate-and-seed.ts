import type { MeiliSearch } from 'meilisearch';
import { waitForTask } from './tasks';

type IndexConfig = {
   primaryKey: string;
   settings: Record<string, unknown>;
};

export async function migrateAndSeed(
   meilisearch: MeiliSearch,
   index: string,
   configPath: string,
   seeder: (meilisearch: MeiliSearch, index: string) => Promise<object[]>,
   options?: { recreate?: boolean }
) {
   const { default: config } = (await import(configPath, {
      with: { type: 'json' }
   })) as { default: IndexConfig };

   if (options?.recreate) {
      console.log(`[${index}] Recreating index (primary key: ${config.primaryKey})…`);
      try {
         const deleteTask = await meilisearch.deleteIndex(index);
         await waitForTask(meilisearch, deleteTask.taskUid);
      } catch {
         // index may not exist yet
      }
   }

   const createTask = await meilisearch.createIndex(index, {
      primaryKey: config.primaryKey
   });
   await waitForTask(meilisearch, createTask.taskUid, {
      ignoreAlreadyExists: !options?.recreate
   });

   const settingsTask = await meilisearch.index(index).updateSettings(config.settings);
   await waitForTask(meilisearch, settingsTask.taskUid, { timeOutMs: 120_000 });

   // Listed before the seeder reads Postgres, so entries the API adds during the
   // rebuild are never mistaken for deleted ones.
   const existing = await listIds(meilisearch, index, config.primaryKey);
   const documents = await seeder(meilisearch, index);

   if (documents.length === 0 && existing.length > 0) {
      throw new Error(
         `[${index}] Postgres returned no documents: keeping the ${existing.length} already indexed`
      );
   }

   const current = new Set(
      documents.map(doc => String(Reflect.get(doc, config.primaryKey)))
   );
   const stale = existing.filter(id => !current.has(id));
   if (stale.length > 0) {
      const task = await meilisearch.index(index).deleteDocuments(stale);
      await waitForTask(meilisearch, task.taskUid);
   }
   console.log(`[${index}] Removed ${stale.length} stale documents.`);
}

async function listIds(
   meilisearch: MeiliSearch,
   index: string,
   primaryKey: string
): Promise<string[]> {
   const limit = 1000;
   const ids: string[] = [];
   for (let offset = 0; ; offset += limit) {
      const { results } = await meilisearch
         .index(index)
         .getDocuments({ fields: [primaryKey], limit, offset });
      ids.push(...results.map(doc => String(doc[primaryKey])));
      if (results.length < limit) return ids;
   }
}
