import { Box, Flex, Grid, Text } from '@chakra-ui/react';
import { Link } from '@tanstack/react-router';
import { EMPLOYERS } from './data';

const SCALE_MIN = 12;
const SCALE_MAX = 56;
const position = (wage: number) =>
   `${((wage - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100}%`;

const COLUMNS = {
   base: 'minmax(0, 1fr) auto',
   md: 'minmax(0, 1.5fr) 80px 110px minmax(0, 1.6fr) 72px'
};

function PayRange({ pay }: { pay: (typeof EMPLOYERS)[number]['pay'] }) {
   return (
      <Box position="relative" h="14px" aria-hidden>
         <Box
            position="absolute"
            insetX={0}
            top="6px"
            h="2px"
            bg="border.muted"
         />
         <Box
            position="absolute"
            top="5px"
            h="4px"
            borderRadius="full"
            bg="blue.400"
            left={position(pay.low)}
            right={`calc(100% - ${position(pay.high)})`}
         />
         <Box
            position="absolute"
            top={0}
            boxSize="14px"
            ml="-7px"
            borderRadius="full"
            bg="yellow.300"
            borderWidth="1.5px"
            borderColor="yellow.900"
            left={position(pay.median)}
         />
      </Box>
   );
}

export function Employers() {
   return (
      <Box>
         <Grid
            templateColumns={COLUMNS}
            columnGap={6}
            pb={3}
            fontSize="sm"
            color="fg.muted"
            display={{ base: 'none', md: 'grid' }}
         >
            <Text>Employer</Text>
            <Text textAlign="right">Reviews</Text>
            <Text textAlign="right">Recommend</Text>
            <Text>Pay, low to high</Text>
            <Text textAlign="right">Median</Text>
         </Grid>
         {EMPLOYERS.map(e => (
            <Link
               key={e.id}
               to="/companies/$company_id"
               params={{ company_id: e.id }}
               style={{ display: 'block' }}
            >
               <Grid
                  templateColumns={COLUMNS}
                  columnGap={6}
                  rowGap={2}
                  alignItems="center"
                  py={4}
                  borderTopWidth="1px"
                  fontVariantNumeric="tabular-nums"
                  transition="background-color 0.15s"
                  _hover={{ bg: 'bg.subtle' }}
               >
                  <Text fontWeight="semibold" fontSize={{ md: 'lg' }}>
                     {e.name}
                  </Text>
                  <Text
                     textAlign="right"
                     display={{ base: 'none', md: 'block' }}
                  >
                     {e.reviews}
                  </Text>
                  <Text
                     textAlign="right"
                     display={{ base: 'none', md: 'block' }}
                  >
                     {e.recommend}%
                  </Text>
                  <Box display={{ base: 'none', md: 'block' }}>
                     <PayRange pay={e.pay} />
                  </Box>
                  <Text textAlign="right" fontWeight="semibold">
                     ${e.pay.median.toFixed(2)}
                  </Text>
                  <Flex
                     display={{ base: 'flex', md: 'none' }}
                     gridColumn="1 / -1"
                     justify="space-between"
                     fontSize="sm"
                     color="fg.muted"
                  >
                     <Text>
                        {e.reviews} reviews, {e.recommend}% recommend
                     </Text>
                     <Text>median/hr</Text>
                  </Flex>
               </Grid>
            </Link>
         ))}
      </Box>
   );
}
