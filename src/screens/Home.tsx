import {
  Box,
  Flex,
  Heading,
  Text,
  VStack,
  useBreakpointValue,
  SimpleGrid,
  Spinner,
  Center,
  Container,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '@/components/ui/NavBar';
import EventCard from '@/components/ui/eventCard';
import ClientAxios from '@/config/axios';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useConfig } from '../context/ConfigContext';
import { useColorModeValue } from '@/components/ui/color-mode';

interface Evento {
  id_evento: string;
  nombre_evento: string;
  numero_horas?: number;
  fecha_inicio: string;
  imagen_url?: string;
  estado?: string;
}

export default function Home() {
  const navigate = useNavigate();
  const colors = useThemeColors();
  const { config } = useConfig();

  // Colores adaptativos
  const textDark = useColorModeValue('gray.700', 'gray.200');
  const cardBg = useColorModeValue('white', 'gray.800');
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  const roleName = localStorage.getItem('roleName');
  const userId = localStorage.getItem('userId');
  const userEmail = localStorage.getItem('userName') || 'Usuario';
  const userNameOnly = userEmail.includes('@')
    ? userEmail.split('@')[0]
    : userEmail;

  const isAdministrator = roleName === 'Administrador';

  // Estados para eventos
  const [eventosRecomendados, setEventosRecomendados] = useState<Evento[]>([]);
  const [otrosEventos, setOtrosEventos] = useState<Evento[]>([]); // 🟢 Nuevo estado
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdministrator || !userId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // 🟢 Carga paralela: Recomendados y Todos los publicados
        const [resRecomendados, resTodos] = await Promise.all([
            ClientAxios.get<Evento[]>(`/eventos/recomendados/${userId}`),
            ClientAxios.get<Evento[]>('/eventos/publicados')
        ]);

        const recomendados = resRecomendados.data;
        const todos = resTodos.data;

        setEventosRecomendados(recomendados);

        // 🟢 Filtrar: "Otros" son los que NO están en recomendados
        const idsRecomendados = new Set(recomendados.map(e => e.id_evento));
        const filtrados = todos.filter(e => !idsRecomendados.has(e.id_evento));
        
        setOtrosEventos(filtrados);

      } catch (error) {
        console.error('Error al cargar eventos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, isAdministrator]);

  const heroPadding = useBreakpointValue({ base: 12, md: 20 });
  const heroTitleSize = useBreakpointValue({
    base: '2xl',
    md: '4xl',
    lg: '5xl',
  });
  const welcomeTextSize = useBreakpointValue({ base: 'md', md: 'xl' });
  const instructionBoxSize = useBreakpointValue({ base: 'sm', md: 'md' });

  return (
    <Box minH="100vh" bg={bgColor}>
      <NavBar />

      {/* HERO SECTION - BIENVENIDA */}
      <Box
        bg={colors.primary}
        color={colors.secondary}
        py={heroPadding}
        textAlign="center"
        boxShadow="xl"
      >
        <VStack maxW="1200px" mx="auto" px={{ base: 4, lg: 8 }}>
          <Heading
            fontSize={heroTitleSize}
            fontWeight="extrabold"
            letterSpacing="tight"
          >
            {isAdministrator
              ? config?.titulo_principal || 'Panel de Administración'
              : 'Portal de Estudiante'}
          </Heading>

          <Text
            fontSize={welcomeTextSize}
            fontWeight="medium"
            color="whiteAlpha.900"
            mt={2}
          >
            {config?.texto_bienvenida || 'Bienvenido'},
            <Box as="span" color={colors.secondary} fontWeight="bold">
              {' '}
              {userNameOnly}
            </Box>
          </Text>
        </VStack>
      </Box>

      {/* CONTENIDO PRINCIPAL */}
      <Container maxW="1200px" py={10} px={4}>
        {isAdministrator ? (
          /* VISTA DE ADMINISTRADOR */
          <Flex align="center" justify="center">
            <Box
              bg={cardBg}
              p={{ base: 6, md: 8 }}
              borderRadius="xl"
              boxShadow="lg"
              textAlign="center"
              maxW="650px"
              w="100%"
              borderTop="4px solid"
              borderColor={colors.primary}
            >
              <Heading size="lg" mb={4} color={colors.primary}>
                🎯 Gestión del Sistema
              </Heading>
              <Text fontSize={instructionBoxSize} color={textDark}>
                Puedes gestionar usuarios, eventos y revisar sugerencias
                accediendo a los módulos del menú superior.
              </Text>
            </Box>
          </Flex>
        ) : (
          /* VISTA DE USUARIO */
          <Box>
            {loading ? (
              <Center py={20}>
                <Spinner size="xl" color={colors.primary} />
              </Center>
            ) : (
                <>
                    {/* SECCIÓN 1: RECOMENDADOS */}
                    <Box mb={12}>
                        <Heading
                        size="xl"
                        mb={6}
                        color={colors.primary}
                        borderBottom="2px solid"
                        borderColor={colors.primaryLight}
                        pb={2}
                        >
                        📚 Eventos Recomendados para Ti
                        </Heading>
                        <Text mb={6} color="gray.600">
                        Basado en tu carrera y facultad.
                        </Text>

                        {eventosRecomendados.length > 0 ? (
                        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                            {eventosRecomendados.map((evento) => (
                            <EventCard
                                key={evento.id_evento}
                                id={evento.id_evento}
                                nombre={evento.nombre_evento}
                                imagenUrl={evento.imagen_url||'/src/img/FISEI.jpg'}
                                duracion={evento.numero_horas}
                                estado={evento.estado}
                                onClick={(id) => navigate(`/ver-evento/${id}`)}
                            />
                            ))}
                        </SimpleGrid>
                        ) : (
                        <Flex
                            direction="column"
                            align="center"
                            justify="center"
                            bg={cardBg}
                            p={10}
                            borderRadius="lg"
                            boxShadow="sm"
                        >
                            <Text fontSize="lg" color="gray.500">
                            No encontramos recomendaciones específicas para tu perfil por ahora.
                            </Text>
                        </Flex>
                        )}
                    </Box>

                    {/* SECCIÓN 2: OTROS EVENTOS (🟢 NUEVO) */}
                    <Box>
                        <Heading
                        size="xl"
                        mb={6}
                        color={colors.primary}
                        borderBottom="2px solid"
                        borderColor={colors.primaryLight}
                        pb={2}
                        >
                        🌐 Explora Más Cursos
                        </Heading>
                        
                        {otrosEventos.length > 0 ? (
                            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                                {otrosEventos.map((evento) => (
                                <EventCard
                                    key={evento.id_evento}
                                    id={evento.id_evento}
                                    nombre={evento.nombre_evento}
                                    imagenUrl={evento.imagen_url||'/src/img/FISEI.jpg'}
                                    duracion={evento.numero_horas}
                                    estado={evento.estado}
                                    onClick={(id) => navigate(`/ver-evento/${id}`)}
                                />
                                ))}
                            </SimpleGrid>
                        ) : (
                            <Text color="gray.500" textAlign="center" py={4}>
                                {eventosRecomendados.length > 0 
                                    ? "¡Ya estás viendo todos los cursos disponibles en tus recomendaciones!" 
                                    : "No hay más cursos disponibles por el momento."
                                }
                            </Text>
                        )}
                    </Box>
                </>
            )}
          </Box>
        )}
      </Container>
    </Box>
  );
}