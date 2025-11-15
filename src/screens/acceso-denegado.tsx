import { Button, Flex, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

export const AccesoDenegado = () => {
  const navigate = useNavigate();

  const handleIrAlLogin = () => {
    navigate("/", {});
  };
  return (
    <Flex
      minH="100vh"
      alignItems="center"
      justifyContent="center"
      bgGradient="linear(to-br, #FFC0CB, #FF69B4)" // Pink gradient background
      p={4}
    >
      <VStack
        spaceX={8}
        bg="white"
        p={{ base: 6, md: 10 }}
        borderRadius="xl"
        boxShadow="2xl"
        textAlign="center"
        maxW="md"
        w="full"
      >
        <Text
          fontSize={{ base: '3xl', md: '4xl' }}
          fontWeight="extrabold"
          color="#FF1493" // A darker pink for the text, similar to the original image's style
          textShadow="1px 1px 2px rgba(0,0,0,0.1)" // Subtle shadow for depth
        >
          Acceso Denegado
        </Text>

        <Text
          fontSize={{ base: 'md', md: 'lg' }}
          color="gray.600"
          mb={4}
        >
          No tienes los permisos necesarios para acceder a esta página.
        </Text>

        <Button
          onClick={handleIrAlLogin}
          colorScheme="pink" // Uses Chakra UI's built-in pink color scheme for consistent styling
          size="lg" // Large button size for prominence
          px={8}    // Horizontal padding
          py={6}    // Vertical padding
          borderRadius="full" // Fully rounded corners for a soft, playful look
          _hover={{
            transform: 'translateY(-2px)', // Lift effect on hover
            boxShadow: 'lg',             // Larger shadow on hover
          }}
          _active={{
            transform: 'translateY(0)',  // Revert on click
            boxShadow: 'md',             // Smaller shadow on click
          }}
          transition="all 0.2s" // Smooth transition for hover/active effects
          fontSize="xl" // Larger font size for button text
          fontWeight="bold" // Bold text for emphasis
        >
          Volver al Login
        </Button>
      </VStack>
    </Flex>
  );
};
