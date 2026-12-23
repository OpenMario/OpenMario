import { Box, Card, Center, EmptyState, Spinner, Text, VStack } from '@chakra-ui/react';
import { HourglassIcon, RefreshIcon } from '@/components/icons';
import { keyframes } from '@emotion/react';

interface LoadingComponentProps {
   title?: string;
   message?: string;
   variant?: 'default' | 'processing' | 'fetching';
   size?: 'sm' | 'md' | 'lg';
}

// Custom pulse animation for the icon
const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
`;

// Rotation animation for processing variant
const rotateAnimation = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export const LoadingComponent: React.FC<LoadingComponentProps> = ({
   title = 'Loading...',
   message = 'Please wait while we process your request',
   variant = 'default',
   size = 'lg',
}) => {
   const getIconAnimation = () => {
      switch (variant) {
         case 'processing':
            return `${rotateAnimation} 2s linear infinite`;
         default:
            return `${pulseAnimation} 2s ease-in-out infinite`;
      }
   };

   const cardSize = size === 'sm' ? 'md' : size;
   const spinnerSize = size === 'sm' ? 'md' : 'xl';
   const iconPixelSize = size === 'sm' ? 32 : 48;

   const getIcon = () => {
      switch (variant) {
         case 'processing':
            return <RefreshIcon size={iconPixelSize} />;
         case 'fetching':
            return <HourglassIcon size={iconPixelSize} />;
         default:
            return <HourglassIcon size={iconPixelSize} />;
      }
   };

   return (
      <Center minH='200px' p={4}>
         <EmptyState.Root size={size}>
            <EmptyState.Content>
               <Card.Root
                  size={cardSize}
                  p={size === 'sm' ? '6' : '10'}
                  bg='bg.panel'
                  boxShadow='xs'
                  borderRadius='xl'
                  border='1px solid'
                  borderColor='border'
               >
                  <Card.Header pb={2}>
                     <EmptyState.Indicator>
                        <Box
                           color='blue.fg'
                           animation={getIconAnimation()}
                        >
                           {getIcon()}
                        </Box>
                     </EmptyState.Indicator>
                  </Card.Header>
                  <Card.Body>
                     <VStack textAlign='center' gap={size === 'sm' ? '3' : '5'}>
                        <EmptyState.Title>
                           <Text
                              as="span"
                              fontSize={size === 'sm' ? 'lg' : 'xl'}
                              fontWeight='semibold'
                              color='fg'
                           >
                              {title}
                           </Text>
                        </EmptyState.Title>

                        <EmptyState.Description
                           fontSize={size === 'sm' ? 'sm' : 'md'}
                           color='fg.muted'
                           maxW='300px'
                        >
                           {message}
                        </EmptyState.Description>

                        <Box pt={2}>
                           <Spinner
                              size={spinnerSize}
                              color='blue.fg'
                           />
                        </Box>

                        <Text
                           fontSize='xs'
                           color='fg.subtle'
                           fontStyle='italic'
                        >
                           This may take a moment...
                        </Text>
                     </VStack>
                  </Card.Body>
               </Card.Root>
            </EmptyState.Content>
         </EmptyState.Root>
      </Center>
   );
};
