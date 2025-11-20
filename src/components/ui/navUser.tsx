import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
//import { ChevronLeftIcon } from "@chakra-ui/icons"; // Importar el icono de flecha hacia la izquierda
import { ProfileIcon } from "@/components/ui/icons"; // Asegúrate de que esta ruta sea correcta
import { useNavigate } from "react-router-dom";
import { useColorModeValue } from "@/components/ui/color-mode"
import TopActionButton from "@/components/ui/TopActionButton";

// Definición de colores para una mejor gestión y consistencia
const UniversityColors = {
  wine: "#800000",
  darkWine: "#5A0000",
  softWine: "#A63C3C",
  lightWine: "#B85C5C",
  white: "#FFFFFF",
  black: "#1A1A1A",
  gray: "#64748B",
  lightGray: "#F8F9FA",
  darkGray: "#2D3748",
  border: "#E2E8F0",
  shadow: "rgba(128, 0, 0, 0.1)",
};


const NavBarUser = () => {
  const userEmail = localStorage.getItem("userName") || "Usuario";
  // Usamos el nombre antes del "@" para una bienvenida más personal
  const userNameOnly = userEmail.split("@")[0].charAt(0).toUpperCase() + userEmail.split("@")[0].slice(1);
  const navigate = useNavigate();

  // Color de fondo adaptable si se fuera a usar el modo oscuro, aunque aquí se fuerza el blanco para la barra de navegación
  const navBg = useColorModeValue(UniversityColors.white, UniversityColors.darkGray);
  const currentPath = window.location.pathname;

  const handleCerrarSesion = () => {
    localStorage.clear();
    navigate("/");
  };
  

  const menuItems = [
    { 
      path: "/Home", 
      label: "Inicio"
    },
    { 
      path: "/EventosUsuario",  
      label: "Mis Eventos"
    },
    { 
      path: "/Sugerencias", 
      label: "Sugerencias"
    },
  ];

  // Obtener iniciales del nombre para el avatar
  const getInitials = (name: string) => {
    return name
      .split(/\s+/) // Dividir por espacios
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Box
      bg={navBg}
      borderBottom="2px solid"
      borderColor={UniversityColors.border}
      boxShadow="0 6px 20px rgba(225, 217, 217, 0.1)"
      position="sticky"
      top={0}
      zIndex={1000}
    >
      {/* ===================== ENCABEZADO PRINCIPAL (Color Vino) ===================== */}
      <Box 
        bg={`linear-gradient(135deg, ${UniversityColors.wine} 0%, ${UniversityColors.darkWine} 100%)`}
        py={5}
        px={{ base: 4, md: 6 }}
      >
        <Flex
          maxW="1400px"
          mx="auto"
          justify="space-between"
          align="center"
          gap={4}
        >
          {/* Logo, Botón Atrás y Bienvenida */}
          <Flex align="center" gap={{ base: 3, md: 6 }}>
          

            {/* Avatar con iniciales */}
            <Box
              bg={UniversityColors.white}
              color={UniversityColors.wine}
              borderRadius="full"
              w={{ base: "45px", md: "55px" }}
              h={{ base: "45px", md: "55px" }}
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontWeight="bold"
              fontSize={{ base: "lg", md: "xl" }}
              boxShadow="0 4px 12px rgba(0, 0, 0, 0.2)"
              border="3px solid"
              borderColor={UniversityColors.lightWine}
            >
              {getInitials(userNameOnly)}
            </Box>

            {/* Texto de bienvenida */}
            <Flex direction="column" gap={0}>
              <Text
                fontSize={{ base: "xs", md: "sm" }}
                color={UniversityColors.white}
                opacity={0.85}
                fontWeight="medium"
                letterSpacing="widest"
                textTransform="uppercase"
              >
                Bienvenido de nuevo
              </Text>
              <Heading
                size={{ base: "lg", md: "xl" }}
                color={UniversityColors.white}
                letterSpacing="-0.5px"
                fontWeight="700"
                lineHeight="short"
              >
                {userNameOnly}
              </Heading>
            </Flex>
          </Flex>

          {/* Acciones del usuario */}
          <Flex align="center" gap={3}>
            <TopActionButton
              ariaLabel="Ver perfil"
              onClick={() => navigate("/perfil")}
              size="lg"
              fontSize="2xl"
            >
              <ProfileIcon />
            </TopActionButton>

            <Button
              bg={UniversityColors.white}
              color={UniversityColors.wine}
              onClick={handleCerrarSesion}
              size="lg"
              px={6}
              borderRadius="full"
              fontWeight="bold"
              fontSize={{ base: "sm", md: "md" }}
              boxShadow="0 4px 12px rgba(0, 0, 0, 0.1)"
              transition="all 0.2s"
              border="2px solid transparent"
              _hover={{
                bg: UniversityColors.lightGray,
                transform: "translateY(-1px)",
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.15)",
                borderColor: UniversityColors.wine,
              }}
              _active={{ transform: "translateY(0px)" }}
              display={{ base: "none", md: "flex" }} // Ocultar en móvil si es necesario
            >
              Cerrar sesión
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* ===================== MENÚ DE NAVEGACIÓN (Blanco) ===================== */}
      <Flex
        //maxW="1400px"
        mx="auto"
        py={3}
        px={{ base: 4, md: 6 }}
        gap={4}
        justify="flex-start"
        align="center"
        bg={UniversityColors.wine}
        _dark={{ bg: UniversityColors.white }}
      >
        {menuItems.map((item) => {
          const isActive = currentPath === item.path;

          return (
            <Button
              key={item.path}
              onClick={() => navigate(item.path)}
              px={{ base: 4, md: 6 }}
              py={{ base: 5, md: 6 }}
              borderRadius="lg"
              fontSize={{ base: "sm", md: "md" }}
              fontWeight={isActive ? "extrabold" : "semibold"}
              bg={isActive ? UniversityColors.wine : UniversityColors.white}
              color={isActive ? UniversityColors.white : UniversityColors.darkGray}
              border="2px solid"
              borderColor={isActive ? UniversityColors.wine : UniversityColors.border}
              transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
              boxShadow={isActive ? "0 4px 12px rgba(128, 0, 0, 0.25)" : "0 2px 8px rgba(0, 0, 0, 0.05)"}
              position="relative"
              overflow="hidden"
              _hover={{
                bg: isActive
                  ? UniversityColors.darkWine
                  : UniversityColors.lightGray,
                color: isActive ? UniversityColors.wine : UniversityColors.wine,
                transform: "translateY(-2px)",
                boxShadow: isActive 
                  ? "0 8px 20px rgba(128, 0, 0, 0.3)" 
                  : "0 6px 16px rgba(128, 0, 0, 0.15)",
                borderColor: UniversityColors.wine,
              }}
              _active={{ 
                transform: "translateY(-1px)",
                boxShadow: isActive 
                  ? "0 4px 12px rgba(128, 0, 0, 0.2)" 
                  : "0 2px 8px rgba(128, 0, 0, 0.1)"
              }}
            >
              <Flex align="center" gap={2}>
                <Text fontSize={{ base: "md", md: "lg" }}></Text>
                <Text>{item.label}</Text>
              </Flex>
            </Button>
          );
        })}
      </Flex>

      {/* Línea decorativa inferior (Más sutil) */}
      <Box
        h="1px"
        bg={`linear-gradient(90deg, ${UniversityColors.lightGray} 0%, ${UniversityColors.softWine} 50%, ${UniversityColors.lightGray} 100%)`}
        opacity={0.7}
      />
    </Box>
  );
};

export default NavBarUser;