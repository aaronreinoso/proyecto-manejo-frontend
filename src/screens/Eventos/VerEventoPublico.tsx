import {
  Box,
  Button,
  Heading,
  Text,
  Flex,
  Spinner,
  Center,
  Badge,
  Stack,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import { useThemeColors } from '@/hooks/useThemeColors';
import NavBar from '@/components/ui/NavBar';
import InscripcionModal from '@/components/ui/Inscripcion/InscripcionModal';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventoData = any;

export default function VerEventoPublico() {
  const { id } = useParams();
  const navigate = useNavigate();
  const colors = useThemeColors();

  const [evento, setEvento] = useState<EventoData>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const usuarioId = localStorage.getItem("userId");

  const fetchEvento = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);
      setEvento(data);
    } catch (error) {
      console.error('Error al cargar evento:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchEvento();
  }, [id, fetchEvento]);

  if (loading) {
    return (
      <Box bg={colors.background} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={colors.primary} />
        </Center>
      </Box>
    );
  }

  if (!evento) return <Box p={6}>No se encontró el evento.</Box>;

  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      
      {/* Banner o Imagen */}
      <Box w="full" h="200px" bg={colors.primary} mb={8} display="flex" alignItems="center" justifyContent="center">
          <Heading color="white" size="3xl">{evento.nombre_evento}</Heading>
      </Box>

      <Flex justify="center" px={4} pb={10}>
        <Box
          w="100%"
          maxW="900px"
          bg="white"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          boxShadow="xl"
        >
          <Stack gap={6}>
            <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
                <Badge 
                   colorScheme={evento.es_gratuito ? 'green' : 'purple'} 
                   fontSize="1em" 
                   px={3} py={1} borderRadius="full"
                >
                    {evento.es_gratuito ? 'GRATUITO' : `COSTO: $${evento.costo}`}
                </Badge>
                <Text fontWeight="bold" color="gray.500">
                    Modalidad: {evento.modalidad}
                </Text>
            </Flex>

            <Box>
                <Heading size="md" mb={2} color={colors.primary}>Descripción</Heading>
                <Text color="gray.700" lineHeight="tall">
                    {evento.descripcion || "Sin descripción disponible."}
                </Text>
            </Box>

            <Box>
                <Heading size="md" mb={2} color={colors.primary}>Detalles</Heading>
                <Stack gap={2}>
                    <Text><b>Inicio:</b> {new Date(evento.fecha_inicio).toLocaleDateString()}</Text>
                    <Text><b>Horas:</b> {evento.numero_horas}h</Text>
                    <Text><b>Cupos:</b> {evento.cupo_maximo}</Text>
                </Stack>
            </Box>

            {/* Botón de Acción */}
            <Box pt={4}>
                <Button 
                    size="xl" 
                    width="full"
                    bg={colors.primary} 
                    color="white"
                    _hover={{ bg: colors.primaryDark }}
                    onClick={() => setShowModal(true)}
                    disabled={!usuarioId}
                >
                    {usuarioId ? "Inscribirme Ahora" : "Inicia sesión para inscribirte"}
                </Button>
            </Box>
          </Stack>
        </Box>
      </Flex>

      {/* Modal de Inscripción */}
      {evento && usuarioId && (
        <InscripcionModal 
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            evento={evento}
            usuarioId={usuarioId}
            onSuccess={() => {
                navigate("/EventosUsuario");
            }}
        />
      )}
    </Box>
  );
}