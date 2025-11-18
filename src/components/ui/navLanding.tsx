import { Flex, Button, Text, Box, HStack, Link, Icon } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { FaGraduationCap } from 'react-icons/fa'; // Icono para el logo

// 🔴 COLORES CORPORATIVOS UTA
const PRIMARY_UTA_RED = "#800000"; 
const ACCENT_UTA_RED = "#cc0000";
const DARK_TEXT_UTA = "#555555";
const CLEAN_WHITE = "#FFFFFF";

const NavLink: React.FC<{ to: string, children: React.ReactNode }> = ({ to, children }) => (
    <Link
        href={to}
        px={3}
        py={2}
        borderRadius="md"
        color={DARK_TEXT_UTA}
        fontWeight="medium"
        _hover={{
            bg: 'gray.100', 
            color: PRIMARY_UTA_RED 
        }}
        transition="all 0.2s"
    >
        {children}
    </Link>
);

export default function Navbar() {
  const navigate = useNavigate();
  
  return (
    <Box 
      bg={CLEAN_WHITE} 
      boxShadow="sm"
      borderBottom="1px solid" 
      borderColor="gray.200"
    >
      <Flex 
        as="nav" 
        w="100%" 
        maxW="1100px" 
        mx="auto" 
        py={3} 
        px={{ base: 4, md: 8 }} 
        align="center"
        justifyContent="space-between" 
      >

        {/* 🎓 Logo y Título */}
        <HStack align="center">
            <Icon as={FaGraduationCap} w={6} h={6} color={PRIMARY_UTA_RED} /> 
            <Text 
              fontWeight="extrabold"
              fontSize={{ base: "lg", md: "xl" }} 
              color={PRIMARY_UTA_RED} // Título principal en Rojo Vino
            >
              Portal Académico
            </Text>
        </HStack>

        {/* 🔗 Enlaces de Navegación */}
        <HStack display={{ base: 'none', md: 'flex' }}>
            <NavLink to="/">Inicio</NavLink>
            <NavLink to="/cursos">Cursos</NavLink>
            <NavLink to="/nosotros">Nosotros</NavLink>
        </HStack>

        <Button 
          bg={PRIMARY_UTA_RED} 
          color={CLEAN_WHITE} 
          fontWeight="bold"
          _hover={{ 
            bg: ACCENT_UTA_RED,
          }}
          size="md"
          onClick={() => navigate("/login")}
        >
          Iniciar Sesión
        </Button>
      </Flex>
    </Box>
  );
}