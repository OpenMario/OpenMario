import type { ReactNode } from 'react';
import {
   Box,
   Button,
   Container,
   Flex,
   Grid,
   Heading,
   Icon,
   Image,
   Text
} from '@chakra-ui/react';
import { Link } from '@tanstack/react-router';
import { ArrowRightIcon } from '@/components/icons';
import { ColorModeButton } from '@/components/ui/color-mode';
import { CoinStacks } from './CoinStacks';
import { PrereqPreview, SchedulePreview } from './CoursePreview';
import { TOTALS, WAGE_REPORTS } from './data';
import { Employers } from './Employers';

const NAV_LINKS = [
   { label: 'Salaries', to: '/salary' },
   { label: 'Companies', to: '/companies' },
   { label: 'Courses', to: '/courses/explore' },
   { label: 'Professors', to: '/professors' },
   { label: 'Planner', to: '/courses/plan' }
] as const;

const SKY = { base: 'blue.400', _dark: 'blue.950' };
const ON_SKY = { base: 'black', _dark: 'white' };
const GUTTER = { base: 4, md: 8 };
const SECTION_Y = { base: 16, md: 24 };

function LandingHeader() {
   return (
      <Box as="header" position="sticky" top={0} zIndex="sticky" bg={SKY}>
         <Container maxW="7xl" px={GUTTER}>
            <Flex h="64px" align="center" justify="space-between" gap={6}>
               <Link to="/" aria-label="OpenMario home">
                  <Image src="/openmario.png" alt="OpenMario" h="48px" />
               </Link>
               <Flex
                  as="nav"
                  gap={7}
                  display={{ base: 'none', lg: 'flex' }}
                  color={ON_SKY}
                  fontWeight="medium"
               >
                  {NAV_LINKS.map(link => (
                     <Link key={link.to} to={link.to} preload="intent">
                        <Text
                           _hover={{
                              textDecoration: 'underline',
                              textUnderlineOffset: '4px'
                           }}
                        >
                           {link.label}
                        </Text>
                     </Link>
                  ))}
               </Flex>
               <Flex align="center" gap={2}>
                  <ColorModeButton
                     color={ON_SKY}
                     _hover={{ bg: 'blackAlpha.200' }}
                  />
                  <Button asChild size="sm" colorPalette="gray">
                     <Link to="/salary">Open app</Link>
                  </Button>
               </Flex>
            </Flex>
         </Container>
      </Box>
   );
}

function Hero() {
   return (
      <Box bg={SKY} color={ON_SKY}>
         <Container
            maxW="7xl"
            px={GUTTER}
            pt={{ base: 10, md: 14, lg: 6 }}
            pb={4}
            position="relative"
         >
            {/* On wide screens the copy sits in the empty space above the
                histogram's long right tail. */}
            <Box
               position={{ lg: 'absolute' }}
               top={{ lg: 14 }}
               left={{ lg: '46%' }}
               right={{ lg: 8 }}
               zIndex={1}
               mb={{ base: 8, lg: 0 }}
            >
               <Heading
                  as="h1"
                  fontSize={{ base: '2.75rem', sm: '6xl', xl: '7xl' }}
                  fontWeight="800"
                  lineHeight="1"
                  letterSpacing="-0.035em"
                  textWrap="balance"
               >
                  See what Drexel co-ops really pay
               </Heading>
               <Text
                  mt={5}
                  fontSize={{ base: 'lg', md: 'xl' }}
                  lineHeight="1.5"
                  maxW="34rem"
               >
                  Salaries, co-op reviews, professor ratings and course
                  planning, shared by students. Free, with no signup.
               </Text>
               <Flex mt={7} gap={3} flexWrap="wrap">
                  <Button asChild size="xl" colorPalette="gray">
                     <Link to="/salary">Browse salaries</Link>
                  </Button>
                  <Button
                     asChild
                     size="xl"
                     variant="outline"
                     color="inherit"
                     borderColor="currentColor"
                     _hover={{ bg: 'blackAlpha.200' }}
                  >
                     <Link to="/courses/explore">Explore courses</Link>
                  </Button>
               </Flex>
            </Box>

            <CoinStacks
               display={{ base: 'none', md: 'block' }}
               columnWidth={53}
               coinHeight={7.6}
               tickEvery={2}
               fontSizePx={15}
            />
            <CoinStacks
               display={{ base: 'block', md: 'none' }}
               columnWidth={20}
               coinHeight={5}
               tickEvery={4}
               fontSizePx={15}
            />
            <Text mt={2} fontSize="sm">
               Each coin is one hourly wage a student reported. {WAGE_REPORTS}{' '}
               so far.
            </Text>
         </Container>
      </Box>
   );
}

