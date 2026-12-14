import * as z from 'zod/mini';

/** A hand-typed `?search=265` arrives as a number, so accept both. */
const searchText = z.catch(
   z.optional(
      z.pipe(
         z.union([z.string(), z.number()]),
         z.pipe(
            z.transform(String),
            z.string().check(z.minLength(1), z.maxLength(200))
         )
      )
   ),
   undefined
);

/** Checked values per attribute, or a `min:max` range for numeric menus. */
const filters = z.catch(
   z.optional(z.record(z.string(), z.union([z.string(), z.array(z.string())]))),
   undefined
);

/** For routes whose sort order lives elsewhere, such as /salary. */
export const searchAndFilterParams = { search: searchText, filters };

export const searchParams = {
   ...searchAndFilterParams,
   /** `field:direction`, without the index name. */
   sort: z.catch(
      z.optional(z.string().check(z.regex(/^[\w.]+:(asc|desc)$/))),
      undefined
   )
};

export type UrlSearchState = {
   search?: string;
   filters?: Record<string, string | string[]>;
   sort?: string;
};
