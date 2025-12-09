import Navbar from '../components/ui/navLanding';
import Footer from '../components/ui/Footer';
import {
  Box,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  HStack,
  Button,
  Input,
  Badge,
  Spinner,
  Center
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientAxios from '@/config/axios';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useConfig } from '../context/ConfigContext';

interface Evento {
  id_evento: string;
  nombre_evento: string;
  descripcion?: string;
  imagen_url?: string;
  tipo_evento?: {
    nombre_tipo: string;
  };
  estado?: string;
}

export default function Cursos() {
  const navigate = useNavigate();
  const colors = useThemeColors();
  const { config } = useConfig();

  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  // 🎨 Colores adaptativos
  const bgColor = useColorModeValue('#F8F9FA', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textPrimary = useColorModeValue('gray.900', 'white');
  const textSecondary = useColorModeValue('#64748B', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const inputBg = useColorModeValue('white', 'gray.700');

  // 🔥 Cargar eventos
  const loadEventos = async () => {
    setLoading(true);
    try {
      // Usamos el endpoint de publicados para consistencia con el Landing
      const { data } = await ClientAxios.get('/eventos/publicados');
      setEventos(data);
    } catch (error) {
      console.error('Error cargando eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEventos();
  }, []);

  return (
    <Box bg={bgColor} minH="100vh">
      <Navbar />

      {/* Hero */}
      <Box bg={colors.primary} color={colors.secondary} py={16} px={4} textAlign="center">
        <VStack gap={4} maxW="900px" mx="auto">
          <Heading fontSize={{ base: '3xl', md: '5xl' }} fontWeight="bold">
            {config?.titulo_principal || 'Catálogo de Eventos'}
          </Heading>
          <Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.95}>
            {config?.subtitulo ||
              'Descubre nuestra oferta académica diseñada para impulsar tu formación'}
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
            _hover={{ borderColor: colors.primary }}
            _focus={{
              borderColor: colors.primary,
              boxShadow: `0 0 0 1px ${colors.primary}`,
            }}
          />
          {/* El botón de búsqueda es visual, el filtro es en tiempo real */}
          <Button
            bg={colors.primary}
            color={colors.secondary}
            size="lg"
            _hover={{ bg: colors.primaryDark }}
          >
            Buscar
          </Button>
        </HStack>

        {loading ? (
           <Center py={20}>
             <Spinner size="xl" color={colors.primary} />
           </Center>
        ) : (
          <>
            {/* Grid dinámico */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
              {eventos
                .filter((e) =>
                  e.nombre_evento.toLowerCase().includes(busqueda.toLowerCase()),
                )
                .map((evento) => (
                  <Box
                    key={evento.id_evento}
                    bg={cardBg}
                    p={0} // Padding 0 para que la imagen ocupe el ancho
                    borderRadius="xl"
                    boxShadow="sm"
                    border="1px solid"
                    borderColor={borderColor}
                    overflow="hidden"
                    transition="all 0.3s"
                    _hover={{
                      transform: 'translateY(-4px)',
                      boxShadow: 'md',
                      borderColor: colors.primary,
                    }}
                    display="flex"
                    flexDirection="column"
                  >
                    {/* Imagen */}
                    <Box h="180px" w="100%" bg="gray.100">
                      <img
                        src={evento.imagen_url || '/src/img/logoUta.png'} // Imagen por defecto si no hay
                        alt={evento.nombre_evento}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        onError={(e) => {
                            // Fallback si la URL de imagen falla
                            e.currentTarget.src = '/src/img/logoUta.png';
                        }}
                      />
                    </Box>

                    <VStack align="stretch" gap={4} p={6} flex="1">
                      <HStack justify="space-between" align="start">
                        <Badge
                          fontSize="0.75em"
                          bg={`${colors.primary}15`}
                          color={colors.primary}
                          borderRadius="md"
                          px={2}
                          py={1}
                        >
                          {evento.tipo_evento?.nombre_tipo || 'EVENTO'}
                        </Badge>
                      </HStack>

                      <Box flex="1">
                        <Heading size="md" mb={2} color={textPrimary} lineClamp={2}>
                          {evento.nombre_evento}
                        </Heading>

                        <Text fontSize="sm" color={textSecondary} lineClamp={3}>
                          {evento.descripcion || "Sin descripción disponible."}
                        </Text>
                      </Box>

                      <Button
                        w="full"
                        bg={colors.primary}
                        color={colors.secondary}
                        _hover={{ bg: colors.primaryDark }}
                        // 🔴 CORRECCIÓN AQUÍ: Ruta correcta definida en App.tsx
                        onClick={() => navigate(`/ver-evento/${evento.id_evento}`)}
                        fontWeight="600"
                        mt="auto"
                      >
                        Ver Detalles
                      </Button>
                    </VStack>
                  </Box>
                ))}
            </SimpleGrid>

            {/* Mensaje si no hay resultados */}
            {eventos.filter((e) =>
              e.nombre_evento.toLowerCase().includes(busqueda.toLowerCase()),
            ).length === 0 && (
              <Box textAlign="center" py={12}>
                <Text fontSize="xl" color={textSecondary}>
                  No se encontraron eventos que coincidan con tu búsqueda
                </Text>
              </Box>
            )}
          </>
        )}
      </Box>

      <Footer />
    </Box>
  );
}