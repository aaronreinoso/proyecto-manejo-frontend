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
  SimpleGrid,
  GridItem,
  Checkbox,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import NavBar from '@/components/ui/NavBar';

// Colores fijos
const Colors = {
  wine: "#800000",
  darkWine: "#600000",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  gray: "#6B7280",
  grayHover: "#4B5563",
};

interface Evento {
  nombre_evento: string;
  descripcion?: string;
  lugar?: string;
  fecha_inicio?: string | Date;
  fecha_fin?: string | Date;
  fecha_inicio_inscripcion?: string | Date;
  fecha_fin_inscripcion?: string | Date;
  hora_inicio?: string;
  hora_fin?: string;
  modalidad: string;
  cupo_maximo?: number;
  numero_horas?: number;
  costo?: number;
  es_gratuito: boolean;
  nota_aprobacion?: number;
  asistencia_minima_pct?: number;
}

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

  const [evento, setEvento] = useState<Evento | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchEvento = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get<Evento>(`/eventos/${id}`);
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

  const handleSave = async () => {
    try {
      setSaving(true);
      await ClientAxios.patch(`/eventos/${id}`, evento);
      alert('Cambios guardados correctamente');
    } catch (error: unknown) {
      console.error('Error al guardar:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      alert(`Hubo un error al guardar: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading) {
    return (
      <Box bg={Colors.lightGray} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={Colors.wine} />
        </Center>
      </Box>
    );
  }

  if (!evento) {
    return (
      <Box bg={Colors.lightGray} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Text fontSize="lg" color={Colors.textSecondary}>
            No se encontró el evento.
          </Text>
        </Center>
      </Box>
    );
  }

  return (
    <Box bg={Colors.lightGray} minH="100vh">
      <NavBar />

      <Flex justify="center" px={4} py={8}>
        <Box
          w="100%"
          maxW="1000px"
          bg={Colors.white}
          p={{ base: 6, md: 10 }}
          borderRadius="2xl"
          boxShadow="0 4px 6px rgba(0,0,0,0.07)"
          border="1px solid"
          borderColor={Colors.borderColor}
        >
          {/* Header */}
          <Box mb={8}>
            <Heading size="2xl" mb={2} color={Colors.black} fontWeight="700">
              Configuración del Evento
            </Heading>
            <Text color={Colors.textSecondary} fontSize="md">
              Edita la información y configuración del evento
            </Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
            {/* COLUMNA 1 */}
            <GridItem as={Stack} gap={5}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Nombre del Evento
                </Field.Label>
                <Input
                  value={evento.nombre_evento || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, nombre_evento: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Lugar
                </Field.Label>
                <Input
                  value={evento.lugar || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, lugar: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  placeholder="Ej: Auditorio FISEI"
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Inicio (Evento)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_inicio)}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_inicio: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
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
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Hora Inicio
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_inicio || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_inicio: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Cupo Máximo
                </Field.Label>
                <Input
                  type="number"
                  value={evento.cupo_maximo || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      cupo_maximo: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Nota Mín. Aprobación (0-100)
                </Field.Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={evento.nota_aprobacion || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      nota_aprobacion: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>
            </GridItem>

            {/* COLUMNA 2 */}
            <GridItem as={Stack} gap={5}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Modalidad
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field
                    value={evento.modalidad}
                    onChange={(e) =>
                      setEvento({ ...evento, modalidad: e.target.value })
                    }
                    bg={Colors.white}
                    color={Colors.black}
                    borderColor={Colors.borderColor}
                  >
                    <option value="PRESENCIAL">Presencial</option>
                    <option value="VIRTUAL">Virtual</option>
                    <option value="HIBRIDO">Híbrido</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Número de Horas
                </Field.Label>
                <Input
                  type="number"
                  value={evento.numero_horas || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      numero_horas: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Fin (Evento)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_fin)}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_fin: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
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
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Hora Fin
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_fin || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_fin: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Costo (USD)
                </Field.Label>
                <Input
                  type="number"
                  step="0.01"
                  value={evento.costo || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      costo: e.target.value ? parseFloat(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  disabled={evento.es_gratuito}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Asistencia Mín. Aprobación (%)
                </Field.Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={evento.asistencia_minima_pct || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      asistencia_minima_pct: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>
            </GridItem>

            {/* DESCRIPCIÓN */}
            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Descripción
                </Field.Label>
                <Textarea
                  value={evento.descripcion || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
                  size="lg"
                  minH="120px"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>
            </GridItem>

            {/* CHECKBOX GRATUITO */}
            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Checkbox.Root
                checked={evento.es_gratuito}
                onCheckedChange={(e) => {
                  const checked = e.valueOf();
                  setEvento({
                    ...evento,
                    es_gratuito: !!checked,
                    costo: checked ? 0 : evento.costo,
                  });
                }}
                size="lg"
              >
                <Checkbox.Control />
                <Checkbox.Label color={Colors.black} fontWeight="600">
                  Evento Gratuito
                </Checkbox.Label>
              </Checkbox.Root>
            </GridItem>
          </SimpleGrid>

          {/* BOTONES */}
          <Flex justify="space-between" mt={10} gap={4} direction={{ base: "column", md: "row" }}>
            <Button
              bg={Colors.gray}
              color={Colors.white}
              _hover={{ bg: Colors.grayHover }}
              onClick={handleSave}
              loading={saving}
              size="lg"
              flex={1}
              fontWeight="600"
            >
              Guardar Cambios
            </Button>

            <Button
              bg={Colors.wine}
              color={Colors.white}
              _hover={{ 
                bg: Colors.darkWine,
                transform: "translateY(-1px)",
                boxShadow: "lg"
              }}
              onClick={handleConfigurar}
              size="lg"
              flex={1}
              fontWeight="600"
            >
              Configurar Avanzado
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}