import type { ReactNode } from 'react';
import { Box, Grid, Text } from '@chakra-ui/react';

/** Muted label on the left, value on the right; shared by course cards and pages. */
export function Fact({
   label,
   children
}: {
   label: string;
   children: ReactNode;
}) {
   return (
      <Grid
         templateColumns={{
            base: '88px minmax(0, 1fr)',
            md: '112px minmax(0, 1fr)'
         }}
         columnGap={3}
         alignItems="baseline"
      >
         <Text color="fg.muted" fontSize="sm">
            {label}
         </Text>
         <Box minW={0}>{children}</Box>
      </Grid>
   );
}
