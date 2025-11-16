import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import NavBar from "@/components/ui/NavBar";

export default function Home() {
  const roleName = localStorage.getItem("roleName");
  const userEmail = localStorage.getItem("userName") || "Usuario";
  const userNameOnly = userEmail.includes("@")
    ? userEmail.split("@")[0]
    : userEmail;

  return (
    <Box minH="100vh" bg="gray.100">
      {/* Navbar dinámico */}
      <NavBar />

      {/* Contenido */}
      <Flex align="center" justify="center" mt={10}>
        <Box
          bg="white"
          p={8}
          borderRadius="2xl"
          boxShadow="xl"
          textAlign="center"
          maxW="500px"
          w="90%"
        >
          <Heading mb={4}>
            {roleName === "Administrador"
              ? "Panel de Administración"
              : "Inicio de Usuario"}
          </Heading>

          <Text fontSize="lg" mb={4}>
            Bienvenido, <b>{userNameOnly}</b>
          </Text>

          <Text color="gray.600">
            {roleName === "Administrador"
              ? "Puedes gestionar usuarios, eventos y sugerencias desde el menú superior."
              : "Puedes explorar eventos y enviar sugerencias desde el menú superior."}
          </Text>
        </Box>
      </Flex>
    </Box>
  );
}
