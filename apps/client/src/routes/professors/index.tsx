import { createFileRoute } from '@tanstack/react-router';
import { Box, Button, createListCollection, Flex, Icon, Text, useDisclosure } from '@chakra-ui/react';
import { Suspense } from 'react';
import { Configure, Index, InstantSearch } from 'react-instantsearch';
import { SearchBox, SortSelect, Stats, UrlSync } from '@/components/Search';
import { Professor } from '@/components/Professor';
import { useSearchClient } from '@/helpers';
import { searchParams } from '@/components/Search/url-state';
import { INDEX_NAMES } from '@openmario/meilisearch';
import { PageTitle } from '@/components/common/PageTitle';
import { useMobile } from '@/hooks';
import { FilterIcon } from '@/components/icons';
import z from 'zod';

const sortByCollection = createListCollection({
   items: [
      { label: 'Most Relevant', value: INDEX_NAMES.professors },
      { label: 'Avg Rating', value: `${INDEX_NAMES.professors}:avg_rating:desc` },
      { label: 'Most Rated', value: `${INDEX_NAMES.professors}:num_ratings:desc` },
      { label: 'Most Sections', value: `${INDEX_NAMES.professors}:total_sections_taught:desc` },
      { label: 'Difficulty (Hard)', value: `${INDEX_NAMES.professors}:avg_difficulty:desc` },
      { label: 'Difficulty (Easy)', value: `${INDEX_NAMES.professors}:avg_difficulty:asc` },
      { label: 'Name A→Z', value: `${INDEX_NAMES.professors}:name:asc` },
   ],
});

export const Route = createFileRoute('/professors/')({
   validateSearch: z.object(searchParams),
   component: ProfessorsPage,
});

function ProfessorsSearch() {
   const isMobile = useMobile();
   const { open: isFilterOpen, onOpen: openFilter, onClose: closeFilter } = useDisclosure();

   return (
      <Index indexName={INDEX_NAMES.professors}>
         <Configure hitsPerPage={20} />
         <Flex direction='column' gap={4} w='full' minW={0}>
            <PageTitle title='Professors'>
               Ratings, difficulty and what each instructor teaches.
            </PageTitle>
            {/* Search header */}
            <Flex
               direction={{ base: 'column', sm: 'row' }}
               align={{ base: 'stretch', sm: 'center' }}
               gap={{ base: 3, sm: 4 }}
            >
               <Box flex='1' minWidth='0'>
                  <SearchBox placeholder='Search by name' />
               </Box>
            </Flex>

            {/* Mobile filter + sort row */}
            {isMobile && (
               <Flex direction='row' width='full' gap={3} justify='space-between'>
                  <Button onClick={openFilter} variant='outline' size='md'>
                     <Icon as={FilterIcon} />
                     <Text>Filters</Text>
                  </Button>
                  <SortSelect sortBy={sortByCollection} />
               </Flex>
            )}

            {/* Main content */}
            <Flex
               direction={{ base: 'column', lg: 'row' }}
               w='full'
               minW={0}
               gap={{ base: 4, md: 5 }}
               align='stretch'
            >
               {/* Desktop sidebar */}
               {!isMobile && (
                  <Box width='280px' flexShrink={0}>
                     <Professor.Filters open={isFilterOpen} onClose={closeFilter} />
                  </Box>
               )}

               {/* Results */}
               <Flex direction='column' flex='1' minWidth='0' gap={{ base: 3, md: 4 }}>
                  {!isMobile ? (
                     <Flex justify='space-between' align='center' gap={3}>
                        <Box flex='1' minWidth='0'>
                           <Stats />
                        </Box>
                        <Box flexShrink={0}>
                           <SortSelect sortBy={sortByCollection} />
                        </Box>
                     </Flex>
                  ) : (
                     <Stats />
                  )}
                  <Professor.Cards />
               </Flex>
            </Flex>
         </Flex>

         {/* Mobile filter drawer */}
         {isMobile && (
            <Professor.Filters open={isFilterOpen} onClose={closeFilter} />
         )}
         <UrlSync indexName={INDEX_NAMES.professors} />
      </Index>
   );
}

function ProfessorsPage() {
   const { searchClient } = useSearchClient();

   return (
      <Suspense>
         <Professor.Root>
            {/* @ts-ignore: shupp */}
            <InstantSearch
               searchClient={searchClient}
               future={{ preserveSharedStateOnUnmount: true }}
            >
               <ProfessorsSearch />
            </InstantSearch>
         </Professor.Root>
      </Suspense>
   );
}