function Totals() {
   return (
      <Box borderBottomWidth="1px">
         <Container maxW="7xl" px={GUTTER}>
            <Grid
               templateColumns={{ base: '1fr 1fr', lg: 'repeat(4, 1fr)' }}
               columnGap={6}
               rowGap={6}
               py={{ base: 8, md: 10 }}
            >
               {TOTALS.map(total => (
                  <Link key={total.to} to={total.to} preload="intent">
                     <Box className="group">
                        <Text
                           fontSize={{ base: '2xl', md: '4xl' }}
                           fontWeight="700"
                           letterSpacing="-0.03em"
                           lineHeight="1.1"
                        >
                           {total.value}
                        </Text>
                        <Flex
                           align="center"
                           gap={1.5}
                           mt={1}
                           color="fg.muted"
                           _groupHover={{ color: 'fg' }}
                        >
                           {total.label}
                           <Icon as={ArrowRightIcon} boxSize={4} />
                        </Flex>
                     </Box>
                  </Link>
               ))}
            </Grid>
         </Container>
      </Box>
   );
}

function SectionCopy({
   title,
   children
}: {
   title: string;
   children: ReactNode;
}) {
   return (
      <Box>
         <Heading
            as="h2"
            fontSize={{ base: '3xl', md: '5xl' }}
            fontWeight="700"
            letterSpacing="-0.03em"
            lineHeight="1.08"
            textWrap="balance"
         >
            {title}
         </Heading>
         <Text mt={4} fontSize="lg" color="fg.muted" maxW="38rem">
            {children}
         </Text>
      </Box>
   );
}

function CompaniesSection() {
   return (
      <Container maxW="7xl" px={GUTTER} py={SECTION_Y}>
         <SectionCopy title="Know the job before you rank it">
            Read what past co-ops said about the work, the hours and the people,
            next to what they were paid. These are the most-reviewed employers
            outside Drexel itself.
         </SectionCopy>
         <Box mt={{ base: 8, md: 12 }}>
            <Employers />
         </Box>
         <Button asChild mt={6} variant="outline" size="lg">
            <Link to="/companies">See all companies</Link>
         </Button>
      </Container>
   );
}

function CoursesSection() {
   return (
      <Box bg="bg.subtle" borderYWidth="1px">
         <Container maxW="7xl" px={GUTTER} py={SECTION_Y}>
            <Grid
               templateColumns={{ base: '1fr', lg: '5fr 7fr' }}
               gap={{ base: 10, lg: 16 }}
               alignItems="center"
            >
               <Box>
                  <SectionCopy title="Plan a quarter that actually fits">
                     Search every section by day, time or instructor rating.
                     Overlaps get flagged, and each course shows what it needs
                     and what it unlocks.
                  </SectionCopy>
                  <Flex mt={7} gap={3} flexWrap="wrap">
                     <Button asChild size="lg" colorPalette="gray">
                        <Link to="/courses/plan">Open the planner</Link>
                     </Button>
                     <Button asChild size="lg" variant="outline">
                        <Link to="/professors">Look up a professor</Link>
                     </Button>
                  </Flex>
               </Box>
               <Flex direction="column" gap={4} minW={0}>
                  <SchedulePreview />
                  <PrereqPreview />
               </Flex>
            </Grid>
         </Container>
      </Box>
   );
}

const PROMPTS = [
   'Which Philadelphia companies pay software co-ops over $30 an hour?',
   'What do I need to take before CS 283?',
   'Compare reviews for Comcast and Vanguard.'
];

