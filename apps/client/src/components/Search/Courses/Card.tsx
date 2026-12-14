import { Box, Flex, For, HStack, Icon, IconButton, Stack, Text } from '@chakra-ui/react';
import type { Section } from '@/types';
import { Tooltip } from '@/components/ui';
import { ExternalLinkIcon, HeartFilledIcon, HeartIcon } from '@/components/icons';
import { Link, useMatch } from '@tanstack/react-router';
import { getDifficultyColor, getRatingColor, weekItems, parseDrexelTerm, formatDrexelTerm } from './helpers';
import { formatTime, orpc, isPlaceholderInstructor } from '@/helpers';
import { useInfiniteHits } from 'react-instantsearch';
import { useCallback, useRef } from 'react';
import { useMobile } from '@/hooks';
import Req from './Req.tsx';
import { Fact } from './Fact';
import { useQuery } from '@tanstack/react-query';
import Availabilites from './Availabilites.tsx';
import { upsertTerm, upsertCourse, upsertSection, updateSection } from '@/db/mutations';
import { useSectionData } from '@/db/stores/sections';
import { toaster } from '@/components/ui/toaster';

export const Cards = () => {
   const { items, showMore, isLastPage } = useInfiniteHits<Section>();

   // Mirror lastRenderArgs from the Algolia docs — refs always hold latest values
   const showMoreRef = useRef(showMore);
   const isLastPageRef = useRef(isLastPage);
   showMoreRef.current = showMore;
   isLastPageRef.current = isLastPage;

   const observerRef = useRef<IntersectionObserver | null>(null);

   // Callback ref = isFirstRender equivalent: fires once when the element mounts
   const sentinelCallbackRef = useCallback((el: HTMLDivElement | null) => {
      if (el) {
         observerRef.current = new IntersectionObserver(entries => {
            entries.forEach(entry => {
               if (entry.isIntersecting && !isLastPageRef.current) {
                  showMoreRef.current();
               }
            });
         });
         observerRef.current.observe(el);
      } else {
         observerRef.current?.disconnect();
         observerRef.current = null;
      }
   }, []);

   return (
      <Flex direction='column' width='full'>
         <For each={items}>
            {(section) => (
               <Card
                  key={`${section.crn}-${section.instruction_method}-${section.instruction_type}`}
                  section={section}
               />
            )}
         </For>
         <Box ref={sentinelCallbackRef} />
      </Flex>
   );
};

export const Card = ({ section }: { section: Section }) => {
   const isMobile = useMobile();
   const match = useMatch({ strict: false });
   const termLabel = formatDrexelTerm(section.term);
   const { data: courseRaw } = useQuery(
      orpc.course.course.queryOptions({ input: { params: { course_id: section.course_id } } })
   );
   const { data: courseInfo } = courseRaw ?? {};
   const realInstructors = (section.instructors ?? []).filter(
      (i) => !isPlaceholderInstructor(i.name),
   );

   const meta = [
      termLabel,
      `Section ${section.section}`,
      `CRN ${section.crn}`,
      section.credits ? `${section.credits} credits` : null,
      section.instruction_method,
      section.instruction_type,
      courseInfo?.writing_intensive ? 'Writing intensive' : null
   ].filter(Boolean);

   return (
      <Box borderTopWidth='1px' px={{ base: 0, md: 3 }} py={{ base: 5, md: 6 }} width='full'>
         <Flex
            direction={{ base: 'column', sm: 'row' }}
            gap={{ base: 3, sm: 6 }}
            justify='space-between'
            align='start'
         >
            <Box minW={0}>
               <Link
                  to={`${(match.fullPath) as '/courses/explore'}/$course_id`}
                  params={{ course_id: section?.course_id ?? '' }}
                  reloadDocument={false}
                  resetScroll={false}
               >
                  <Text
                     _hover={{ textDecoration: 'underline' }}
                     fontSize={{ base: 'xl', md: '2xl' }}
                     fontWeight='semibold'
                     letterSpacing='-0.02em'
                     lineHeight='1.2'
                  >
                     {section.course} {section.title}
                  </Text>
               </Link>
               <Text mt={1.5} color='fg.muted' fontSize='sm' textWrap='pretty'>
                  {meta.join(' · ')}
               </Text>
            </Box>

            <HStack gap={4} align='start' flexShrink={0}>
               {section.days && section.days.length > 0 && (
                  <Box textAlign={{ base: 'start', sm: 'end' }}>
                     <HStack gap={1} justify={{ base: 'start', sm: 'end' }}>
                        {weekItems.map((item) => {
                           const meets = section.days.includes(item.value);
                           return (
                              <Tooltip key={item.value} content={item.value}>
                                 <Text
                                    fontSize='sm'
                                    fontWeight={meets ? 'semibold' : 'normal'}
                                    w='24px'
                                    lineHeight='24px'
                                    textAlign='center'
                                    borderRadius='xs'
                                    bg={meets ? 'blue.subtle' : 'transparent'}
                                    color={meets ? 'blue.fg' : 'fg.subtle'}
                                 >
                                    {item.label}
                                 </Text>
                              </Tooltip>
                           );
                        })}
                     </HStack>
                     {section.start_time && (
                        <Text mt={1} fontSize='sm' fontVariantNumeric='tabular-nums'>
                           {formatTime(section.start_time)} – {formatTime(section.end_time)}
                        </Text>
                     )}
                  </Box>
               )}
               <CardButtons section={section} noSection={!section.days?.length} />
            </HStack>
         </Flex>

         <Stack mt={4} gap={2.5}>
            <Fact label={realInstructors.length > 1 ? 'Instructors' : 'Instructor'}>
               {realInstructors.length === 0 && <Text color='fg.muted'>TBD</Text>}
               <Stack gap={1.5}>
                  {realInstructors.map((instructor) => (
                     <Flex
                        key={`${section.crn}-${instructor.id}`}
                        wrap='wrap'
                        align='baseline'
                        columnGap={4}
                        rowGap={0.5}
                     >
                        {instructor.id ? (
                           <Link
                              to='/professors/$professor_id'
                              params={{ professor_id: String(instructor.id) }}
                           >
                              <Text fontWeight='medium' _hover={{ textDecoration: 'underline' }}>
                                 {instructor.name}
                              </Text>
                           </Link>
                        ) : (
                           <Text fontWeight='medium'>{instructor.name}</Text>
                        )}
                        {instructor.avg_rating && (
                           <Text
                              fontSize='sm'
                              color={`${getRatingColor(instructor.avg_rating)}.fg`}
                           >
                              Rated {instructor.avg_rating.toFixed(1)}
                              {instructor.num_ratings && ` (${instructor.num_ratings})`}
                           </Text>
                        )}
                        {instructor.avg_difficulty && (
                           <Text
                              fontSize='sm'
                              color={`${getDifficultyColor(instructor.avg_difficulty)}.fg`}
                           >
                              Difficulty {instructor.avg_difficulty.toFixed(1)}
                           </Text>
                        )}
                        {instructor.rmp_legacy_id != null && (
                           <a
                              href={`https://www.ratemyprofessors.com/professor/${instructor.rmp_legacy_id}`}
                              target='_blank'
                              rel='noopener noreferrer'
                           >
                              <HStack
                                 gap={1}
                                 fontSize='sm'
                                 color='fg.muted'
                                 _hover={{ color: 'fg' }}
                              >
                                 RMP
                                 <ExternalLinkIcon size={13} />
                              </HStack>
                           </a>
                        )}
                     </Flex>
                  ))}
               </Stack>
            </Fact>
            <Req course_id={section.course_id} />
            {!isMobile && <Availabilites course_id={section.course_id} />}
         </Stack>
      </Box>
   );
};

