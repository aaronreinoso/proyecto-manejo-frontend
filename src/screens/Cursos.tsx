import Navbar from "../components/ui/navLanding";
import Footer from "../components/ui/Footer";
import {
  Box,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  HStack,
  Button,
  Input,
  Badge
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ClientAxios from "@/config/axios";
import { useColorModeValue } from "@/components/ui/color-mode";

const UniversityColors = {
  wine: "#800000",
  darkWine: "#600000",
  lightWine: "#F5E6E8",
};

export default function Cursos() {
  const navigate = useNavigate();

  const [eventos, setEventos] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");

  // 🎨 Colores adaptativos
  const bgColor = useColorModeValue("#F8F9FA", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const textPrimary = useColorModeValue("gray.900", "white");
  const textSecondary = useColorModeValue("#64748B", "gray.400");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const inputBg = useColorModeValue("white", "gray.700");
  const hoverBorderColor = useColorModeValue(
    UniversityColors.wine,
    UniversityColors.lightWine
  );

  // 🔥 Cargar eventos reales
  const loadEventos = async () => {
    try {
      const { data } = await ClientAxios.get("/eventos/simple");
      setEventos(data);
    } catch (error) {
      console.error("Error cargando eventos:", error);
    }
  };

  useEffect(() => {
    loadEventos();
  }, []);

  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />

      {/* Hero */}
      <Box
        bg={UniversityColors.wine}
        color="white"
        py={16}
        px={4}
        textAlign="center"
      >
        <VStack gap={4} maxW="900px" mx="auto">
          <Heading fontSize={{ base: "3xl", md: "5xl" }} fontWeight="bold">
            Catálogo de Eventos
          </Heading>
          <Text fontSize={{ base: "md", md: "xl" }} opacity={0.95}>
            Descubre nuestra oferta académica diseñada para impulsar tu formación
          </Text>
        </VStack>
      </Box>

      {/* Buscador */}
      <Box maxW="1200px" mx="auto" px={4} py={8}>
        <HStack mb={8} gap={4} flexWrap="wrap">
          <Input
            placeholder="Buscar eventos..."
            bg={inputBg}
            color={textPrimary}
            size="lg"
            flex="1"
            minW="250px"
            borderColor={borderColor}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            _placeholder={{ color: textSecondary }}
            _hover={{ borderColor: UniversityColors.wine }}
            _focus={{
              borderColor: UniversityColors.wine,
              boxShadow: `0 0 0 1px ${UniversityColors.wine}`,
            }}
          />
          <Button bg={UniversityColors.wine} color="white" size="lg" _hover={{ bg: UniversityColors.darkWine }}>
            Buscar
          </Button>
        </HStack>

        {/* Grid dinámico */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
          {eventos
            .filter((e) =>
              e.nombre_evento.toLowerCase().includes(busqueda.toLowerCase())
            )
            .map((evento) => (
              <Box
                key={evento.id_evento}
                bg={cardBg}
                p={6}
                borderRadius="xl"
                boxShadow="0 4px 6px rgba(0,0,0,0.07)"
                border="1px solid"
                borderColor={borderColor}
                transition="all 0.3s"
                _hover={{
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 12px rgba(0,0,0,0.15)",
                  borderColor: hoverBorderColor,
                }}
              >
                <VStack align="stretch" gap={4}>
                  
                  {/* Imagen */}
                  <Box
                    h="160px"
                    w="100%"
                    borderRadius="lg"
                    overflow="hidden"
                    bg="gray.200"
                  >
                    <img
                      src={evento.imagen_url || "/placeholder.jpg"}
                      alt={evento.nombre_evento}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </Box>

                  {/* Tipo de evento */}
                  <Badge
                    fontSize="0.8em"
                    bg={UniversityColors.lightWine}
                    color={UniversityColors.wine}
                    w="fit-content"
                    borderRadius="md"
                    px={2}
                    py={1}
                  >
                    {evento.tipo_evento?.nombre_tipo || "EVENTO"}
                  </Badge>

                  <Box>
                    <Heading size="md" mb={2} color={textPrimary}>
                      {evento.nombre_evento}
                    </Heading>

                    <Text fontSize="sm" color={textSecondary} >
                      {evento.descripcion}
                    </Text>
                  </Box>

                  <Button
                    w="full"
                    bg={UniversityColors.wine}
                    color="white"
                    _hover={{ bg: UniversityColors.darkWine }}
                    onClick={() => navigate(`/eventoInfo/${evento.id_evento}`)}
                    fontWeight="600"
                  >
                    Ver Detalles
                  </Button>
                </VStack>
              </Box>
            ))}
        </SimpleGrid>
      </Box>

      <Footer />
    </Box>
  );
}
