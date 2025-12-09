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
  estado_inscripcion?: string;
  tipo_participacion?: string; // 🔹 Necesario para filtrar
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

  // Estados separados para cada rol
  const [eventosEstudiante, setEventosEstudiante] = useState<Evento[]>([]);
  const [eventosDocente, setEventosDocente] = useState<Evento[]>([]);
  const [eventosEncargado, setEventosEncargado] = useState<Evento[]>([]);

  useEffect(() => {
    const fetchEventosUsuario = async () => {
      const userId = localStorage.getItem('userId');

      if (!userId) {
        setError('No se pudo identificar al usuario. Por favor, inicie sesión.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [resMixtos, resEncargado] = await Promise.all([
          ClientAxios.get<Evento[]>(`/eventos/estudiante/${userId}`),
          ClientAxios.get<Evento[]>(`/eventos/encargados/${userId}`),
        ]);

        const listaEstudiantes = resMixtos.data.filter(e => e.tipo_participacion === 'Estudiante');
        const listaDocentes = resMixtos.data.filter(e => e.tipo_participacion !== 'Estudiante');

        setEventosEstudiante(listaEstudiantes);
        setEventosDocente(listaDocentes);
        setEventosEncargado(resEncargado.data);

      } catch (err: unknown) {
        console.error('Error al cargar eventos:', err);
        const errorMsg =
          err instanceof Error && 'response' in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : 'No se pudieron cargar los eventos.';
        setError(errorMsg || 'No se pudieron cargar los eventos.');
      } finally {
        setLoading(false);
      }
    };

    fetchEventosUsuario();
  }, []);

  // Filtros de búsqueda
  const term = searchTerm.toLowerCase();
  
  const filtradosEstudiante = eventosEstudiante.filter((e) =>
    e.nombre_evento.toLowerCase().includes(term)
  );
  const filtradosDocente = eventosDocente.filter((e) =>
    e.nombre_evento.toLowerCase().includes(term)
  );
  const filtradosEncargado = eventosEncargado.filter((e) =>
    e.nombre_evento.toLowerCase().includes(term)
  );


  // 1. Navegación Estudiante (Inscripciones)
  const handleNavigateEstudiante = (evento: Evento) => {
    if (!evento.id_inscripcion) {
       console.warn('Falta id_inscripcion');
       return;
    }

    if (evento.estado_inscripcion === 'PENDIENTE_PAGO') {
       navigate(`/subir-comprobante/${evento.id_inscripcion}`);
    } else if (evento.estado_inscripcion === 'PAGO_ENVIADO') {
       toaster.create({ 
           title: "En Revisión", 
           description: "Tu comprobante está siendo validado por el responsable.", 
           type: "info" 
       });
    } else {
       navigate(`/AulaVirtual/${evento.id_evento}/${evento.id_inscripcion}`);
    }
  };

  // 2. Navegación Docente (Aula Virtual)
  const handleNavigateDocente = (idEvento: string) => {
    navigate(`/AulaVirtual/${idEvento}`);
  };

  // 3. Navegación Encargado (Configuración)
  const handleNavigateEncargado = (idEvento: string) => {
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

        {/* SECCIÓN 1: ESTUDIANTE (Inscrito) */}
        {filtradosEstudiante.length > 0 && (
            <VStack align="stretch" padding={4} mb={10}>
            <Heading size="lg" color={colors.primary} mb={2} textAlign="left">
                📚 Inscrito en
            </Heading>

            <Box overflowX="auto" pb={4}>
                <HStack padding={6} minW="max-content" gap={6}>
                {filtradosEstudiante.map((evento) => (
                    <EventCard
                    key={evento.id_evento}
                    id={evento.id_evento}
                    nombre={evento.nombre_evento}
                    duracion={evento.numero_horas}
                    imagenUrl={evento.imagen_url || '/src/img/FISEI.jpg'}
                    estado={evento.estado}
                    onClick={() => handleNavigateEstudiante(evento)}
                    />
                ))}
                </HStack>
            </Box>
            </VStack>
        )}

        {/* SECCIÓN 2: DOCENTE (Personal) */}
        {filtradosDocente.length > 0 && (
            <VStack align="stretch" padding={4} mb={10}>
            <Heading size="lg" color="blue.600" mb={2} textAlign="left">
                🎓 Soy Docente / Personal
            </Heading>
            <Text color="gray.500" fontSize="sm" mb={4}>
                Accede al Aula Virtual para gestionar tus clases.
            </Text>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {filtradosDocente.map((evento) => (
                    <EventCard
                    key={evento.id_evento}
                    id={evento.id_evento}
                    nombre={evento.nombre_evento}
                    duracion={evento.numero_horas}
                    imagenUrl={evento.imagen_url || '/src/img/FISEI.jpg'}
                    estado={evento.estado}
                    onClick={() => handleNavigateDocente(evento.id_evento)}
                    />
                ))}
            </SimpleGrid>
            </VStack>
        )}

        {/* SECCIÓN 3: ENCARGADO (Responsable) */}
        {filtradosEncargado.length > 0 && (
            <VStack align="stretch" padding={4}>
            <Heading size="lg" color="orange.600" mb={2} textAlign="left">
                ⚙️ Gestión (Responsable)
            </Heading>
            <Text color="gray.500" fontSize="sm" mb={4}>
                Configura y administra los eventos asignados.
            </Text>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {filtradosEncargado.map((evento) => (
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
            </VStack>
        )}

        {/* Mensaje vacío */}
        {filtradosEstudiante.length === 0 && filtradosDocente.length === 0 && filtradosEncargado.length === 0 && (
            <Center py={20}>
                <Text color="gray.500" fontSize="lg">No tienes eventos asociados.</Text>
            </Center>
        )}

      </Box>
      <Footer />
    </Box>
  );
}