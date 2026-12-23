import { z } from 'zod';
import {
   type MatchResult,
   type Named,
   normalizeCompany,
   pickMatch,
   positionNormalizer
} from './entity-match';
import { findCompanies, findLocations, findPositions } from './queries';
import {
   COOP_CYCLE,
   COOP_YEAR,
   PROGRAM_LEVEL,
   salaryOfferInputSchema
} from './salary-encode';
import { buildSalaryReportLink } from './salary-report-link';

/** Everything is optional so an incomplete offer yields questions, not a schema error. */
export const prepareOfferSchema = z.object({
   company: z.string().max(100).optional(),
   position: z.string().max(100).optional(),
   location: z
      .string()
      .max(150)
      .optional()
      .describe('"City, ST". Use "Remote, US" for remote co-ops'),
   compensation: z
      .number()
      .nonnegative()
      .optional()
      .describe('HOURLY rate in USD. 0 for unpaid. Never a yearly salary'),
   work_hours: z.number().int().min(5).max(60).optional().describe('Per week'),
   year: z.number().int().min(2005).max(2100).optional(),
   coop_year: z
      .enum(COOP_YEAR)
      .optional()
      .describe('Which co-op this was for the student'),
   coop_cycle: z.enum(COOP_CYCLE).optional(),
   program_level: z.enum(PROGRAM_LEVEL).optional(),
   other_compensation: z.string().max(255).optional(),
   details: z.string().max(255).optional(),
   new_company: z
      .boolean()
      .optional()
      .describe(
         'Only true after the student confirms the company is none of the suggested matches'
      ),
   new_position: z
      .boolean()
      .optional()
      .describe(
         'Only true after the student confirms the position is none of the suggested matches'
      )
});

export type PrepareOffer = z.infer<typeof prepareOfferSchema>;

type FieldIssue = {
   field: keyof PrepareOffer;
   ask: string;
   given?: string | number;
   options?: readonly string[];
   if_none_match?: string;
};

const QUESTIONS: Partial<
   Record<keyof PrepareOffer, { ask: string; options?: readonly string[] }>
> = {
   company: { ask: 'Which company was the co-op with?' },
   position: { ask: 'What was the position title?' },
   location: { ask: 'Which city and state was it in (or was it remote)?' },
   compensation: { ask: 'What was the hourly pay in USD?' },
   work_hours: { ask: 'How many hours per week?' },
   year: { ask: 'What year was the co-op?' },
   coop_year: {
      ask: 'Was this your 1st, 2nd or 3rd co-op?',
      options: COOP_YEAR
   },
   coop_cycle: { ask: 'Which co-op cycle was it?', options: COOP_CYCLE },
   program_level: {
      ask: 'Were you an undergraduate or graduate student?',
      options: PROGRAM_LEVEL
   }
};

/** The report form caps pay here, and co-op pay above it is almost always a yearly figure. */
const MAX_HOURLY = 100;
const MIN_LINK_NAME = 3;

const isBlank = (v: unknown) =>
   v == null || (typeof v === 'string' && v.trim() === '');

export function findMissing(offer: PrepareOffer): FieldIssue[] {
   const issues = Object.entries(QUESTIONS)
      .filter(([field]) => isBlank(offer[field as keyof PrepareOffer]))
      .map(([field, q]) => ({ field: field as keyof PrepareOffer, ...q }));

   if (offer.compensation != null && offer.compensation > MAX_HOURLY) {
      issues.push({
         field: 'compensation',
         given: offer.compensation,
         ask: 'That looks like a weekly, monthly or yearly amount. What is the hourly rate?'
      } as FieldIssue);
   }
   return issues;
}

function nameIssue(
   field: 'company' | 'position',
   given: string,
   candidates: Named[]
): FieldIssue {
   return {
      field,
      given,
      ask:
         candidates.length > 0
            ? `OpenMario has no exact match for "${given}". Is it one of these?`
            : `OpenMario has no ${field} like "${given}". Is there a fuller or official name?`,
      ...(candidates.length > 0 && { options: candidates.map(c => c.name) }),
      if_none_match: `If the student confirms it is new, call again with new_${field}: true`
   };
}

