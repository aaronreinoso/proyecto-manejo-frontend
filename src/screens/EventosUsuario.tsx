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
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientAxios from '@/config/axios';
import NavBar from '@/components/ui/NavBar';
import Footer from '@/components/ui/Footer';
import EventCard from '@/components/ui/eventCard';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useColorModeValue } from '@/components/ui/color-mode';
import { toaster } from '@/components/ui/toaster';

interface Evento {
  id_evento: string;
  nombre_evento: string;
  numero_horas?: number;
  estado?: string;
  imagen_url?: string;
  id_inscripcion?: string;
  estado_inscripcion?: string; // 🟢 AGREGADO
}

export default function EventosUsuario() {
  const navigate = useNavigate();
  const colors = useThemeColors();

  // Colores adaptativos
  const bgColor = useColorModeValue('#F8F9FA', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textPrimary = useColorModeValue('black', 'white');
  const textSecondary = useColorModeValue('#64748B', 'gray.400');
  const borderColor = useColorModeValue('#CBD5E0', 'gray.600');

  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [eventosInscritoMaster, setEventosInscritoMaster] = useState<Evento[]>(
    [],
  );
  const [eventosEncargadoMaster, setEventosEncargadoMaster] = useState<
    Evento[]
  >([]);

  useEffect(() => {
    const fetchEventosUsuario = async () => {
      const userId = localStorage.getItem('userId');

      if (!userId) {
        setError(
          'No se pudo identificar al usuario. Por favor, inicie sesión.',
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [resInscrito, resEncargado] = await Promise.all([
          ClientAxios.get<Evento[]>(`/eventos/estudiante/${userId}`),
          ClientAxios.get<Evento[]>(`/eventos/encargados/${userId}`),
        ]);

        setEventosInscritoMaster(resInscrito.data);
        setEventosEncargadoMaster(resEncargado.data);
      } catch (err: unknown) {
        console.error('Error al cargar eventos:', err);
        const errorMsg =
          err instanceof Error && 'response' in err
            ? (
                err as {
                  response?: { data?: { message?: string } };
                }
              ).response?.data?.message
            : 'No se pudieron cargar los eventos.';
        setError(errorMsg || 'No se pudieron cargar los eventos.');
      } finally {
        setLoading(false);
      }
    };

    fetchEventosUsuario();
  }, []);

  const term = searchTerm.toLowerCase();
  const eventosInscritoFiltrados = eventosInscritoMaster.filter((e) =>
    e.nombre_evento.toLowerCase().includes(term),
  );
  const eventosEncargadoFiltrados = eventosEncargadoMaster.filter((e) =>
    e.nombre_evento.toLowerCase().includes(term),
  );

 

  // 2. Modificar la función handleNavigateEstudiante
const handleNavigateEstudiante = (evento: Evento) => {
    if (!evento.id_inscripcion) {
       console.warn('Falta id_inscripcion');
       return;
    }

    // 🟢 LÓGICA DE REDIRECCIÓN SEGÚN ESTADO
    if (evento.estado_inscripcion === 'PENDIENTE_PAGO') {
        // Ir a subir comprobante
        navigate(`/subir-comprobante/${evento.id_inscripcion}`);
    } else if (evento.estado_inscripcion === 'PAGO_ENVIADO') {
        // Opcional: Mostrar alerta o ir a detalle bloqueado
        toaster.create({ 
            title: "En Revisión", 
            description: "Tu comprobante está siendo validado por el responsable.", 
            type: "info" 
        });
    } else {
        // Ir al Aula Virtual (Inscrito/Aprobado)
        navigate(`/AulaVirtual/${evento.id_evento}/${evento.id_inscripcion}`);
    }
};

  const handleNavigateDocente = (idEvento: string | number) => {
    navigate(`/AulaVirtual/${idEvento}`);
  };

    const handleNavigateEncargado = (idEvento: string | number) => {
    navigate(`/Evento/${idEvento}/configurar`);
  };

  if (loading) {
    return (
      <Box bg={bgColor} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={colors.primary} />
          <Text ml={4} color={textSecondary}>
            Cargando tus eventos...
          </Text>
        </Center>
        <Footer />
      </Box>
    );
  }

  if (error) {
    return (
      <Box bg={bgColor} minH="100vh">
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

  return (
    <Box bg={bgColor} minH="100vh">
      <NavBar />

      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 8 }} py={8}>
        {/* Barra de Búsqueda */}
        <Box position="relative" mb={10} maxW="700px" mx="auto">
          <Input
            placeholder="Buscar en mis eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            bg={cardBg}
            borderColor={borderColor}
            color={textPrimary}
            pl={12}
            size="lg"
            _placeholder={{ color: textSecondary }}
            _focus={{
              borderColor: colors.primary,
              boxShadow: `0 0 0 1px ${colors.primary}`,
            }}
          />
        </Box>

        {/* Sección "Inscrito en" (Vista Estudiante) */}
        <VStack align="stretch" padding={4} mb={10}>
          <Heading size="lg" color={colors.primary} mb={2} textAlign="left">
            📚 Inscrito en
          </Heading>

          <Box overflowX="auto" pb={4}>
            <HStack padding={6} minW="max-content" gap={6}>
              {eventosInscritoFiltrados.length > 0 ? (
                eventosInscritoFiltrados.map((evento) => (
                  <EventCard
                    key={evento.id_evento}
                    id={evento.id_evento}
                    nombre={evento.nombre_evento}
                    duracion={evento.numero_horas}
                    imagenUrl={evento.imagen_url || '/src/img/FISEI.jpg'}
                    estado={evento.estado}
                    onClick={() => handleNavigateEstudiante(evento)}
                  />
                ))
              ) : (
                <Text color={textSecondary} px={2}>
                  {searchTerm
                    ? 'No se encontraron eventos.'
                    : 'No estás inscrito en ningún evento.'}
                </Text>
              )}
            </HStack>
          </Box>
        </VStack>

        {/* Sección "Encargado de" (Vista Docente) */}
        <VStack align="stretch" padding={4}>
          <Heading size="lg" color={colors.primary} mb={2} textAlign="left">
            👨‍🏫 Encargado de
          </Heading>

          <Box maxH="700px" overflowY="auto" pr={4}>
            {eventosEncargadoFiltrados.length > 0 ? (
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {eventosEncargadoFiltrados.map((evento) => (
                  <EventCard
                    key={evento.id_evento}
                    id={evento.id_evento}
                    nombre={evento.nombre_evento}
                    duracion={evento.numero_horas}
                    imagenUrl={evento.imagen_url || '/src/img/FISEI.jpg'}
                    estado={evento.estado}
                    onClick={() => handleNavigateEncargado(evento.id_evento)}
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Text color={textSecondary} px={2}>
                {searchTerm
                  ? 'No se encontraron eventos.'
                  : 'No estás a cargo de ningún evento.'}
              </Text>
            )}
          </Box>
        </VStack>
      </Box>

      <Footer />
    </Box>
  );
}