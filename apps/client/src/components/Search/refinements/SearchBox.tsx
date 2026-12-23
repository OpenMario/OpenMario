import { useSearchBox } from 'react-instantsearch';
import { CloseButton, Field, Input, InputGroup } from '@chakra-ui/react';
import { SearchIcon } from '@/components/icons';

export const SearchBox = ({ placeholder = 'Search' }: { placeholder?: string }) => {
   const { query, refine } = useSearchBox();

   return (
      <Field.Root
         fontSize={{ base: 'lg', md: 'xl' }}
      >
         <InputGroup
            startElement={<SearchIcon size={18} />}
            endElement={query
               ? (
                  <CloseButton
                     size='xs'
                     aria-label='Clear search'
                     onClick={() => refine('')}
                  />
               )
               : undefined}
         >
            <Input
               size={{ base: 'lg', md: 'xl' }}
               placeholder={placeholder}
               aria-label={placeholder}
               value={query}
               onChange={e => refine(e.target.value)}
            />
         </InputGroup>
      </Field.Root>
   );
};