async function resolveOffer(offer: PrepareOffer) {
   const issues = findMissing(offer);
   const resolved = { ...offer };
   const addInForm: string[] = [];
   let companyMatch: MatchResult<Named> | undefined;

   if (!isBlank(offer.company)) {
      const given = offer.company!.trim();
      companyMatch = pickMatch(
         given,
         await findCompanies(given),
         normalizeCompany
      );
      if (companyMatch.status === 'matched') {
         resolved.company = companyMatch.match.name;
      } else if (offer.new_company) {
         addInForm.push('company');
      } else {
         issues.push(nameIssue('company', given, companyMatch.candidates));
      }
   }

   if (!isBlank(offer.position)) {
      const given = offer.position!.trim();
      if (companyMatch?.status === 'matched') {
         const match = pickMatch(
            given,
            await findPositions(companyMatch.match.id, given),
            positionNormalizer(companyMatch.match.name)
         );
         if (match.status === 'matched') resolved.position = match.match.name;
         else if (offer.new_position) addInForm.push('position');
         else issues.push(nameIssue('position', given, match.candidates));
      } else if (offer.new_company) {
         addInForm.push('position');
      }
   }

   if (!isBlank(offer.location)) {
      const given = offer.location!.trim();
      const { exact, rows } = await findLocations(given);
      if (exact && rows.length === 1) resolved.location = rows[0]!.name;
      else {
         issues.push({
            field: 'location',
            given,
            ask:
               rows.length > 0
                  ? `Which place is "${given}"?`
                  : `"${given}" was not found. Which city and state is it?`,
            ...(rows.length > 0 && {
               options: rows.slice(0, 8).map(r => r.name)
            })
         });
      }
   }

   for (const field of ['company', 'position'] as const) {
      const name = resolved[field]?.trim() ?? '';
      if (
         name.length > 0 &&
         name.length < MIN_LINK_NAME &&
         !issues.some(i => i.field === field)
      ) {
         issues.push({
            field,
            given: name,
            ask: `"${name}" is too short for a report link. Use the form directly: https://openmario.com/salary/report`
         });
      }
   }

   return { issues, resolved, addInForm };
}

export async function prepareSalaryReport(
   offers: PrepareOffer[],
   common: Partial<PrepareOffer> = {}
) {
   const prepared = await Promise.all(
      offers.map(offer => resolveOffer({ ...common, ...offer }))
   );

   if (prepared.some(p => p.issues.length > 0)) {
      return {
         status: 'needs_input' as const,
         offers: prepared.map((p, offer_index) => ({
            offer_index,
            ready: p.issues.length === 0,
            questions: p.issues,
            so_far: p.resolved
         })),
         next_step:
            'Ask the student every question above in ONE message. Never guess or fill in an answer yourself. Then call prepare_salary_report again with ALL offers, complete.'
      };
   }

   const link = buildSalaryReportLink({
      offers: prepared.map(p => salaryOfferInputSchema.parse(p.resolved))
   });

   return {
      status: 'ready' as const,
      openmario_salary_url: link.openmario_salary_url,
      offers: prepared.map(p => ({
         ...salaryOfferInputSchema.parse(p.resolved),
         ...(p.addInForm.length > 0 && {
            add_in_form: p.addInForm
         })
      })),
      next_step: `Show the offer details and the link as markdown. Nothing is submitted yet: ${
         offers.length === 1
            ? 'the link opens a prefilled form the student checks and submits.'
            : 'the link saves each offer as a draft at /salary/drafts to check and submit.'
      }${
         prepared.some(p => p.addInForm.length > 0)
            ? ' Names listed in add_in_form are new: the student adds them in the form by typing the name and choosing "Add".'
            : ''
      }`
   };
}
