import { Box, Grid, Text } from '@chakra-ui/react';
import { Tooltip } from '@/components/ui/tooltip';
import { WarningIcon } from '@/components/icons';
import type { CompanyListItem } from './types';

const omegaMeta = (score: number | null) => {
   if (score === null) return { color: 'fg.subtle', label: 'N/A' };
   const label = `${Math.round(score)}`;
   if (score >= 70) return { color: 'green.fg', label };
   if (score >= 50) return { color: 'yellow.fg', label };
   return { color: 'red.fg', label };
};

const DIMENSIONS: {
   key: keyof Pick<
      CompanyListItem,
      | 'satisfaction_score'
      | 'trust_score'
      | 'integrity_score'
      | 'growth_score'
      | 'work_life_score'
   >;
   label: string;
}[] = [
   { key: 'satisfaction_score', label: 'Satisfaction' },
   { key: 'trust_score', label: 'Trust' },
   { key: 'integrity_score', label: 'Integrity' },
   { key: 'growth_score', label: 'Growth' },
   { key: 'work_life_score', label: 'Work-life' }
];

// Postgres bigints reach the index as strings.
const count = (n: number | string, noun: string) =>
   `${n} ${noun}${Number(n) === 1 ? '' : 's'}`;

export function Card({
   company,
   onClick
}: {
   company: CompanyListItem;
   onClick: () => void;
}) {
   const omega = omegaMeta(company.omega_score);

   return (
      <Grid
         cursor='pointer'
         onClick={onClick}
         w='full'
         templateColumns={{
            base: '48px minmax(0, 1fr)',
            xl: '48px minmax(0, 1fr) repeat(5, 76px)'
         }}
         columnGap={4}
         rowGap={3}
         alignItems='center'
         px={3}
         py={4}
         borderTopWidth='1px'
         fontVariantNumeric='tabular-nums'
         transition='background-color 0.15s'
         _hover={{ bg: 'bg.subtle' }}
      >
         <Box>
            <Text
               fontSize='2xl'
               fontWeight='bold'
               letterSpacing='-0.02em'
               lineHeight='1.1'
               color={omega.color}
            >
               {omega.label}
            </Text>
            <Text fontSize='xs' color='fg.muted'>
               OMΩ
            </Text>
         </Box>

         <Box minW={0}>
            <Text fontSize='lg' fontWeight='semibold' lineClamp={1}>
               {company.company_name}
            </Text>
            <Text
               fontSize='sm'
               color='fg.muted'
               display='flex'
               alignItems='center'
               gap={1.5}
            >
               {count(company.total_reviews, 'review')},{' '}
               {count(company.positions_reviewed, 'position')}
               {company.total_reviews < 5 && (
                  <Tooltip content='Limited data. The OMΩ score is based on fewer than 5 reviews and may not be representative.'>
                     <Box as='span' color='orange.fg' cursor='help'>
                        <WarningIcon size={14} />
                     </Box>
                  </Tooltip>
               )}
            </Text>
         </Box>

         <Grid
            display={{ base: 'grid', xl: 'contents' }}
            gridColumn='2'
            templateColumns='repeat(auto-fill, minmax(84px, 1fr))'
            gap={2}
         >
            {DIMENSIONS.map(({ key, label }) => {
               const value = company[key];
               return (
                  <Box key={key} minW={0}>
                     <Text
                        fontWeight='semibold'
                        color={value == null ? 'fg.subtle' : 'fg'}
                     >
                        {value != null ? `${Math.round(value)}%` : '–'}
                     </Text>
                     <Text fontSize='xs' color='fg.muted'>
                        {label}
                     </Text>
                  </Box>
               );
            })}
         </Grid>
      </Grid>
   );
}
