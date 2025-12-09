import NavBar from "@/components/ui/NavBar";
import ListUsuarios from "@/components/ui/Usuarios/listUsuarios";
import { useThemeColors } from "../hooks/useThemeColors";
import { Box, Container, Heading, Text, Stack } from "@chakra-ui/react";
import { useColorModeValue } from "@/components/ui/color-mode";

const GestionUsuarios = () => {
  const colors = useThemeColors();
  
  // Colores adaptativos para modo claro/oscuro
  const headingColor = useColorModeValue('gray.800', 'white');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');
  
  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      
      {/* Header Section con espaciado y diseño mejorado */}
      <Container maxW="container.xl" py={8}>
        <Stack gap={2} mb={8}>
          <Heading 
            as="h1" 
            size="2xl" 
            color={headingColor}
            fontWeight="bold"
          >
            Gestión de Usuarios
          </Heading>
          <Text 
            fontSize="lg" 
            color={subtitleColor}
          >
            Administra los usuarios del sistema, crea nuevos perfiles y gestiona permisos
          </Text>
        </Stack>

        {/* Contenedor de la lista con mejor presentación */}
        <Box
          bg={useColorModeValue('white', 'gray.800')}
          borderRadius="xl"
          boxShadow="lg"
          p={6}
        >
          <ListUsuarios />
        </Box>
      </Container>
    </Box>
  );
};

export default GestionUsuarios;