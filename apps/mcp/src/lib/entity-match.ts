/** Pure name matching — no database access, so it can be tested directly. */

export type Named = { id: string; name: string };

export type MatchResult<T extends Named> =
   | { status: 'matched'; match: T }
   | { status: 'unmatched'; candidates: T[] };

const LEGAL_SUFFIX =
   /\s(incorporated|inc|llc|llp|lp|ltd|limited|corporation|corp|company|co)$/;

export function normalizeName(name: string): string {
   return name
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’.]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
}

export function normalizeCompany(name: string): string {
   let out = normalizeName(name);
   while (LEGAL_SUFFIX.test(out)) out = out.replace(LEGAL_SUFFIX, '');
   return out;
}

/** Many titles repeat the employer ("Comcast Software Engineer Co-op"). */
export const positionNormalizer = (companyName: string) => {
   const own = new Set(normalizeCompany(companyName).split(' '));
   return (name: string) => {
      const full = normalizeName(name);
      const rest = full
         .split(' ')
         .filter(w => !own.has(w))
         .join(' ');
      return rest || full;
   };
};

/**
 * Only accepts a match that is unambiguous after normalization. Anything
 * fuzzier is returned as candidates for the student to pick from.
 */
export function pickMatch<T extends Named>(
   query: string,
   rows: T[],
   normalize: (name: string) => string = normalizeName
): MatchResult<T> {
   const exact = rows.filter(r => r.name === query.trim());
   if (exact.length === 1) return { status: 'matched', match: exact[0]! };

   const q = normalize(query);
   const same = q ? rows.filter(r => normalize(r.name) === q) : [];
   if (same.length === 1) return { status: 'matched', match: same[0]! };

   return {
      status: 'unmatched',
      candidates: (same.length > 1 ? same : rows).slice(0, 5)
   };
}
