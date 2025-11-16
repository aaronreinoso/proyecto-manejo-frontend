import NavBar from "@/components/ui/NavBar";
import ListUsuarios from "@/components/ui/Usuarios/listUsuarios";
import { Colors } from "@/theme/Colors";
import { Box } from "@chakra-ui/react";

const GestionUsuarios = () => {
  return (
    
    <Box bg={Colors.pageBgColor} minH="100vh">
     <NavBar />
      <ListUsuarios />
    </Box>
  );
};

export default GestionUsuarios;