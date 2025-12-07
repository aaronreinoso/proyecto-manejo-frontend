import NavBar from "@/components/ui/NavBar";
import ListUsuarios from "@/components/ui/Usuarios/listUsuarios";
import { useThemeColors } from "../hooks/useThemeColors";
import { Box } from "@chakra-ui/react";

const GestionUsuarios = () => {
  const colors = useThemeColors();
  
  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      <ListUsuarios />
    </Box>
  );
};

export default GestionUsuarios;