const CardButtons = (
   { section, noSection = false }: { section: Section; noSection?: boolean },
) => {
   const isMobile = useMobile();

   const { termName, year: validYear } = parseDrexelTerm(section.term);


   const sectionData = useSectionData(section.crn.toString());
   const liked = sectionData?.liked ?? false;

   const toggleFavorite = async () => {
      if (!validYear) {
         console.error('[CardButtons] Could not parse term year from section.term:', JSON.stringify(section.term));
         toaster.create({ title: 'Error', description: 'Could not parse term year', type: 'error', duration: 3000 });
         return;
      }
      try {
         const credits = section.credits != null ? Math.round(Number(section.credits)) : null;
         const crn = section.crn.toString();
         const termId = await upsertTerm(termName, validYear);
         await upsertCourse({ id: section.course_id, course: section.course, title: section.title, credits });
         const existing = sectionData;
         if (existing) {
            const nowLiked = !existing.liked;
            await updateSection(crn, { liked: nowLiked });
            toaster.create({
               title: nowLiked ? 'Added to favorites' : 'Removed from favorites',
               type: 'success', duration: 2000,
            });
         } else {
            await upsertSection({ crn, term_id: termId, course_id: section.course_id, liked: true });
            toaster.create({ title: 'Added to favorites', type: 'success', duration: 2000 });
         }
      } catch (error) {
         console.error('Error toggling favorite:', error);
         toaster.create({
            title: 'Error',
            description: 'Failed to toggle favorite',
            type: 'error',
            duration: 3000,
         });
      }
   };

   return (
      <Stack
         direction={isMobile && noSection ? 'row' : 'column'}
         align='normal'
         justify='space-between'
      >
         {
            /*
         <Menu.Root onSelect={handleMenuSelect} positioning={{ placement: 'bottom' }}>
            <Menu.Trigger asChild>
               <IconButton variant='outline' size='sm'>
                  <Icon as={CiMenuKebab} size='md' />
               </IconButton>
            </Menu.Trigger>
            <Portal>
               <Menu.Positioner>
                  <Menu.Content>
                     <Menu.Item value='share' p={2}>
                        <MdShare />
                        Share
                     </Menu.Item>
                  </Menu.Content>
               </Menu.Positioner>
            </Portal>
         </Menu.Root>
         */
         }
         <IconButton
            variant='ghost'
            size='sm'
            aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
            onClick={toggleFavorite}
            color={liked ? 'pink.500' : 'gray.500'}
            _hover={{
               color: liked ? 'pink.600' : 'pink.400',
               borderColor: liked ? 'pink.600' : 'pink.400',
            }}
         >
            <Icon as={liked ? HeartFilledIcon : HeartIcon} size='lg' />
         </IconButton>

      </Stack>
   );
};
