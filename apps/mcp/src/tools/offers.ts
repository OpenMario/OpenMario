import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { errorResult, textResult } from '@/lib/json';
import { evaluateOfferSchema, evaluateOffers } from '@/lib/offer-check';
import {
   prepareOfferSchema,
   prepareSalaryReport
} from '@/lib/salary-report-prep';

export function registerOfferTools(server: McpServer) {
   server.registerTool(
      'evaluate_offer',
      {
         title: 'Evaluate co-op offers',
         description: `Judge one co-op offer, or compare up to 5, in a single call. Use whenever a student asks whether an offer is good, fair or worth taking, or which to choose.

Returns pay versus the same position, company, similar roles and all co-ops (with sample sizes), plus review scores, what students liked and struggled with, and OpenMario links.

Pass names as the student gave them; no autocomplete or search call is needed first. If the student pastes an offer screenshot, read the values from it yourself.`,
         inputSchema: {
            offers: z.array(evaluateOfferSchema).min(1).max(5)
         },
         annotations: { readOnlyHint: true, openWorldHint: false }
      },
      async ({ offers }) => {
         try {
            return textResult(await evaluateOffers(offers));
         } catch (e) {
            return errorResult(e instanceof Error ? e.message : String(e));
         }
      }
   );

   server.registerTool(
      'prepare_salary_report',
      {
         title: 'Prepare a salary report',
         description: `Turn co-op pay a student wants to share into an OpenMario report link. This is the only call needed: it matches company, position and location names itself.

Only for co-ops the student worked or an offer they ACCEPTED, never one they declined.

Pass only what the student actually told you and leave everything else out. Returns either:
- needs_input: questions (missing fields, or names to choose between) to ask in one message, then call again
- ready: openmario_salary_url, which the student opens to check and submit

Nothing is submitted by this tool.`,
         inputSchema: {
            offers: z.array(prepareOfferSchema).min(1).max(50),
            common: prepareOfferSchema
               .pick({
                  year: true,
                  coop_year: true,
                  coop_cycle: true,
                  program_level: true,
                  work_hours: true
               })
               .optional()
               .describe('Values the student said apply to every offer')
         },
         annotations: { readOnlyHint: true, openWorldHint: false }
      },
      async ({ offers, common }) => {
         try {
            return textResult(await prepareSalaryReport(offers, common));
         } catch (e) {
            return errorResult(e instanceof Error ? e.message : String(e));
         }
      }
   );
}
