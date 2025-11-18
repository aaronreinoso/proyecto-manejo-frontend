import {
  Box,
  Heading,
  Input,
  VStack,
  HStack,
  Text,
  SimpleGrid,
  Spinner,
  Center,
  Alert,
} from "@chakra-ui/react";
import { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import Footer from "@/components/ui/Footer";
import EventCard from "@/components/ui/eventCard"; 

// --- Paleta de Colores ---
const UniversityColors = {
  wine: "#800000",
  darkWine: "#600000",
  lightGray: "#F8F9FA",
  white: "#FFFFFF",
  black: "#1A1A1A",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  mediumGray: "#E2E8F0",
};

// --- Interfaces de Datos ---
interface Evento {
  id_evento: string;
  nombre_evento: string;
  numero_horas?: number;
  estado?: string;
  imagen_url?: string;
}

export default function EventosUsuario() {
  const navigate = useNavigate();

  // --- Estados ---
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listas maestras
  const [eventosInscritoMaster, setEventosInscritoMaster] = useState<Evento[]>([]);
  const [eventosEncargadoMaster, setEventosEncargadoMaster] = useState<Evento[]>([]);

  // --- Carga de Datos ---
  useEffect(() => {
    const fetchEventosUsuario = async () => {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        setError("No se pudo identificar al usuario. Por favor, inicie sesión.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [resInscrito, resEncargado] = await Promise.all([
          ClientAxios.get<Evento[]>(`/eventos/estudiante/${userId}`),
          ClientAxios.get<Evento[]>(`/eventos/encargados/${userId}`)
        ]);

        setEventosInscritoMaster(resInscrito.data);
        setEventosEncargadoMaster(resEncargado.data);

      } catch (err: any) {
        console.error("Error al cargar eventos:", err);
        const errorMsg = err.response?.data?.message || "No se pudieron cargar los eventos.";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchEventosUsuario();
  }, []);

  // --- Filtrado ---
  const term = searchTerm.toLowerCase();
  const eventosInscritoFiltrados = eventosInscritoMaster.filter(e =>
    e.nombre_evento.toLowerCase().includes(term)
  );
  const eventosEncargadoFiltrados = eventosEncargadoMaster.filter(e =>
    e.nombre_evento.toLowerCase().includes(term)
  );

  // --- Renderizado: Carga ---
  if (loading) {
    return (
      <Box bg={UniversityColors.lightGray} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={UniversityColors.wine} />
          <Text ml={4} color={UniversityColors.textSecondary}>Cargando tus eventos...</Text>
        </Center>
        <Footer />
      </Box>
    );
  }

  // --- Renderizado: Error ---
  if (error) {
    return (
      <Box bg={UniversityColors.lightGray} minH="100vh">
        <NavBar />
        <Box maxW="1200px" mx="auto" px={4} py={8}>
          <Alert.Root status="error" borderRadius="md">
            {error}
          </Alert.Root>
        </Box>
        <Footer />
      </Box>
    );
  }

  // --- Renderizado: Principal ---
  return (
    <Box bg={UniversityColors.lightGray} minH="100vh">
      <NavBar />

      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={8}>
        
        {/* --- Barra de Búsqueda Personalizada (Sin InputGroup) --- */}
        <Box position="relative" mb={10} maxW="700px" mx="auto">
            {/* Ícono posicionado absolutamente */}
            {/* Input con padding izquierdo para no tapar el ícono */}
            <Input
                placeholder="Buscar en mis eventos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                bg={UniversityColors.white}
                borderColor={UniversityColors.borderColor}
                color={UniversityColors.black}
                pl={12} // Espacio para el ícono
                size="lg"
                _placeholder={{ color: UniversityColors.textSecondary }}
                _focus={{
                    borderColor: UniversityColors.wine,
                    boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                }}
                _dark={{ 
                    bg: UniversityColors.white, 
                    color: UniversityColors.black, 
                    borderColor: UniversityColors.borderColor 
                }}
            />
        </Box>

        {/* --- Sección "Inscrito en" --- */}
        <VStack align="stretch" padding={4} mb={10}>
          <Heading size="lg" color={UniversityColors.black} mb={2} textAlign="left">
            Inscrito en
          </Heading>
          
          <Box 
            overflowX="auto" 
            pb={4}
            
          >
            <HStack padding={6} minW="max-content">
              {eventosInscritoFiltrados.length > 0 ? (
                eventosInscritoFiltrados.map((evento) => (
                  <EventCard
                    key={evento.id_evento}
                    nombre={evento.nombre_evento}
                    imagenUrl={evento.imagen_url}
                    onClick={() => navigate(`/Evento/${evento.id_evento}`)}
                  />
                ))
              ) : (
                <Text color={UniversityColors.textSecondary} px={2}>
                  {searchTerm ? "No se encontraron eventos." : "No estás inscrito en ningún evento."}
                </Text>
              )}
            </HStack>
          </Box>
        </VStack>

        {/* --- Sección "Encargado de" --- */}
        <VStack align="stretch" padding={4}>
          <Heading size="lg" color={UniversityColors.black} mb={2} textAlign="left">
            Encargado de
          </Heading>

          <Box 
            maxH="700px"
            overflowY="auto" 
            pr={4}
            
          >
            {eventosEncargadoFiltrados.length > 0 ? (
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {eventosEncargadoFiltrados.map((evento) => (
                  <EventCard
                    key={evento.id_evento}
                    nombre={evento.nombre_evento}
                    imagenUrl={evento.imagen_url}
                    duracion={evento.numero_horas}
                    estado={evento.estado}
                    onClick={() => navigate(`/Evento/${evento.id_evento}`)} 
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Text color={UniversityColors.textSecondary} px={2}>
                {searchTerm ? "No se encontraron eventos." : "No estás a cargo de ningún evento."}
              </Text>
            )}
          </Box>
        </VStack>

      </Box>

      <Footer />
    </Box>
  );
}
