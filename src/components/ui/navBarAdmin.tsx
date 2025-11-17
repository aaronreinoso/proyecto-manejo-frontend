import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { ProfileIcon } from "@/components/ui/icons";
import TopActionButton from "@/components/ui/TopActionButton";
import { useNavigate } from "react-router-dom";

const UniversityColors = {
  wine: "#800000",
  darkWine: "#600000",
  lightWine: "#F5E6E8",
  white: "#FFFFFF",
  black: "#1A1A1A",
  gray: "#666666",
  lightGray: "#F7FAFC",
  border: "#E2E8F0"
};

const NavBarAdmin = () => {
  const userEmail = localStorage.getItem("userName") || "Usuario";
  const userNameOnly = userEmail.split("@")[0];
  const navigate = useNavigate();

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

  const currentPath = window.location.pathname;

  return (
    <Box 
      bg={UniversityColors.white}
      borderBottom="1px solid"
      borderColor={UniversityColors.border}
    >
      {/* Header Principal */}
      <Box bg={UniversityColors.white}>
        <Flex
          maxW="1400px"
          mx="auto"
          direction="row"
          justify="space-between"
          align="center"
          py={4}
          px={{ base: 4, md: 8 }}
        >
          {/* Saludo Simple */}
          <Flex align="center" gap={2}>
            <Text 
              fontSize={{ base: "sm", md: "md" }}
              color={UniversityColors.gray}
              fontWeight="normal"
            >
              Bienvenido de nuevo
            </Text>
            <Heading 
              size={{ base: "md", md: "lg" }}
              color={UniversityColors.black}
              fontWeight="bold"
            >
              {userNameOnly}
            </Heading>
          </Flex>

          {/* Acciones */}
          <Flex align="center" gap={3}>
            <TopActionButton
              ariaLabel="Ver perfil"
              onClick={() => navigate("/perfil")}
            >
              <ProfileIcon />
            </TopActionButton>

            <Button 
              bg={UniversityColors.wine}
              color={UniversityColors.white}
              onClick={handleCerrarSesion}
              size="md"
              _hover={{ 
                bg: UniversityColors.darkWine,
                transform: "translateY(-1px)",
                boxShadow: "lg"
              }}
              _active={{
                transform: "translateY(0px)"
              }}
              fontWeight="semibold"
              px={6}
              borderRadius="md"
              transition="all 0.2s"
              boxShadow="sm"
            >
              Cerrar sesión
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* Menú de navegación */}
      <Box 
        bg={UniversityColors.white}
        borderTop="3px solid"
        borderColor={UniversityColors.wine}
      >
        <Flex 
          maxW="1400px"
          mx="auto"
          wrap="wrap" 
          gap={2}
          py={3}
          px={{ base: 4, md: 8 }}
          justify="flex-start"
        >
          {menuItems.map((item) => {
            const isActive = currentPath === item.path;
            
            return (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                bg={isActive ? UniversityColors.wine : UniversityColors.white}
                color={isActive ? UniversityColors.white : UniversityColors.black}
                border="2px solid"
                borderColor={isActive ? UniversityColors.wine : UniversityColors.border}
                _hover={{ 
                  bg: isActive ? UniversityColors.darkWine : UniversityColors.lightGray,
                  borderColor: UniversityColors.wine,
                  transform: "translateY(-2px)",
                  boxShadow: "md"
                }}
                _active={{
                  transform: "translateY(0px)"
                }}
                fontWeight={isActive ? "bold" : "medium"}
                fontSize="md"
                px={6}
                py={5}
                borderRadius="md"
                transition="all 0.2s"
                boxShadow={isActive ? "sm" : "none"}
              >
                {item.label}
              </Button>
            );
          })}
        </Flex>
      </Box>
    </Box>
  );
};

export default NavBarAdmin;