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

  const [eventosRecomendados, setEventosRecomendados] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdministrator || !userId) return;

    const fetchEventos = async () => {
      setLoading(true);
      try {
        const { data } = await ClientAxios.get(
          `/eventos/recomendados/${userId}`,
        );
        setEventosRecomendados(data);
      } catch (error) {
        console.error('Error al cargar eventos recomendados:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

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
                Como administrador puedes gestionar usuarios, eventos y revisar sugerencias
                accediendo a los módulos del menú superior.
              </Text>
            </Box>
          </Flex>
        ) : (
          /* VISTA DE USUARIO */
          <Box>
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

            {loading ? (
              <Center py={20}>
                <Spinner size="xl" color={colors.primary} />
              </Center>
            ) : eventosRecomendados.length > 0 ? (
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {eventosRecomendados.map((evento) => (
                  <EventCard
                    key={evento.id_evento}
                    id={evento.id_evento}
                    nombre={evento.nombre_evento}
                    imagenUrl={evento.imagen_url}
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
                  No hay eventos disponibles para tu perfil en este momento.
                </Text>
              </Flex>
            )}
          </Box>
        )}
      </Container>
    </Box>
  );
}