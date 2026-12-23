import { describe, expect, test } from 'bun:test';
import {
   normalizeCompany,
   pickMatch,
   positionNormalizer
} from './entity-match';
import {
   comparePay,
   isSimilarRole,
   type PayReport,
   roleKeywords
} from './offer-eval';
import { decodeSalaryReportLink } from './salary-encode';
import { buildSalaryReportLink } from './salary-report-link';

const named = (...names: string[]) =>
   names.map((name, i) => ({ id: `${i}`, name }));
const similar = (a: string, b: string) =>
   isSimilarRole(roleKeywords(a), roleKeywords(b));
const report = (compensation: number, extra: Partial<PayReport> = {}) => ({
   compensation,
   position_id: 'p1',
   position_name: 'Software Engineer',
   company_id: 'c1',
   company_name: 'Acme',
   ...extra
});
const offer = {
   pay: 30,
   position: 'Software Engineer',
   company: 'Acme',
   company_id: 'c1',
   position_id: 'p1'
};

describe('pickMatch', () => {
   test('ignores case and legal suffixes', () => {
      const rows = named('Comcast Spectacor', 'COMCAST CORPORATION');
      expect(pickMatch('Comcast', rows, normalizeCompany)).toMatchObject({
         status: 'matched',
         match: { name: 'COMCAST CORPORATION' }
      });
   });

   test('matches a title that repeats the employer name', () => {
      const rows = named(
         'Comcast Software Engineer Co-op',
         'Comcast Software Engineer Web Co-op'
      );
      expect(
         pickMatch(
            'Software Engineer Co-op',
            rows,
            positionNormalizer('COMCAST CORPORATION')
         )
      ).toMatchObject({ status: 'matched', match: { id: '0' } });
   });

   test('asks instead of choosing between plausible companies', () => {
      const rows = named('Vanguard Group', 'Vanguard Energy Partners');
      expect(pickMatch('Vanguard', rows, normalizeCompany)).toEqual({
         status: 'unmatched',
         candidates: rows
      });
   });
});

describe('isSimilarRole', () => {
   test('matches variations of the same field', () => {
      expect(similar('Software Engineer', 'Software Development Co-op')).toBe(
         true
      );
      expect(similar('Accounting Co-op', 'Staff Accountant Intern')).toBe(true);
   });

   test('does not match on generic words alone', () => {
      expect(similar('Software Engineer', 'Mechanical Engineer')).toBe(false);
      expect(similar('Co-op', 'Intern')).toBe(false);
   });
});

describe('comparePay', () => {
   test('widens past a cohort that is too small to judge', () => {
      const reports = [
         report(50),
         ...[20, 22, 24, 26, 28].map(pay =>
            report(pay, {
               position_id: 'p2',
               company_id: 'c2',
               company_name: 'Other'
            })
         )
      ];
      const result = comparePay(offer, reports);
      expect(result.verdict).toBe('above_typical');
      expect(result.summary).toContain('similar roles');
      expect(
         result.cohorts.find(c => c.cohort === 'this_position')
      ).not.toHaveProperty('higher_than_pct');
   });

   test('says so when there is too little data, ignoring bad entries', () => {
      const reports = [0, 2, 25, 26, 27, 28].map(pay => report(pay));
      expect(comparePay(offer, reports).verdict).toBe('not_enough_data');
   });
});

describe('buildSalaryReportLink', () => {
   const complete = {
      company: 'Acme',
      position: 'Software Engineer',
      location: 'Philadelphia, PA',
      compensation: 30,
      year: 2026,
      coop_year: '2nd' as const,
      coop_cycle: 'Spring/Summer' as const,
      program_level: 'Undergraduate' as const,
      work_hours: 37
   };

   test('round-trips a complete offer', () => {
      const { openmario_salary_url } = buildSalaryReportLink({
         offers: [complete]
      });
      expect(
         decodeSalaryReportLink(openmario_salary_url).offers[0]
      ).toMatchObject(complete);
   });

   test('refuses to guess missing fields, but accepts shared ones', () => {
      const { coop_year, coop_cycle, ...partial } = complete;
      expect(() => buildSalaryReportLink({ offers: [partial] })).toThrow(
         'offers[0]: coop_year, coop_cycle'
      );
      expect(() =>
         buildSalaryReportLink({
            offers: [partial],
            common: { coop_year, coop_cycle }
         })
      ).not.toThrow();
   });
});
