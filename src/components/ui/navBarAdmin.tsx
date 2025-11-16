import { ProfileIcon } from "@/components/ui/icons";
import TopActionButton from "@/components/ui/TopActionButton";
import { Colors } from "@/theme/Colors";
import { Box, Button, Flex, Heading, } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const NavBarAdmin = () => {
  const userEmail = localStorage.getItem("userName") || "Usuario";
  const userNameOnly = userEmail.split("@")[0];
  const navigate = useNavigate();

  const handleCerrarSesion = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <Box>
      {/* Header */}
      <Flex
        direction={{ base: "column", md: "row" }}
        justifyContent="space-between"
        alignItems="center"
        my={10}
        gap={4}
        flexWrap="wrap"
      >
        <Flex alignItems="center" gap={2}>
          <Heading size={{ base: "md", md: "xl" }}>{`Hola, ${userNameOnly}.`}</Heading>
        </Flex>

        <Flex alignItems="center" gap={2}>
          <TopActionButton
            ariaLabel="Perfil"
            fontSize="2xl"
            onClick={() => navigate("/perfil")}
          >
            <ProfileIcon />
          </TopActionButton>

          <Button bg="black" color="white" onClick={handleCerrarSesion}>
            Cerrar sesión
          </Button>
        </Flex>
      </Flex>

      {/* Opciones del menú */}
      <Flex wrap="wrap" gap={3} mb={6}>
        {[
          { path: "/Home", label: "Inicio" },
          { path: "/GestionUsuarios", label: "Usuarios" },
          { path: "/GesstionEventos", label: "Eventos" },
          { path: "/Sugerencias", label: "Sugerencias" },
        ].map((item) => (
          <Button
            key={item.path}
            onClick={() => navigate(item.path)}
            bg={window.location.pathname === item.path ? Colors.primaryColor : "white"}
            color={window.location.pathname === item.path ? "white" : "black"}
            _hover={{ bg: Colors.hoverColor }}
          >
            {item.label}
          </Button>
        ))}
      </Flex>
    </Box>
  );
};

export default NavBarAdmin;
