import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { ProfileIcon } from "@/components/ui/icons";
import TopActionButton from "@/components/ui/TopActionButton";
import { useNavigate } from "react-router-dom";
import { useColorModeValue } from "@/components/ui/color-mode";

// 🎨 MISMO PALETA USADA EN NAVBAR USER
const UniversityColors = {
  wine: "#800000",
  darkWine: "#5A0000",
  softWine: "#A63C3C",
  lightWine: "#B85C5C",
  white: "#FFFFFF",
  darkGray: "#2D3748",
  lightGray: "#F8F9FA",
  border: "#E2E8F0",
  shadow: "rgba(128, 0, 0, 0.1)",
};

const NavBarAdmin = () => {
  const userEmail = localStorage.getItem("userName") || "Administrador";
  const userNameOnly = userEmail.split("@")[0].charAt(0).toUpperCase() + userEmail.split("@")[0].slice(1);
  const navigate = useNavigate();

  const currentPath = window.location.pathname;

  const handleCerrarSesion = () => {
    localStorage.clear();
    navigate("/");
  };

  const menuItems = [
    { path: "/Home", label: "Inicio" },
    { path: "/GestionUsuarios", label: "Usuarios" },
    { path: "/GestionEventos", label: "Eventos" },
    { path: "/Sugerencias", label: "Sugerencias" },
  ];

  // Avatar con iniciales
  const getInitials = (name: string) =>
    name.split(/\s+/).map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const navBg = useColorModeValue(UniversityColors.white, UniversityColors.darkGray);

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
      {/* ===================== ENCABEZADO PRINCIPAL (IGUAL AL USER) ===================== */}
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
          {/* Avatar + Nombre */}
          <Flex align="center" gap={{ base: 3, md: 6 }}>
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
              boxShadow="0 4px 12px rgba(0,0,0,0.2)"
              border="3px solid"
              borderColor={UniversityColors.lightWine}
            >
              {getInitials(userNameOnly)}
            </Box>

            <Flex direction="column">
              <Text
                fontSize={{ base: "xs", md: "sm" }}
                color={UniversityColors.white}
                opacity={0.85}
                fontWeight="medium"
                letterSpacing="widest"
                textTransform="uppercase"
              >
                Panel Administrativo
              </Text>

              <Heading
                size={{ base: "lg", md: "xl" }}
                color={UniversityColors.white}
                letterSpacing="-0.5px"
                fontWeight="700"
              >
                {userNameOnly}
              </Heading>
            </Flex>
          </Flex>

          {/* Acciones */}
          <Flex align="center" gap={3}>
            <TopActionButton
              ariaLabel="Ver perfil"
              onClick={() => navigate("/perfilAdmin")}
              size="lg"
              fontSize="2xl"
            >
              <ProfileIcon />
            </TopActionButton>

            <Button
              //bg={UniversityColors.white}
              color={UniversityColors.wine}
              onClick={handleCerrarSesion}
              size="lg"
              px={6}
              borderRadius="full"
              fontWeight="bold"
              fontSize={{ base: "sm", md: "md" }}
              boxShadow="0 4px 12px rgba(0,0,0,0.1)"
              transition="0.2s"
              border="2px solid transparent"
              _hover={{
                bg: UniversityColors.border,
                transform: "translateY(-1px)",
                borderColor: UniversityColors.wine,
                boxShadow: "0 6px 16px rgba(0,0,0,0.15)"
              }}
            >
              Cerrar sesión
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* ===================== MENÚ NAV (MISMO ESTILO USER) ===================== */}
      <Flex
        //maxW="1400px"
        mx="auto"
        py={3}
        px={{ base: 4, md: 6 }}
        gap={4}
        justify="flex-start"
        bg={UniversityColors.white}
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
              transition="0.3s"
              boxShadow={isActive ? "0 4px 12px rgba(128,0,0,0.25)" : "0 2px 8px rgba(0,0,0,0.05)"}
              _hover={{
                bg: isActive ? UniversityColors.darkWine : UniversityColors.lightGray,
                color: isActive ? UniversityColors.white : UniversityColors.wine,
                transform: "translateY(-2px)",
                borderColor: UniversityColors.wine,
                boxShadow: "0 8px 20px rgba(128,0,0,0.15)"
              }}
            >
              {item.label}
            </Button>
          );
        })}
      </Flex>

      {/* Línea decorativa final */}
      <Box
        h="1px"
        bg={`linear-gradient(90deg, ${UniversityColors.lightGray} 0%, ${UniversityColors.softWine} 50%, ${UniversityColors.lightGray} 100%)`}
        opacity={0.7}
      />
    </Box>
  );
};

export default NavBarAdmin;
