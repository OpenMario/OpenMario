import { useNavigate, useSearch } from '@tanstack/react-router';
import type { IndexUiState } from 'instantsearch.js';
import { useEffect, useEffectEvent, useRef } from 'react';
import { useInstantSearch } from 'react-instantsearch';
import type { UrlSearchState } from './url-state';

const URL_WRITE_DELAY = 250;

const toUrlState = (
   ui: IndexUiState,
   indexName: string,
   syncSort: boolean
): UrlSearchState => {
   const filters = Object.entries({ ...ui.refinementList, ...ui.numericMenu })
      .filter(([, value]) => value.length > 0)
      .sort(([a], [b]) => a.localeCompare(b));

   return {
      search: ui.query || undefined,
      filters: filters.length > 0 ? Object.fromEntries(filters) : undefined,
      sort:
         syncSort && ui.sortBy?.startsWith(`${indexName}:`)
            ? ui.sortBy.slice(indexName.length + 1)
            : undefined
   };
};

const toUiState = (
   url: UrlSearchState,
   indexName: string,
   syncSort: boolean
): IndexUiState => {
   const filters = Object.entries(url.filters ?? {});

   return {
      query: url.search,
      refinementList: Object.fromEntries(
         filters.filter((entry): entry is [string, string[]] =>
            Array.isArray(entry[1])
         )
      ),
      numericMenu: Object.fromEntries(
         filters.filter(
            (entry): entry is [string, string] => typeof entry[1] === 'string'
         )
      ),
      ...(syncSort
         ? { sortBy: url.sort ? `${indexName}:${url.sort}` : undefined }
         : {})
   };
};

const toKey = ({ search, filters, sort }: UrlSearchState) =>
   JSON.stringify([
      search ?? '',
      Object.entries(filters ?? {}).sort(([a], [b]) => a.localeCompare(b)),
      sort ?? ''
   ]);

type UrlSyncProps = {
   indexName: string;
   /** Off for routes that already keep the sort order in their own params. */
   syncSort?: boolean;
};

/**
 * Keeps the enclosing index's query, filters and sort in step with the URL.
 * Render it after the search widgets: InstantSearch ignores state for widgets not yet mounted.
 */
export function UrlSync({ indexName, syncSort = true }: UrlSyncProps) {
   const { indexUiState, setIndexUiState } = useInstantSearch();
   const urlState = useSearch({ strict: false }) as UrlSearchState;
   const navigate = useNavigate();

   const urlKey = toKey(syncSort ? urlState : { ...urlState, sort: undefined });
   const uiKey = toKey(toUrlState(indexUiState, indexName, syncSort));
   const lastSynced = useRef<string | null>(null);
   const lastUiKey = useRef(uiKey);
   const pendingWrite = useRef<ReturnType<typeof setTimeout>>(undefined);

   const applyUrl = useEffectEvent(() => {
      setIndexUiState(prev => ({
         ...prev,
         ...toUiState(urlState, indexName, syncSort),
         page: undefined
      }));
   });

   const writeUrl = useEffectEvent(() => {
      const next = toUrlState(indexUiState, indexName, syncSort);
      lastSynced.current = uiKey;
      navigate({
         to: '.',
         search: prev => ({
            ...prev,
            search: next.search,
            filters: next.filters,
            ...(syncSort ? { sort: next.sort } : {})
         }),
         replace: true,
         resetScroll: false
      });
   });

   useEffect(() => {
      // Our own write coming back around; the user may already have typed past it.
      if (urlKey === lastSynced.current) return;
      clearTimeout(pendingWrite.current);
      lastSynced.current = urlKey;
      applyUrl();
   }, [urlKey]);

   useEffect(() => {
      if (uiKey === lastUiKey.current) return;
      lastUiKey.current = uiKey;
      clearTimeout(pendingWrite.current);
      if (uiKey === lastSynced.current) return;
      pendingWrite.current = setTimeout(() => writeUrl(), URL_WRITE_DELAY);
   }, [uiKey]);

   useEffect(() => () => clearTimeout(pendingWrite.current), []);

   return null;
}
