import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <Flex minH="100vh" align="center" justify="center" bg="gray.100">
      <Box bg="white" p={8} borderRadius="2xl" boxShadow="xl" textAlign="center" maxW="400px" width="100%">
        <Heading mb={4}>Bienvenido al Home</Heading>
        <Text mb={8}>Has iniciado sesión correctamente.</Text>
        <Button colorScheme="red" onClick={handleLogout}>
          Cerrar sesión
        </Button>
      </Box>
    </Flex>
  );
}