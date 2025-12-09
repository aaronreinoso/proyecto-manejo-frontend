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
  Table,
} from '@chakra-ui/react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import { useThemeColors } from '@/hooks/useThemeColors';
import NavBar from '@/components/ui/NavBar';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EventoData = any;

// Nueva interfaz para las tarifas
interface Tarifa {
  id: string;
  valor: number;
  tipo_participante: {
    nombre_tipo: string;
  };
}

export default function VerEventoPublico() {
  const { id } = useParams();
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const location = useLocation();
  const colors = useThemeColors();

  const [evento, setEvento] = useState<EventoData>(null);
  const [tarifas, setTarifas] = useState<Tarifa[]>([]); // 🔹 Estado para tarifas
  const [loading, setLoading] = useState(true);
  
  const usuarioId = localStorage.getItem("userId");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      // 🔹 Carga paralela de evento y sus tarifas
      const [resEvento, resTarifas] = await Promise.all([
        ClientAxios.get(`/eventos/${id}`),
        ClientAxios.get(`/tarifa-evento/evento/${id}`)
      ]);

      setEvento(resEvento.data);
      setTarifas(resTarifas.data);
    } catch (error) {
      console.error('Error al cargar información:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchData();
  }, [id, fetchData]);

  const handleInscripcionClick = () => {
    if (usuarioId) {
      navigate(`/inscripcion-evento/${id}`);
    } else {
      navigate("/login", { 
          state: { from: `/inscripcion-evento/${id}` } 
      });
    }
  };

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
      
      {/* Banner */}
      <Box w="full" h="200px" bg={colors.primary} mb={8} display="flex" alignItems="center" justifyContent="center">
          <Heading color="white" size="3xl" textAlign="center" px={4}>{evento.nombre_evento}</Heading>
      </Box>

      <Flex justify="center" px={4} pb={10}>
        <Box w="100%" maxW="900px" bg="white" p={{ base: 6, md: 8 }} borderRadius="2xl" boxShadow="xl">
          <Stack gap={8}> {/* Aumenté el gap para mejor separación */}
            
            {/* Cabecera Modalidad */}
            <Flex justify="flex-end">
                <Badge variant="subtle" colorScheme="blue" fontSize="0.9em" px={3} py={1} borderRadius="full">
                   Modalidad: {evento.modalidad}
                </Badge>
            </Flex>

            {/* Descripción */}
            <Box>
                <Heading size="md" mb={3} color={colors.primary} borderBottom="2px solid" borderColor="gray.100" pb={2}>
                    Descripción
                </Heading>
                <Text color="gray.700" lineHeight="tall" fontSize="lg">
                    {evento.descripcion || "Sin descripción."}
                </Text>
            </Box>

            {/* Detalles Técnicos */}
            <Box>
                <Heading size="md" mb={3} color={colors.primary} borderBottom="2px solid" borderColor="gray.100" pb={2}>
                    Detalles Generales
                </Heading>
                <Stack gap={2} fontSize="md" color="gray.700">
                    <Flex>
                        <Text fontWeight="bold" minW="100px">Inicio:</Text>
                        <Text>{new Date(evento.fecha_inicio).toLocaleDateString()}</Text>
                    </Flex>
                    <Flex>
                        <Text fontWeight="bold" minW="100px">Horas:</Text>
                        <Text>{evento.numero_horas}h académicas</Text>
                    </Flex>
                    <Flex>
                        <Text fontWeight="bold" minW="100px">Cupos:</Text>
                        <Text>{evento.cupo_maximo} participantes</Text>
                    </Flex>
                </Stack>
            </Box>

            {/* 🔹 NUEVA SECCIÓN: COSTOS DE INSCRIPCIÓN */}
           {/* 🔹 NUEVA SECCIÓN: COSTOS DE INSCRIPCIÓN */}
<Box>
  <Heading
    size="md"
    mb={3}
    color={colors.primary}
    borderBottom="2px solid"
    borderColor="gray.100"
    pb={2}
  >
    Inversión
  </Heading>

  {tarifas.length === 0 ? (
    <Badge
      colorScheme="green"
      fontSize="1.2em"
      px={4}
      py={2}
      borderRadius="md"
    >
      ¡EVENTO GRATUITO!
    </Badge>
  ) : (
    <Box overflowX="auto">
      <Table.Root
        size="sm"
        variant="outline"
        bg="white"
        color="gray.800"   // 🔹 Asegura que el texto sea oscuro
      >
        <Table.Header>
          <Table.Row bg="gray.100">
            <Table.ColumnHeader color="gray.700">
              Tipo de Participante
            </Table.ColumnHeader>
            <Table.ColumnHeader textAlign="right" color="gray.700">
              Valor
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {tarifas.map((t) => (
            <Table.Row key={t.id}>
              <Table.Cell fontWeight="medium" color="gray.800">
                {t.tipo_participante?.nombre_tipo}
              </Table.Cell>

              <Table.Cell
                textAlign="right"
                fontWeight="bold"
                color={colors.primary} 
              >
                ${Number(t.valor).toFixed(2)}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  )}
</Box>


            {/* Botón de Acción */}
            <Box pt={4}>
                <Button 
                    size="xl" 
                    width="full" 
                    bg={colors.primary} 
                    color="white" 
                    _hover={{ bg: colors.primaryDark }}
                    onClick={handleInscripcionClick}
                    fontSize="lg"
                    py={6}
                >
                    {usuarioId ? "Continuar a Inscripción" : "Inicia sesión para inscribirte"}
                </Button>
            </Box>
          </Stack>
        </Box>
      </Flex>
    </Box>
  );
}