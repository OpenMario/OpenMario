/**
 * Snapshot of the sanitized public dump taken 2026-10-24. The landing page must
 * render without the API, so these are baked in; refresh them with a new dump.
 */

/** Reported hourly wages in $2 buckets from $12. Entries under $10/hr are left out. */
export const WAGE_BUCKET_START = 12;
export const WAGE_BUCKET_SIZE = 2;
export const WAGE_BUCKETS = [
   1, 12, 8, 17, 41, 36, 67, 33, 15, 31, 13, 11, 1, 2, 4, 10, 5, 0, 0, 3, 1, 2,
   1
];
export const WAGE_REPORTS = 314;
export const WAGE_MEDIAN = 25;

export const TOTALS = [
   { to: '/companies', value: '10,577', label: 'co-op reviews' },
   { to: '/salary', value: '320', label: 'salary reports' },
   { to: '/professors', value: '1,880', label: 'rated professors' },
   { to: '/courses/explore', value: '5,334', label: 'courses' }
] as const;

/** Most-reviewed employers, leaving out Drexel itself. Pay is $/hr. */
export const EMPLOYERS = [
   {
      id: 'b9ed7bc0-f528-4aa7-b4d3-d36c38275eff',
      name: 'Comcast',
      reviews: 270,
      recommend: 96,
      pay: { low: 19, median: 30.5, high: 36 }
   },
   {
      id: '0762cf6b-3510-43bf-9187-e9faf9632b33',
      name: 'Lockheed Martin',
      reviews: 239,
      recommend: 91,
      pay: { low: 23, median: 26.95, high: 30 }
   },
   {
      id: 'b03360c3-b31c-410a-8976-0b1cb5907035',
      name: 'Exelon',
      reviews: 195,
      recommend: 94,
      pay: { low: 20, median: 25, high: 29 }
   },
   {
      id: '63f47460-e46f-40d7-9da4-9d1d388c1816',
      name: 'Susquehanna (SIG)',
      reviews: 180,
      recommend: 97,
      pay: { low: 28, median: 33.5, high: 55 }
   },
   {
      id: '38037279-9dd5-4e71-b12d-169ecf41bfae',
      name: "Children's Hospital of Philadelphia",
      reviews: 155,
      recommend: 90,
      pay: { low: 15, median: 19, high: 23 }
   },
   {
      id: '5cfa4504-ad8e-4a83-ab1a-f34a15277d21',
      name: 'Vanguard',
      reviews: 149,
      recommend: 98,
      pay: { low: 42, median: 42, high: 42 }
   }
];
