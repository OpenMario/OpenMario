import type { MeiliSearch } from 'meilisearch';
import { meiliSectionsIdx, isPlaceholderInstructor } from '@openmario/db';
import { db } from '../db';
import { isActiveTerm } from '../constants';
import { waitForTask } from '../lib/tasks';
import type { SectionDocument } from '@/types';

const BATCH_SIZE = 1000;

function toSectionDocument(
   row: typeof meiliSectionsIdx.$inferSelect
): SectionDocument {
   const instructors = (row.instructors ?? []).filter(
      (inst) => !isPlaceholderInstructor(inst.name)
   );

   return {
      id: `${row.term}_${row.crn}`,
      ...row,
      instructors,
      credits: row.credits != null ? Number(row.credits) : null
   };
}

export default async function seedSections(
   meilisearch: MeiliSearch,
   indexName: string
): Promise<SectionDocument[]> {
   console.log(`[sections] Refreshing meili_sections_m_idx…`);
   await db.refreshMaterializedView(meiliSectionsIdx);

   const allRows = await db.select().from(meiliSectionsIdx);
   const rows = allRows.filter(row => isActiveTerm(row.term));
   const documents = rows.map(toSectionDocument);

   console.log(
      `[sections] Indexing ${documents.length} active-year sections ` +
         `(skipped ${allRows.length - rows.length} from other years)`
   );

   const index = meilisearch.index<SectionDocument>(indexName);

   for (let i = 0; i < documents.length; i += BATCH_SIZE) {
      const batch = documents.slice(i, i + BATCH_SIZE);
      const task = await index.addDocuments(batch);
      await waitForTask(meilisearch, task.taskUid);
      console.log(
         `[sections] Batch ${Math.floor(i / BATCH_SIZE) + 1} / ${Math.ceil(documents.length / BATCH_SIZE)}`
      );
   }

   console.log(`[sections] Done (${documents.length} documents).`);

   return documents;
}
