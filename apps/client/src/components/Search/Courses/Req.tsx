import { Flex, For, HoverCard, HStack, Portal, Text, VStack } from '@chakra-ui/react';
import { InfoIcon } from '@/components/icons';
import { useQuery } from '@tanstack/react-query';
import { Tag } from '@/components/ui';
import { Link } from '@tanstack/react-router';
import { useMobile } from '@/hooks';
import { orpc } from '@/helpers';
import { Fact } from './Fact';

type PreReqProps = {
   course_id: string;
};

export default ({ course_id }: PreReqProps) => {
   const isMobile = useMobile();
   const { data: prereqData, isPending: prereqPending } = useQuery(
      orpc.course.prerequisites.queryOptions({
         input: { params: { course_id } },
         select: (s) => s.data!
      })
   );

   const { data: coreqData, isPending: coreqPending } = useQuery(
      orpc.course.corequisites.queryOptions({
         input: { params: { course_id } },
         select: (s) => s.data!
      })
   );

   if (prereqPending || coreqPending) return null;

   return (
      <VStack width='full' gap={3} align='stretch'>
         {/* Prerequisites Section */}
         {(prereqData?.prerequisites?.length! > 0)
            ? (
               <Fact label='Needs'>
                  <HStack align='start' gap={3} wrap='wrap'>
                     <For each={prereqData?.prerequisites}>
                        {(preReqGroup, idx) => (
                           <>
                              {idx === 0 ? null : <Text>and</Text>}
                              <HStack wrap={isMobile ? 'wrap' : ''}>
                                 <For each={preReqGroup}>
                                    {(preReq, courseIdx) => (
                                       <Flex>
                                          <HoverCard.Root size='md'>
                                             <HoverCard.Trigger asChild>
                                                <HStack gap={2}>
                                                   {courseIdx === 0
                                                      ? preReqGroup.length > 1 ? '(' : null
                                                      : 'or'}
                                                   <Link
                                                      to={`/courses/explore/$course_id`}
                                                      params={{
                                                         course_id: preReq?.id!
                                                      }}
                                                      reloadDocument={false}
                                                      resetScroll={false}
                                                   >

                                                      <Tag
                                                                                                                  size='md'
                                                         colorScheme='blue'
                                                         cursor='pointer'
                                                         endElement={<InfoIcon size={15} />}
                                                      >
                                                         {`${preReq.subjectId} ${preReq.courseNumber}`}
                                                      </Tag>
                                                   </Link>
                                                   {preReqGroup.length > 1 &&
                                                      preReqGroup.length - 1 === courseIdx
                                                      ? ')'
                                                      : null}
                                                </HStack>
                                             </HoverCard.Trigger>

                                             <Portal>
                                                <HoverCard.Positioner>
                                                   <HoverCard.Content maxWidth='280px'>
                                                      <HoverCard.Arrow />
                                                      <VStack align='start' gap={2}>
                                                         <Text
                                                            fontWeight='semibold'
                                                            fontSize='md'
                                                         >
                                                            {`${preReq.subjectId} ${preReq.courseNumber}: ${preReq.name}`}
                                                         </Text>

                                                         <VStack align='start' gap={1}>
                                                            <Text>
                                                               {'Minimum Grade: '}
                                                               {preReq.minimumGrade}
                                                            </Text>

                                                            {preReq.canTakeConcurrent && (
                                                               <Text color='green.600'>
                                                                  ✓ Can take concurrently
                                                               </Text>
                                                            )}
                                                         </VStack>
                                                      </VStack>
                                                   </HoverCard.Content>
                                                </HoverCard.Positioner>
                                             </Portal>
                                          </HoverCard.Root>
                                       </Flex>
                                    )}
                                 </For>
                              </HStack>
                           </>
                        )}
                     </For>
                  </HStack>
               </Fact>
            )
            : null}

         {/* Corequisites Section */}
         {(coreqData?.corequisites?.length! > 0)
            ? (
               <Fact label='Take with'>
                  <HStack align='start' gap={3} wrap='wrap'>
                     <For each={coreqData?.corequisites}>
                        {(coreq) => (
                           <Flex>
                              <Link
                                 to={`/courses/explore/$course_id`}
                                 params={{
                                    course_id: coreq?.id!
                                 }}
                                 reloadDocument={false}
                                 resetScroll={false}
                              >

                                 <Tag
                                                                        size='md'
                                    colorScheme='green'
                                    cursor='pointer'
                                 >
                                    {`${coreq?.subjectId} ${coreq?.courseNumber}`}
                                 </Tag>
                              </Link>
                           </Flex>
                        )}
                     </For>
                  </HStack>
               </Fact>
            )
            : null}
      </VStack>
   );
};
