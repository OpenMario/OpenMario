import type { ReactNode } from 'react';
import { Box, Grid, type GridProps, Text } from '@chakra-ui/react';

/** Related figures in one bordered strip; the 1px grid gap draws the dividers. */
export function StatStrip({
   stats,
   templateColumns
}: {
   stats: { label: string; value: ReactNode }[];
   templateColumns: GridProps['templateColumns'];
}) {
   return (
      <Grid
         templateColumns={templateColumns}
         gap="1px"
         bg="border"
         borderWidth="1px"
         borderRadius="lg"
         overflow="hidden"
      >
         {stats.map(({ label, value }) => (
            <Box key={label} bg="bg" px={4} py={4} minW={0}>
               <Text fontSize="sm" color="fg.muted">
                  {label}
               </Text>
               <Text
                  mt={1}
                  fontSize={{ base: 'xl', md: '2xl' }}
                  fontWeight="semibold"
                  letterSpacing="-0.02em"
                  fontVariantNumeric="tabular-nums"
               >
                  {value}
               </Text>
            </Box>
         ))}
      </Grid>
   );
}
