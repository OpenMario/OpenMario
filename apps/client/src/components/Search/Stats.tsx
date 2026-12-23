import { Text } from '@chakra-ui/react';
import { useStats } from 'react-instantsearch';

export const Stats = () => {
   const { nbHits } = useStats();
   return (
      <Text color='fg.muted' fontVariantNumeric='tabular-nums'>
         <Text as='span' color='fg' fontWeight='semibold'>
            {nbHits.toLocaleString()}
         </Text>{' '}
         {nbHits === 1 ? 'result' : 'results'}
      </Text>
   );
};
