import { Box, Flex, Grid, Text } from '@chakra-ui/react';
import { StarIcon } from '@/components/icons';
import type { ProfessorListItem } from './types';

const ratingMeta = (rating: number | null) => {
   if (rating === null) return { color: 'fg.subtle', label: '–' };
   const label = Number(rating).toFixed(1);
   if (rating >= 4) return { color: 'green.fg', label };
   if (rating >= 3) return { color: 'yellow.fg', label };
   return { color: 'red.fg', label };
};

/** Easier (green) → harder (red), aligned with professor detail badges */
const difficultyColor = (diff: number | null) => {
   if (diff == null) return 'fg.subtle';
   if (diff <= 2.5) return 'green.fg';
   if (diff <= 3.5) return 'yellow.fg';
   return 'red.fg';
};

const MAX_SUBJECTS = 4;

export function ProfessorCard({
   prof,
   onClick
}: {
   prof: ProfessorListItem;
   onClick: () => void;
}) {
   const rating = ratingMeta(prof.avg_rating);
   const subjects = (prof.subjects_taught ?? []).filter((s): s is string =>
      Boolean(s?.trim())
   );
   const extraSubjects = subjects.length - MAX_SUBJECTS;
   const subtitle = [
      prof.department ?? 'Unknown department',
      subjects.slice(0, MAX_SUBJECTS).join(', ') +
         (extraSubjects > 0 ? ` +${extraSubjects}` : '')
   ]
      .filter(Boolean)
      .join(' · ');

   const stats = [
      {
         label: 'Difficulty',
         value:
            prof.avg_difficulty != null
               ? Number(prof.avg_difficulty).toFixed(1)
               : '–',
         color: difficultyColor(prof.avg_difficulty)
      },
      { label: 'Ratings', value: prof.num_ratings ?? 0, color: 'fg' },
      { label: 'Sections', value: prof.total_sections_taught, color: 'fg' },
      { label: 'Courses', value: prof.total_courses_taught, color: 'fg' }
   ];

   return (
      <Grid
         cursor='pointer'
         onClick={onClick}
         w='full'
         templateColumns={{
            base: '64px minmax(0, 1fr)',
            xl: '64px minmax(0, 1fr) repeat(4, 76px)'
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
         <Flex align='center' gap={1.5} color={rating.color}>
            <Text
               fontSize='2xl'
               fontWeight='bold'
               letterSpacing='-0.02em'
               lineHeight='1.1'
            >
               {rating.label}
            </Text>
            <StarIcon size={14} fill='currentColor' />
         </Flex>

         <Box minW={0}>
            <Text fontSize='lg' fontWeight='semibold' lineClamp={1}>
               {prof.name}
            </Text>
            <Text fontSize='sm' color='fg.muted' lineClamp={1}>
               {subtitle}
            </Text>
         </Box>

         <Grid
            display={{ base: 'grid', xl: 'contents' }}
            gridColumn='2'
            templateColumns='repeat(4, minmax(0, 1fr))'
            gap={2}
         >
            {stats.map(({ label, value, color }) => (
               <Box key={label} minW={0}>
                  <Text fontWeight='semibold' color={color}>
                     {value}
                  </Text>
                  <Text fontSize='xs' color='fg.muted'>
                     {label}
                  </Text>
               </Box>
            ))}
         </Grid>
      </Grid>
   );
}
