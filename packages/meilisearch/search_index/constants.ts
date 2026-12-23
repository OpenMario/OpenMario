/** Academic year currently indexed in Meilisearch for course search. */
export const ACTIVE_YEAR = 2026;

/** Drexel term IDs for the active academic year. */
export const ACTIVE_TERMS = ['202615', '202625', '202635'] as const;

export const ACTIVE_TERM_NUMBERS = ACTIVE_TERMS.map(Number);

export function isActiveTerm(term: string): boolean {
   return (ACTIVE_TERMS as readonly string[]).includes(term);
}
