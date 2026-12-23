import { Flex, Skeleton } from '@chakra-ui/react';
import { StatStrip } from '@/components/common/StatStrip';
import { useCompanyDetail } from './detailStore';

export function StatsGrid() {
   const company = useCompanyDetail(s => s.company);
   const isLoading = useCompanyDetail(s => s.isLoading);

   if (isLoading || !company) {
      return (
         <Flex wrap='wrap' gap={4}>
            {Array.from({ length: 6 }).map((_, i) => (
               <Skeleton key={i} height='96px' borderRadius='xl' flex='1 1 140px' minW={0} />
            ))}
         </Flex>
      );
   }
   const stats = [
      {
         label: 'Rating',
         value: company.avg_rating_overall != null
            ? `${Number(company.avg_rating_overall).toFixed(2)} / 4`
            : 'N/A',
      },
      {
         label: 'Recommend',
         value: company.pct_would_recommend != null ? `${company.pct_would_recommend}%` : 'N/A',
      },
      { label: 'Days a week', value: company.avg_days_per_week ?? 'N/A' },
      {
         label: 'Overtime',
         value: company.pct_overtime_required != null ? `${company.pct_overtime_required}%` : 'N/A',
      },
      {
         label: 'Average pay',
         value: company.avg_compensation != null
            ? `$${Number(company.avg_compensation).toLocaleString()}`
            : 'N/A',
      },
      {
         label: 'Median pay',
         value: company.median_compensation != null
            ? `$${Number(company.median_compensation).toLocaleString()}`
            : 'N/A',
      },
   ];
   return (
      <StatStrip
         stats={stats}
         templateColumns={{
            base: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            xl: 'repeat(6, 1fr)'
         }}
      />
   );
}
