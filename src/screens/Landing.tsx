import Navbar from "../components/ui/navLanding";
import { Box, Heading, SimpleGrid, Text } from "@chakra-ui/react";

const eventos = [
  { id: 1, titulo: "Evento 1", descripcion: "Descripción evento 1" },
  { id: 2, titulo: "Evento 2", descripcion: "Descripción evento 2" },
  { id: 3, titulo: "Evento 3", descripcion: "Descripción evento 3" }
];

export default function Landing() {
  return (
    <Box bg="gray.100" minH="100vh">
      <Navbar />
      <Box maxW="900px" mx="auto" p={6}>
        <Heading mb={6}>Eventos Actuales</Heading>
        <SimpleGrid columns={3} padding={4}>
          {eventos.map(ev => (
            <Box key={ev.id} p={4} bg="white" boxShadow="md" borderRadius="md">
              <Text fontWeight="bold">{ev.titulo}</Text>
              <Text>{ev.descripcion}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    </Box>
  );
}