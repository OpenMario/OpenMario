import {
   Box,
   Button,
   createListCollection,
   Flex,
   Icon,
   Text,
   useDisclosure,
} from '@chakra-ui/react';
import { Suspense } from 'react';
import { createFileRoute, Outlet, type SearchSchemaInput, useRouterState } from '@tanstack/react-router';
import { Index, InstantSearch } from 'react-instantsearch';
import { FilterIcon } from '@/components/icons';
import { Salary } from '@/components/Salary';
import { SearchBox, SortSelect, Stats, UrlSync } from '@/components/Search';
import { type SalarySearchSchema, salarySearchSchema } from './-validator.ts';
import { PageTitle } from '@/components/common/PageTitle';
import { useMobile } from '@/hooks';
import { useSearchClient } from '@/helpers';
import { INDEX_NAMES } from '@openmario/meilisearch';
import { SalaryMeiliConfigure } from '@/components/Salary/MeiliConfigure';
import MeiliBody from '@/components/Salary/DataTable/MeiliBody';
import { getSubmissionSortIndex } from '@/components/Salary/helpers';

const sortByCollection = createListCollection({
   items: [
      { label: 'Most Relevant', value: INDEX_NAMES.submissions },
      {
         label: 'Salary (High)',
         value: `${INDEX_NAMES.submissions}:compensation:desc`
      },
      {
         label: 'Salary (Low)',
         value: `${INDEX_NAMES.submissions}:compensation:asc`
      },
      { label: 'Year', value: `${INDEX_NAMES.submissions}:year:desc` },
      {
         label: 'Company A→Z',
         value: `${INDEX_NAMES.submissions}:company_name:asc`
      },
      {
         label: 'Position A→Z',
         value: `${INDEX_NAMES.submissions}:position_name:asc`
      },
      { label: 'Location', value: `${INDEX_NAMES.submissions}:city:asc` },
      {
         label: 'Co-op Year',
         value: `${INDEX_NAMES.submissions}:coop_year:asc`
      }
   ]
});

export const Route = createFileRoute('/salary')({
   beforeLoad: () => ({ getLabel: () => 'Salary' }),
   // Every field has a fallback, so links to /salary may leave any of them out.
   validateSearch: (search: Partial<SalarySearchSchema> & SearchSchemaInput) =>
      salarySearchSchema.parse(search),
   component: SalaryPage
});

function SalarySearch() {
   const query = salarySearchSchema.parse(Route.useSearch() ?? {});
   const isMobile = useMobile();
   const { open: isFilterOpen, onOpen: openFilter, onClose: closeFilter } = useDisclosure();

   return (
      <Index indexName={INDEX_NAMES.submissions}>
         <SalaryMeiliConfigure query={query} />
         <Flex direction='column' gap={4} w='full' minW={0}>
            <PageTitle title='Salaries'>
               Hourly co-op pay, self-reported by Drexel students.
            </PageTitle>
            <Flex align='center' gap={3} w='full' minW={0}>
               <Box flex='1' minWidth='0'>
                  <SearchBox placeholder='Search company, position or city' />
               </Box>
               <Box flexShrink={0}>
                  <Salary.ReportSalaryMenu />
               </Box>
            </Flex>

            {isMobile && (
               <Flex direction='row' width='full' gap={3} justify='space-between'>
                  <Button onClick={openFilter} variant='outline' size='md' flexShrink={0}>
                     <Icon as={FilterIcon} />
                     <Text>Filters</Text>
                  </Button>
                  <SortSelect
                     sortBy={sortByCollection}
                     syncIndex={getSubmissionSortIndex(query)}
                  />
               </Flex>
            )}

            <Salary.DataTable.Filters open={isFilterOpen} onClose={closeFilter} />

            {!isMobile && (
               <Flex justify='space-between' align='center' gap={3}>
                  <Box flex='1' minWidth='0'>
                     <Stats />
                  </Box>
                  <Box flexShrink={0}>
                     <SortSelect
                        sortBy={sortByCollection}
                        syncIndex={getSubmissionSortIndex(query)}
                     />
                  </Box>
               </Flex>
            )}

            {isMobile && <Stats />}

            <MeiliBody />
         </Flex>
         <UrlSync indexName={INDEX_NAMES.submissions} syncSort={false} />
      </Index>
   );
}

function SalaryPage() {
   const { searchClient } = useSearchClient();
   const showNested = useRouterState({
      select: s => s.matches.some(m => m.routeId.startsWith('/salary/_dialog')),
   });

   return (
      <Suspense>
         <Salary.Root>
            {showNested ? (
               <Outlet />
            ) : (
               // @ts-ignore: shupp
               <InstantSearch
                  searchClient={searchClient}
                  future={{ preserveSharedStateOnUnmount: true }}
               >
                  <SalarySearch />
               </InstantSearch>
            )}
         </Salary.Root>
      </Suspense>
   );
}

export type SalaryRoute = typeof Route;
