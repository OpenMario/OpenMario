import type { ReactNode } from 'react';
import { Box, Heading, Text } from '@chakra-ui/react';

export function PageTitle({
   title,
   children
}: {
   title: string;
   children?: ReactNode;
}) {
   return (
      <Box mb={{ base: 1, md: 2 }}>
         <Heading
            as="h1"
            fontSize={{ base: '3xl', md: '4xl' }}
            fontWeight="700"
            letterSpacing="-0.03em"
            lineHeight="1.1"
         >
            {title}
         </Heading>
         {children && (
            <Text mt={2} color="fg.muted" maxW="42rem">
               {children}
            </Text>
         )}
      </Box>
   );
}
