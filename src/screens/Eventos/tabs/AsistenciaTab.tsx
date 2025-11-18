import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Heading,
  Flex,
} from '@chakra-ui/react';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import { toaster } from '@/components/ui/toaster';

// Colores fijos para este componente
const ComponentColors = {
  wine: "#7A061F",
  darkWine: "#5A0418",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F5F7FA",
  mediumGray: "#E0E5EB",
  textSecondary: "#6B7280",
  borderColor: "#D1D5DB",
  successGreen: "#059669",
  successGreenHover: "#047857",
  tableHeader: "#F0EFF4"
};

// --- Definición de Interfaces ---

interface Inscripcion {
  id_inscripcion: string;
  usuario: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
  };
}

interface Asistencia {
  id_asistencia: number;
  porcentaje_asistencia: number;
  observaciones?: string;
  inscripcion: {
    id_inscripcion: string;
  };
  registrado_por: {
    id_evento_personal: number;
  };
}

interface FilaAsistencia {
  id_inscripcion: string;
  nombre_completo: string;
  id_asistencia: number | null;
  porcentaje_asistencia: number;
  observaciones: string;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}

export default function AsistenciaTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaAsistencia[]>([]);
  const [loading, setLoading] = useState(true);

  const ID_REGISTRADO_POR = 1;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [resInscripciones, resAsistencias] = await Promise.all([
        ClientAxios.get(`/inscripcion?evento=${id}`),
        ClientAxios.get(`/asistencia?evento=${id}`),
      ]);

      const inscripciones: Inscripcion[] = resInscripciones.data;
      const asistencias: Asistencia[] = resAsistencias.data;

      const mapaAsistencias = new Map<string, Asistencia>();
      asistencias.forEach((a) => {
        mapaAsistencias.set(a.inscripcion.id_inscripcion, a);
      });

      const filasCombinadas: FilaAsistencia[] = inscripciones.map((insc) => {
        const asistenciaExistente = mapaAsistencias.get(insc.id_inscripcion);
        return {
          id_inscripcion: insc.id_inscripcion,
          nombre_completo: `${insc.usuario.nombres} ${insc.usuario.apellidos}`,
          id_asistencia: asistenciaExistente?.id_asistencia || null,
          porcentaje_asistencia:
            asistenciaExistente?.porcentaje_asistencia || 0,
          observaciones: asistenciaExistente?.observaciones || '',
        };
      });

      setFilas(filasCombinadas);
    } catch (error) {
      const apiError = error as ApiError;
      toaster.create({
        title: 'Error al cargar datos',
        description:
          apiError.response?.data?.message ||
          'No se pudieron cargar los inscritos o las asistencias.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInputChange = (
    id_inscripcion: string,
    campo: 'porcentaje_asistencia' | 'observaciones' | 'id_asistencia',
    valor: string | number | null,
  ) => {
    setFilas((filasActuales) =>
      filasActuales.map((f) => {
        if (f.id_inscripcion === id_inscripcion) {
          return { ...f, [campo]: valor };
        }
        return f;
      }),
    );
  };

  const handleGuardarFila = async (fila: FilaAsistencia) => {
    try {
      const dto = {
        id_inscripcion: fila.id_inscripcion,
        porcentaje_asistencia: Number(fila.porcentaje_asistencia),
        observaciones: fila.observaciones,
        id_registrado_por: ID_REGISTRADO_POR,
      };

      let response;
      if (fila.id_asistencia) {
        response = await ClientAxios.patch(
          `/asistencia/${fila.id_asistencia}`,
          dto,
        );
      } else {
        response = await ClientAxios.post('/asistencia', dto);
        handleInputChange(
          fila.id_inscripcion,
          'id_asistencia',
          response.data.id_asistencia,
        );
      }

      toaster.create({
        title: 'Guardado',
        description: `Asistencia de ${fila.nombre_completo} guardada.`,
        type: 'success',
      });
    } catch (error) {
      const apiError = error as ApiError;
      toaster.create({
        title: 'Error al guardar',
        description: apiError.response?.data?.message || 'Error desconocido',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <Box bg={ComponentColors.lightGray} p={10} borderRadius="2xl" minH="400px">
        <Center h="300px">
          <Box textAlign="center">
            <Spinner size="xl" color={ComponentColors.wine}  />
            <Text mt={4} color={ComponentColors.textSecondary} fontWeight="600">
              Cargando asistencias...
            </Text>
          </Box>
        </Center>
      </Box>
    );
  }

  return (
    <Box bg={ComponentColors.lightGray} p={10} borderRadius="2xl" minH="100vh">

      {/* Header */}
      <Box mb={8}>
        <Heading size="xl" color={ComponentColors.wine} mb={2} fontWeight="800">
          Registro de Asistencia
        </Heading>
        <Text color={ComponentColors.textSecondary} fontSize="md" fontWeight="500">
          Gestiona la asistencia de los estudiantes inscritos
        </Text>
      </Box>

      {/* Contador */}
      <Flex justify="space-between" align="center" mb={5}>
        <Text color={ComponentColors.textSecondary} fontSize="sm" fontWeight="700">
          {filas.length} {filas.length === 1 ? 'estudiante inscrito' : 'estudiantes inscritos'}
        </Text>
      </Flex>

      {/* Tabla */}
      <Box
        bg={ComponentColors.white}
        borderRadius="2xl"
        overflow="hidden"
        boxShadow="md"
        border="1px solid"
        borderColor={ComponentColors.borderColor}
      >
        <Table.Root size="md" variant="outline">
          <Table.Header>
            <Table.Row bg={ComponentColors.tableHeader}>
              {['Estudiante', 'Asistencia (%)', 'Observaciones', 'Acciones'].map(
                (titulo, idx) => (
                  <Table.ColumnHeader
                    key={idx}
                    color={ComponentColors.black}
                    fontWeight="800"
                    fontSize="xs"
                    py={4}
                    px={6}
                    textTransform="uppercase"
                    letterSpacing="wider"
                  >
                    {titulo}
                  </Table.ColumnHeader>
                ),
              )}
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {filas.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={4} py={20} textAlign="center">
                  <Text
                    color={ComponentColors.textSecondary}
                    fontSize="lg"
                    fontWeight="700"
                    mb={2}
                  >
                    No hay estudiantes inscritos
                  </Text>
                  <Text color={ComponentColors.textSecondary} fontSize="sm">
                    Cuando existan inscripciones aparecerán aquí.
                  </Text>
                </Table.Cell>
              </Table.Row>
            ) : (
              filas.map((fila, idx) => (
                <Table.Row
                  key={fila.id_inscripcion}
                  _hover={{ bg: ComponentColors.lightGray }}
                  borderBottom={idx !== filas.length - 1 ? '1px solid' : 'none'}
                  borderBottomColor={ComponentColors.mediumGray}
                >
                  <Table.Cell py={4} px={6}>
                    <Text fontWeight="700" color={ComponentColors.black} fontSize="md">
                      {fila.nombre_completo}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={fila.porcentaje_asistencia}
                      onChange={(e) =>
                        handleInputChange(
                          fila.id_inscripcion,
                          'porcentaje_asistencia',
                          e.target.value,
                        )
                      }
                      w="110px"
                      borderRadius="lg"
                      borderColor={ComponentColors.borderColor}
                      _hover={{ borderColor: ComponentColors.wine }}
                      _focus={{
                        borderColor: ComponentColors.wine,
                        boxShadow: `0 0 0 1px ${ComponentColors.wine}`,
                      }}
                    />
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Input
                      type="text"
                      value={fila.observaciones}
                      onChange={(e) =>
                        handleInputChange(
                          fila.id_inscripcion,
                          'observaciones',
                          e.target.value,
                        )
                      }
                      placeholder="Opcional"
                      borderRadius="lg"
                      borderColor={ComponentColors.borderColor}
                      _hover={{ borderColor: ComponentColors.wine }}
                      _focus={{
                        borderColor: ComponentColors.wine,
                        boxShadow: `0 0 0 1px ${ComponentColors.wine}`,
                      }}
                    />
                  </Table.Cell>

                  <Table.Cell py={4} px={6} textAlign="right">
                    <Button
                      size="sm"
                      bg={ComponentColors.successGreen}
                      color={ComponentColors.white}
                      borderRadius="lg"
                      px={5}
                      fontWeight="700"
                      _hover={{
                        bg: ComponentColors.successGreenHover,
                        transform: 'scale(1.05)',
                      }}
                      onClick={() => handleGuardarFila(fila)}
                    >
                      Guardar
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table.Root>
      </Box>
    </Box>
  );
}
