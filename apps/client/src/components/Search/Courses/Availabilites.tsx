import { Flex, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import type { Instructor } from '@openmario/contracts';
import { orpc } from '@/helpers';
import { Fact } from './Fact';

const TERMS = [
   ['15', 'Fall'],
   ['25', 'Winter'],
   ['35', 'Spring'],
   ['45', 'Summer']
] as const;

type AvailabilitesProps = {
   course_id: string;
};
export default ({ course_id }: AvailabilitesProps) => {
   const { data: availabilityTableData, isLoading } = useQuery(
      orpc.course.availabilities.queryOptions({
         input: { params: { course_id } },
         select: (courseAvailRaw) => {
            const courseAvailInfo = courseAvailRaw ?? [];
            if (!courseAvailInfo || courseAvailInfo.length === 0) {
               return [];
            }

            const parseTermInfo = (termCode: number | string): { year: string; termSuffix: string } => {
               const year = String(termCode).substring(0, 4);
               const termSuffix = String(termCode).substring(4); // Get "15", "25", "35", "45"
               return { year, termSuffix };
            };

            // Group data by year
            const yearGroups: Record<
               string,
               Record<string, Array<{ name: string; crn: string[]; instructor: Instructor | null }>>
            > = {};

            courseAvailInfo.forEach((item) => {
               const { year, termSuffix } = parseTermInfo(item.term);

               if (!yearGroups[year]) {
                  yearGroups[year] = {
                     '15': [], // Fall
                     '25': [], // Winter
                     '35': [], // Spring
                     '45': [], // Summer
                  };
               }

               const instructorName = item.instructor?.name || 'TBA';
               const crnString = String(item.crn);

               // Check if instructor already exists in this term
               const existingSection = yearGroups!
               [year!]!
               [termSuffix!]!.find(
                  (section) => section.name === instructorName,
               );

               if (existingSection) {
                  // Add CRN to existing instructor's CRN array
                  existingSection.crn.push(crnString);
               } else {
                  // Create new entry for this instructor
                  yearGroups![year]![termSuffix]!.push({
                     name: instructorName,
                     crn: [crnString],
                     instructor: item?.instructor!,
                  });
               }
            });

            // Convert to desired array format
            const result = Object.keys(yearGroups)
               .sort()
               .map((year) => ({
                  Year: year,
                  15: yearGroups![year]!['15'], // Fall
                  25: yearGroups![year]!['25'], // Winter
                  35: yearGroups![year]!['35'], // Spring
                  45: yearGroups![year]!['45'], // Summer
               }));

            return result;

         }
      })
   );

   if (isLoading || !availabilityTableData || availabilityTableData.length < 1) {
      return null;
   }

   return (
      <Fact label='Offered'>
         <Flex columnGap={5} rowGap={1} wrap='wrap'>
            {availabilityTableData.map((yearData: any) => (
               <Text key={yearData.Year}>
                  {yearData.Year}:{' '}
                  <Text as='span' color='fg.muted'>
                     {TERMS.filter(([suffix]) => yearData[suffix]?.length > 0)
                        .map(([, name]) => name)
                        .join(', ')}
                  </Text>
               </Text>
            ))}
         </Flex>
      </Fact>
   );
};
