/** Pure offer-comparison logic — no database access, so it can be tested directly. */
import { normalizeCompany, normalizeName } from './entity-match';

export type PayReport = {
   compensation: number;
   position_id: string;
   position_name: string;
   company_id: string;
   company_name: string;
};

export type ReviewSignal = {
   position_id: string;
   year: number;
   rating_overall: number | null;
   would_recommend: boolean | null;
   overtime_required: boolean | null;
   public_transit_available: boolean | null;
   days_per_week: number | null;
   best_features: string | null;
   challenges: string | null;
};

/** Below this, quartiles and percentiles say more about luck than about pay. */
export const MIN_SAMPLE = 5;
/** Federal minimum wage. Lower entries are unpaid roles or typos (one reads $2). */
export const MIN_VALID_HOURLY = 7.25;
/** Co-op pay moves year to year, so old reports would understate the market. */
export const RECENT_YEARS = 3;

const round = (n: number, digits = 2) => Number(n.toFixed(digits));

export function quantile(sorted: number[], q: number): number {
   const at = (sorted.length - 1) * q;
   const low = Math.floor(at);
   const high = Math.ceil(at);
   return sorted[low]! + (sorted[high]! - sorted[low]!) * (at - low);
}

export function summarizePay(values: number[]) {
   if (values.length === 0) return null;
   const sorted = [...values].sort((a, b) => a - b);
   return {
      reports: sorted.length,
      median: round(quantile(sorted, 0.5)),
      lowest: sorted[0]!,
      highest: sorted.at(-1)!,
      ...(sorted.length >= MIN_SAMPLE && {
         middle_half: [
            round(quantile(sorted, 0.25)),
            round(quantile(sorted, 0.75))
         ] as [number, number]
      })
   };
}

const STEMS: [RegExp, string][] = [
   [/^engineer.*/, 'engineer'],
   [/^develop.*/, 'develop'],
   [/^analy.*/, 'analy'],
   [/^account.*/, 'account'],
   [/^market.*/, 'market'],
   [/^financ.*/, 'financ'],
   [/^research.*/, 'research'],
   [/^manag.*/, 'manag'],
   [/^design.*/, 'design'],
   [/^electric.*/, 'electric'],
   [/^mechanic.*/, 'mechanic']
];

/** Words that appear across unrelated fields, so sharing one is not a match. */
const GENERIC = new Set(
   (
      'engineer develop analy manag assistant associate specialist technician ' +
      'coordinator administrator lead senior junior entry level staff team member ' +
      'co op coop ops intern interns internship student trainee program position role ' +
      'job part full time hourly summer fall winter spring month months global general ' +
      'and or of the for in to at with a an i ii iii r d us usa new pa nj ny de ' +
      'philadelphia remote hybrid onsite corporate group department'
   ).split(' ')
);

export function roleKeywords(position: string, companyName = ''): Set<string> {
   const own = new Set(normalizeCompany(companyName).split(' '));
   return new Set(
      normalizeName(position)
         .split(' ')
         .filter(w => w && !/\d/.test(w) && !own.has(w))
         .map(w => STEMS.find(([re]) => re.test(w))?.[1] ?? w)
         .filter(w => !GENERIC.has(w))
   );
}

/** Similar when the shorter title shares at least half its field-specific words. */
export function isSimilarRole(a: Set<string>, b: Set<string>): boolean {
   if (a.size === 0 || b.size === 0) return false;
   const shared = [...a].filter(w => b.has(w)).length;
   return shared / Math.min(a.size, b.size) >= 0.5;
}

export type Cohort =
   | 'this_position'
   | 'this_company'
   | 'similar_roles'
   | 'all_coops';

const COHORT_LABEL: Record<Cohort, string> = {
   this_position: 'this exact position',
   this_company: 'this company',
   similar_roles: 'similar roles at any company',
   all_coops: 'all Drexel co-ops'
};

const pctBelow = (values: number[], pay: number) =>
   Math.round(
      (100 *
         (values.filter(v => v < pay).length +
            values.filter(v => v === pay).length / 2)) /
         values.length
   );

