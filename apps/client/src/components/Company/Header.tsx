import { Box, Flex, Heading, Image, Skeleton, Text, VStack } from '@chakra-ui/react';
import { Tooltip } from '@/components/ui/tooltip';
import { WarningIcon } from '@/components/icons';
import { omegaHex } from './helpers';
import { useCompanyDetail } from './detailStore';

export function Header() {
   const company = useCompanyDetail(s => s.company);
   const isLoading = useCompanyDetail(s => s.isLoading);

   if (isLoading || !company) {
      return (
         <VStack align='stretch' gap={3}>
            <Skeleton height='40px' width='320px' />
            <Skeleton height='22px' width='200px' />
         </VStack>
      );
   }
   return (
      <Flex justify='space-between' align='flex-start' wrap='wrap' gap={5}>
         <Box>
            <Heading as='h1' fontSize={{ base: '3xl', md: '4xl' }} fontWeight='700' letterSpacing='-0.03em' lineHeight='1.1'>
               {company.company_name}
            </Heading>
            <Text mt={2} color='fg.muted'>
               {company.total_reviews} {company.total_reviews === 1 ? 'review' : 'reviews'} across{' '}
               {company.positions_reviewed} {company.positions_reviewed === 1 ? 'position' : 'positions'}
            </Text>
         </Box>
         <Box textAlign='center' p={4} borderRadius='xl' borderWidth='1px' borderColor='border' minW='100px' position='relative'>
            {company.total_reviews < 5 && (
               <Tooltip content='Limited data — omΩ score is based on fewer than 5 reviews and may not be representative'>
                  <Box position='absolute' top='8px' right='10px' color='orange.400' cursor='help'>
                     <WarningIcon size={14} />
                  </Box>
               </Tooltip>
            )}
            <Text fontSize='4xl' fontWeight='extrabold' color={omegaHex(company.omega_score)} lineHeight='1'>
               {company.omega_score ?? '—'}
            </Text>
            <Flex align='center' justify='center' gap={1} mt={2}>
               <Image src='/omegascore-logo.png' alt='OMΩ' h='22px' />
               <Text fontSize='xs' color='fg.muted' letterSpacing='wide' fontWeight='medium'>Score</Text>
            </Flex>
         </Box>
      </Flex>
   );
}