function AskSection() {
   return (
      <Container maxW="7xl" px={GUTTER} py={SECTION_Y}>
         <Grid
            templateColumns={{ base: '1fr', lg: '5fr 7fr' }}
            gap={{ base: 8, lg: 16 }}
         >
            <Box>
               <SectionCopy title="Or just ask Claude or Cursor">
                  Connect OpenMario over MCP and your AI client can search all
                  of this for you. It can also fill in your salary report from
                  your offers.
               </SectionCopy>
               <Flex mt={7} gap={3} flexWrap="wrap">
                  <Button asChild size="lg" colorPalette="gray">
                     <Link to="/mcp">Set up MCP</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                     <Link to="/salary/auto-fill">Autofill a salary</Link>
                  </Button>
               </Flex>
            </Box>
            <Flex
               as="ul"
               direction="column"
               justify="center"
               listStyleType="none"
            >
               {PROMPTS.map((prompt, i) => (
                  <Text
                     as="li"
                     key={prompt}
                     py={5}
                     borderTopWidth={i === 0 ? 0 : '1px'}
                     fontSize={{ base: 'lg', md: '2xl' }}
                     fontWeight="500"
                     letterSpacing="-0.015em"
                     lineHeight="1.3"
                  >
                     {prompt}
                  </Text>
               ))}
            </Flex>
         </Grid>
      </Container>
   );
}

function Contribute() {
   return (
      <Box bg="yellow.300" color="black">
         <Container maxW="7xl" px={GUTTER} py={{ base: 14, md: 20 }}>
            <Flex
               direction={{ base: 'column', lg: 'row' }}
               align={{ base: 'flex-start', lg: 'flex-end' }}
               justify="space-between"
               gap={8}
            >
               <Box>
                  <Heading
                     as="h2"
                     fontSize={{ base: '4xl', md: '6xl' }}
                     fontWeight="800"
                     letterSpacing="-0.035em"
                     lineHeight="1"
                     maxW="16ch"
                     textWrap="balance"
                  >
                     Add your coin to the stack
                  </Heading>
                  <Text mt={5} fontSize="lg" maxW="36rem">
                     The student weighing their first offer next year will use
                     what you report today. Help out the next Dragon.
                  </Text>
               </Box>
               <Button
                  asChild
                  size="xl"
                  bg="black"
                  color="white"
                  _hover={{ bg: 'gray.800' }}
               >
                  <Link to="/salary/report">Report your pay</Link>
               </Button>
            </Flex>
         </Container>
      </Box>
   );
}

function ShaftMemorial() {
   return (
      <Container maxW="7xl" px={GUTTER} py={{ base: 14, md: 20 }}>
         <Grid
            templateColumns={{ base: '1fr', md: '5fr 7fr' }}
            gap={{ base: 6, lg: 16 }}
            alignItems="center"
         >
            <Box>
               <Heading
                  as="h2"
                  fontSize="2xl"
                  fontWeight="700"
                  letterSpacing="-0.02em"
               >
                  RIP Drexel Shaft
               </Heading>
               <Text color="fg.muted" mt={1}>
                  November 15, 2009
               </Text>
               <Text mt={4} fontSize="lg" maxW="28rem">
                  The shaft may be dead, but the suffering lives on. OpenMario
                  exists so you can fight back.
               </Text>
            </Box>
            <Box
               borderRadius="lg"
               overflow="hidden"
               aspectRatio="16/9"
               bg="black"
            >
               <iframe
                  title="In memoriam: Drexel Shaft"
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/GzKJCVJHcbk?autoplay=0&rel=0&modestbranding=1"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  style={{ display: 'block' }}
               />
            </Box>
         </Grid>
      </Container>
   );
}

function LandingFooter() {
   return (
      <Box as="footer" borderTopWidth="1px">
         <Container maxW="7xl" px={GUTTER} py={8}>
            <Flex
               justify="space-between"
               gap={4}
               flexWrap="wrap"
               fontSize="sm"
               color="fg.muted"
            >
               <Text>
                  Free and open source. Not affiliated with Drexel University.
               </Text>
               <Flex gap={5}>
                  <Link to="/mcp">MCP</Link>
                  <a href="/llms.txt">llms.txt</a>
                  <a
                     href="https://github.com/satwikShresth/openmario"
                     target="_blank"
                     rel="noopener noreferrer"
                  >
                     GitHub
                  </a>
               </Flex>
            </Flex>
         </Container>
      </Box>
   );
}

export function Landing() {
   return (
      <Box minH="100dvh" bg="bg" color="fg">
         <LandingHeader />
         <main>
            <Hero />
            <Totals />
            <CompaniesSection />
            <CoursesSection />
            <AskSection />
            <Contribute />
            <ShaftMemorial />
         </main>
         <LandingFooter />
      </Box>
   );
}