const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function comparePay(
   offer: {
      pay: number;
      position: string;
      company: string;
      company_id?: string | undefined;
      position_id?: string | undefined;
   },
   reports: PayReport[]
) {
   const valid = reports.filter(r => r.compensation >= MIN_VALID_HOURLY);
   const keywords = roleKeywords(offer.position, offer.company);
   const groups: Record<Cohort, PayReport[]> = {
      this_position: valid.filter(r => r.position_id === offer.position_id),
      this_company: valid.filter(r => r.company_id === offer.company_id),
      similar_roles: valid.filter(r =>
         isSimilarRole(keywords, roleKeywords(r.position_name, r.company_name))
      ),
      all_coops: valid
   };

   const cohorts = (Object.keys(groups) as Cohort[]).flatMap(cohort => {
      const values = groups[cohort].map(r => r.compensation);
      const stats = summarizePay(values);
      if (!stats) return [];
      return [
         {
            compared_with: COHORT_LABEL[cohort],
            cohort,
            ...stats,
            offer_vs_median: round(offer.pay - stats.median),
            ...(values.length >= MIN_SAMPLE && {
               higher_than_pct: pctBelow(values, offer.pay)
            }),
            ...(cohort === 'similar_roles' && {
               example_roles: [
                  ...new Set(groups.similar_roles.map(r => r.position_name))
               ].slice(0, 5)
            })
         }
      ];
   });

   const main = cohorts.find(c => c.middle_half);
   if (!main?.middle_half) {
      return {
         verdict: 'not_enough_data' as const,
         summary: `There are too few recent pay reports (fewer than ${MIN_SAMPLE}) to judge this offer.`,
         cohorts
      };
   }

   const [low, high] = main.middle_half;
   const verdict =
      offer.pay < low
         ? ('below_typical' as const)
         : offer.pay > high
           ? ('above_typical' as const)
           : ('typical' as const);
   const position =
      verdict === 'typical'
         ? 'within the typical range'
         : verdict === 'above_typical'
           ? 'above the typical range'
           : 'below the typical range';

   return {
      verdict,
      summary: `${usd(offer.pay)}/hr is ${position} for ${main.compared_with}: median ${usd(main.median)}, middle half ${usd(low)}–${usd(high)}, based on ${main.reports} reports.`,
      cohorts
   };
}

function share(values: (boolean | null)[]) {
   const known = values.filter(v => v != null);
   if (known.length === 0) return null;
   return Math.round((100 * known.filter(Boolean).length) / known.length);
}

function mean(values: (number | null)[]) {
   const known = values.filter(v => v != null);
   if (known.length === 0) return null;
   return round(known.reduce((sum, v) => sum + v, 0) / known.length, 1);
}

const COMMENT_LIMIT = 3;
const COMMENT_CHARS = 300;

/** Expects reviews newest first. Very short comments ("N/A", "None") are skipped. */
function recentComments(
   reviews: ReviewSignal[],
   field: 'best_features' | 'challenges'
) {
   return reviews
      .map(r => ({ year: r.year, text: r[field]?.trim() ?? '' }))
      .filter(c => c.text.length >= 25)
      .slice(0, COMMENT_LIMIT)
      .map(c => ({
         year: c.year,
         text:
            c.text.length > COMMENT_CHARS
               ? `${c.text.slice(0, COMMENT_CHARS)}…`
               : c.text
      }));
}

export function summarizeReviews(reviews: ReviewSignal[]) {
   if (reviews.length === 0) return null;
   return {
      reviews: reviews.length,
      small_sample: reviews.length < MIN_SAMPLE,
      newest_review_year: Math.max(...reviews.map(r => r.year)),
      rating_out_of_4: mean(reviews.map(r => r.rating_overall)),
      would_recommend_pct: share(reviews.map(r => r.would_recommend)),
      overtime_required_pct: share(reviews.map(r => r.overtime_required)),
      transit_accessible_pct: share(
         reviews.map(r => r.public_transit_available)
      ),
      // Some reviews hold hours here, so anything above 7 is dropped.
      days_per_week: mean(
         reviews
            .map(r => r.days_per_week)
            .filter(d => d != null && d >= 1 && d <= 7)
      ),
      students_liked: recentComments(reviews, 'best_features'),
      students_struggled_with: recentComments(reviews, 'challenges')
   };
}
