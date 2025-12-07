import { Button, Flex, Text, VStack } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useThemeColors } from "../hooks/useThemeColors";

export const AccesoDenegado = () => {
  const colors = useThemeColors();
  const navigate = useNavigate();

  const handleIrAlLogin = () => {
    navigate("/", {});
  };

  return (
    <Flex
      minH="100vh"
      alignItems="center"
      justifyContent="center"
      bg={colors.background}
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
          color={colors.primary}
          textShadow="1px 1px 2px rgba(0,0,0,0.1)"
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
          bg={colors.primary}
          color="white"
          size="lg"
          px={8}
          py={6}
          borderRadius="full"
          _hover={{
            bg: colors.accent,
            transform: 'translateY(-2px)',
            boxShadow: 'lg',
          }}
          _active={{
            transform: 'translateY(0)',
            boxShadow: 'md',
          }}
          transition="all 0.2s"
          fontSize="xl"
          fontWeight="bold"
        >
          Volver al Login
        </Button>
      </VStack>
    </Flex>
  );
};