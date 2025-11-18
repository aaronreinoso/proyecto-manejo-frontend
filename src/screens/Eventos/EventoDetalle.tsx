import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  NativeSelect,
  Textarea,
  Flex,
  Spinner,
  Center,
  SimpleGrid, // <-- Importamos SimpleGrid
  GridItem, // <-- Importamos GridItem
  Checkbox, // <-- Importado para 'es_gratuito'
  Stack, // <-- Importamos Stack para agrupar
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';
import NavBar from '@/components/ui/NavBar';

// --- NUEVA FUNCIÓN ---
// Helper para formatear fechas ISO (lo que viene del backend)
// a 'YYYY-MM-DD' (lo que necesita <Input type="date">)
const formatDateForInput = (dateString: string | Date | undefined) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error formateando fecha:', dateString, error);
    return '';
  }
};

export default function EventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchEvento = async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);
      setEvento(data);
    } catch (error) {
      console.error('Error al cargar evento:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchEvento();
  }, [id]);

  const handleSave = async () => {
    try {
      setSaving(true);
      // El servicio backend de update es robusto y re-valida
      // las fechas y costos enviados.
      await ClientAxios.patch(`/eventos/${id}`, evento);
      alert('Cambios guardados correctamente');
    } catch (error: any) {
      console.error('Error al guardar:', error);
      alert(
        `Hubo un error al guardar: ${
          error.response?.data?.message || error.message
        }`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading) {
    return (
      <Box bg={Colors.pageBgColor} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={Colors.primaryColor} />
        </Center>
      </Box>
    );
  }

  if (!evento) return <Box p={6}>No se encontró el evento.</Box>;

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />

      <Flex justify="center" px={4} pb={10}>
        <Box
          w="100%"
          maxW="900px"
          bg={Colors.cardBgColor || 'white'}
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          boxShadow="xl"
        >
          <Heading size="xl" mb={6} color={Colors.labelColor} textAlign="center">
            Configuración del Evento
          </Heading>

          {/* Usamos un Grid para ordenar los campos */}
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
            {/* --- COLUMNA 1 --- */}
            <GridItem as={Stack} gap={4}>
              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Nombre del Evento
                </Field.Label>
                <Input
                  value={evento.nombre_evento || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, nombre_evento: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Lugar (si aplica)
                </Field.Label>
                <Input
                  value={evento.lugar || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, lugar: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                  placeholder="Ej: Auditorio FISEI"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Fecha de Inicio (Evento)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_inicio)}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_inicio: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Fecha de Inicio (Inscripción)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_inicio_inscripcion)}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      fecha_inicio_inscripcion: e.target.value,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Hora Inicio
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_inicio || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_inicio: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Cupo Máximo
                </Field.Label>
                <Input
                  type="number"
                  value={evento.cupo_maximo || 0}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      cupo_maximo: parseInt(e.target.value) || 0,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Nota Mín. Aprobación (0-100)
                </Field.Label>
                <Input
                  type="number"
                  value={evento.nota_aprobacion || 0}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      nota_aprobacion: parseInt(e.target.value) || 0,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>
            </GridItem>

            {/* --- COLUMNA 2 --- */}
            <GridItem as={Stack} gap={4}>
              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Modalidad
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field
                    value={evento.modalidad}
                    onChange={(e) =>
                      setEvento({ ...evento, modalidad: e.target.value })
                    }
                    borderRadius="md"
                    bg="white"
                  >
                    <option value="PRESENCIAL">Presencial</option>
                    <option value="VIRTUAL">Virtual</option>
                    <option value="HIBRIDO">Híbrido</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Número de Horas
                </Field.Label>
                <Input
                  type="number"
                  value={evento.numero_horas || 0}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      numero_horas: parseInt(e.target.value) || 0,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Fecha de Fin (Evento)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_fin)}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_fin: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Fecha de Fin (Inscripción)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_fin_inscripcion)}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      fecha_fin_inscripcion: e.target.value,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Hora Fin
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_fin || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_fin: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Costo ($)
                </Field.Label>
                <Input
                  type="number"
                  value={evento.costo || 0}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      costo: parseFloat(e.target.value) || 0,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                  disabled={evento.es_gratuito} // Deshabilitado si es gratuito
                />
              </Field.Root>

              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Asistencia Mín. Aprobación (%)
                </Field.Label>
                <Input
                  type="number"
                  value={evento.asistencia_minima_pct || 0}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      asistencia_minima_pct: parseInt(e.target.value) || 0,
                    })
                  }
                  borderRadius="md"
                  size="lg"
                  bg="white"
                />
              </Field.Root>
            </GridItem>

            {/* --- CAMPOS COMPLETOS (Descripción y Checkbox) --- */}
            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Field.Root>
                <Field.Label
                  mb={2}
                  fontWeight="medium"
                  color={Colors.labelColor}
                >
                  Descripción
                </Field.Label>
                <Textarea
                  value={evento.descripcion || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
                  borderRadius="md"
                  size="lg"
                  minH="120px"
                  bg="white"
                />
              </Field.Root>
            </GridItem>

            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Checkbox.Root
                checked={evento.es_gratuito}
                onCheckedChange={(e) => {
                  const checked = e.valueOf();
                  setEvento({
                    ...evento,
                    es_gratuito: checked,
                    // Si es gratuito, seteamos costo a 0
                    costo: checked ? 0 : evento.costo,
                  });
                }}
                size="lg"
                colorScheme="teal" // Usa el color primario del tema
              >
                <Checkbox.Control />
                <Checkbox.Label>Es Gratuito</Checkbox.Label>
              </Checkbox.Root>
            </GridItem>
          </SimpleGrid>

          <Flex justify="space-between" mt={8} wrap="wrap" gap={4}>
            <Button
              bg="gray.500"
              color="white"
              _hover={{ bg: 'gray.600' }}
              onClick={handleSave}
              loading={saving}
              size="lg"
              flexGrow={1} // Hacer que los botones crezcan
            >
              Guardar cambios
            </Button>

            <Button
              bg={Colors.primaryColor}
              color="white"
              _hover={{
                bg: Colors.hoverColor || Colors.primaryColor,
                opacity: 0.9,
              }}
              onClick={handleConfigurar}
              size="lg"
              flexGrow={1} // Hacer que los botones crezcan
            >
              Configurar (Requisitos, Staff, etc.)
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}