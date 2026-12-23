import { Grid, Skeleton } from '@chakra-ui/react';
import { StatStrip } from '@/components/common/StatStrip';
import { useProfessorDetail } from './detailStore';

export function StatsGrid() {
   const prof = useProfessorDetail(s => s.prof);
   const isLoading = useProfessorDetail(s => s.isLoading);

   if (isLoading || !prof) {
      return (
         <Grid templateColumns={{ base: 'repeat(2,1fr)', md: 'repeat(4,1fr)' }} gap={4}>
            {Array.from({ length: 4 }).map((_, i) => (
               <Skeleton key={i} height='96px' borderRadius='xl' />
            ))}
         </Grid>
      );
   }
   return (
      <StatStrip
         stats={[
            { label: 'Ratings', value: prof.num_ratings ?? 0 },
            { label: 'Sections taught', value: prof.total_sections_taught },
            { label: 'Courses taught', value: prof.total_courses_taught },
            { label: 'Terms active', value: prof.total_terms_active }
         ]}
         templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }}
      />
   );
}
