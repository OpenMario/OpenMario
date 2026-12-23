import { Box, Flex, Grid, Icon, Text } from '@chakra-ui/react';
import { ArrowRightIcon, WarningIcon } from '@/components/icons';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const FIRST_HOUR = 12;
const LAST_HOUR = 16;
const HOUR_HEIGHT = 56;

interface Meeting {
   course: string;
   time: string;
   days: number[];
   start: number;
   end: number;
   conflict?: 'left' | 'right';
}

/** Real Spring 2026 sections; the two Tue/Thu ones overlap. */
const MEETINGS: Meeting[] = [
   {
      course: 'MATH 221',
      time: '1:00–1:50',
      days: [0, 2, 4],
      start: 13,
      end: 13.83
   },
   {
      course: 'COM 230',
      time: '2:00–3:20',
      days: [1, 3],
      start: 14,
      end: 15.33,
      conflict: 'left'
   },
   {
      course: 'MATH 201',
      time: '2:00–3:50',
      days: [1, 3],
      start: 14,
      end: 15.83,
      conflict: 'right'
   }
];

const HOURS = Array.from(
   { length: LAST_HOUR - FIRST_HOUR },
   (_, i) => FIRST_HOUR + i
);

export function SchedulePreview() {
   return (
      <Box
         borderWidth="1px"
         borderRadius="lg"
         bg="bg.panel"
         overflow="hidden"
         role="img"
         aria-label="Example week in the planner, with COM 230 and MATH 201 flagged because they overlap on Tuesday and Thursday"
      >
         <Grid
            templateColumns="44px repeat(5, minmax(0, 1fr))"
            borderBottomWidth="1px"
            fontSize="sm"
            color="fg.muted"
         >
            <Box />
            {DAYS.map(day => (
               <Text key={day} py={2} textAlign="center">
                  {day}
               </Text>
            ))}
         </Grid>
         <Grid templateColumns="44px repeat(5, minmax(0, 1fr))">
            <Box>
               {HOURS.map(hour => (
                  <Text
                     key={hour}
                     h={`${HOUR_HEIGHT}px`}
                     pt={1}
                     pr={2}
                     textAlign="right"
                     fontSize="xs"
                     color="fg.muted"
                  >
                     {hour > 12 ? hour - 12 : hour}pm
                  </Text>
               ))}
            </Box>
            {DAYS.map((day, dayIndex) => (
               <Box
                  key={day}
                  position="relative"
                  borderLeftWidth="1px"
                  borderColor="border.muted"
               >
                  {HOURS.map(hour => (
                     <Box
                        key={hour}
                        h={`${HOUR_HEIGHT}px`}
                        borderTopWidth={hour === FIRST_HOUR ? 0 : '1px'}
                        borderColor="border.muted"
                     />
                  ))}
                  {MEETINGS.filter(m => m.days.includes(dayIndex)).map(m => (
                     <Box
                        key={m.course}
                        position="absolute"
                        top={`${(m.start - FIRST_HOUR) * HOUR_HEIGHT}px`}
                        h={`${(m.end - m.start) * HOUR_HEIGHT - 2}px`}
                        left={m.conflict === 'right' ? '50%' : '2px'}
                        right={m.conflict === 'left' ? '50%' : '2px'}
                        px={{ base: 0.5, sm: 1.5 }}
                        py={1}
                        borderRadius="xs"
                        overflow="hidden"
                        bg={m.conflict ? 'red.subtle' : 'blue.subtle'}
                        color={m.conflict ? 'red.fg' : 'blue.fg'}
                        lineHeight="1.2"
                     >
                        <Text
                           fontSize={{ base: '2xs', sm: 'xs' }}
                           fontWeight="semibold"
                        >
                           {m.course}
                        </Text>
                        {!m.conflict && (
                           <Text
                              fontSize="xs"
                              display={{ base: 'none', sm: 'block' }}
                           >
                              {m.time}
                           </Text>
                        )}
                     </Box>
                  ))}
               </Box>
            ))}
         </Grid>
         <Flex
            align="center"
            gap={2}
            px={4}
            py={3}
            borderTopWidth="1px"
            fontSize="sm"
            color="red.fg"
         >
            <Icon as={WarningIcon} boxSize={4} flexShrink={0} />
            COM 230 and MATH 201 overlap on Tuesday and Thursday.
         </Flex>
      </Box>
   );
}

function Course({ code, focus }: { code: string; focus?: boolean }) {
   return (
      <Box
         px={3}
         py={1.5}
         borderRadius="sm"
         borderWidth="1px"
         borderColor={focus ? 'transparent' : 'border'}
         bg={focus ? 'yellow.300' : 'bg.panel'}
         color={focus ? 'black' : 'fg'}
         fontSize="sm"
         fontWeight="semibold"
         textAlign="center"
         whiteSpace="nowrap"
      >
         {code}
      </Box>
   );
}

export function PrereqPreview() {
   return (
      <Flex
         align="center"
         justify="space-between"
         gap={{ base: 2, sm: 4 }}
         borderWidth="1px"
         borderRadius="lg"
         bg="bg.panel"
         px={{ base: 3, sm: 6 }}
         py={5}
         role="img"
         aria-label="CS 265 needs one of CS 172, ECEC 201 or ECE 105, and unlocks CS 260 and CS 283"
      >
         <Box>
            <Text fontSize="sm" color="fg.muted" mb={2}>
               Take one of
            </Text>
            <Flex direction="column" gap={1.5}>
               <Course code="CS 172" />
               <Course code="ECEC 201" />
               <Course code="ECE 105" />
            </Flex>
         </Box>
         <Icon as={ArrowRightIcon} boxSize={4} color="fg.muted" />
         <Course code="CS 265" focus />
         <Icon as={ArrowRightIcon} boxSize={4} color="fg.muted" />
         <Box>
            <Text fontSize="sm" color="fg.muted" mb={2}>
               Unlocks
            </Text>
            <Flex direction="column" gap={1.5}>
               <Course code="CS 260" />
               <Course code="CS 283" />
            </Flex>
         </Box>
      </Flex>
   );
}
