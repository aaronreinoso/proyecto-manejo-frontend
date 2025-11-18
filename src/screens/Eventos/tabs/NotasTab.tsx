import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Checkbox,
  Heading,
  Flex,
} from '@chakra-ui/react';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import { toaster } from '@/components/ui/toaster';

// Colores fijos para este componente
const ComponentColors = {
  wine: "#800000",
  darkWine: "#600000",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  successGreen: "#059669",
  successGreenHover: "#047857",
  checkboxGreen: "#10B981",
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

interface Nota {
  id_nota: string;
  nota_final: number;
  aprobado: boolean;
  observaciones?: string;
  inscripcion: {
    id_inscripcion: string;
  };
  registrado_por: {
    id_evento_personal: number;
  };
}

interface FilaNota {
  id_inscripcion: string;
  nombre_completo: string;
  id_nota: string | null;
  nota_final: number;
  aprobado: boolean;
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

export default function NotasTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaNota[]>([]);
  const [loading, setLoading] = useState(true);

  const ID_REGISTRADO_POR = 1;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [resInscripciones, resNotas] = await Promise.all([
        ClientAxios.get(`/inscripcion?evento=${id}`),
        ClientAxios.get(`/nota?evento=${id}`),
      ]);

      const inscripciones: Inscripcion[] = resInscripciones.data;
      const notas: Nota[] = resNotas.data;

      const mapaNotas = new Map<string, Nota>();
      notas.forEach((n) => {
        mapaNotas.set(n.inscripcion.id_inscripcion, n);
      });

      const filasCombinadas: FilaNota[] = inscripciones.map((insc) => {
        const notaExistente = mapaNotas.get(insc.id_inscripcion);
        return {
          id_inscripcion: insc.id_inscripcion,
          nombre_completo: `${insc.usuario.nombres} ${insc.usuario.apellidos}`,
          id_nota: notaExistente?.id_nota || null,
          nota_final: notaExistente?.nota_final || 0,
          aprobado: notaExistente?.aprobado || false,
          observaciones: notaExistente?.observaciones || '',
        };
      });

      setFilas(filasCombinadas);
    } catch (error) {
      const apiError = error as ApiError;
      toaster.create({
        title: 'Error al cargar datos',
        description:
          apiError.response?.data?.message ||
          'No se pudieron cargar los inscritos o las notas.',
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
    campo: 'nota_final' | 'aprobado' | 'observaciones' | 'id_nota',
    valor: string | number | boolean,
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

  const handleGuardarFila = async (fila: FilaNota) => {
    try {
      const dto = {
        id_inscripcion: fila.id_inscripcion,
        nota_final: Number(fila.nota_final),
        aprobado: Boolean(fila.aprobado),
        observaciones: fila.observaciones,
        id_registrado_por: ID_REGISTRADO_POR,
      };

      let response;
      if (fila.id_nota) {
        response = await ClientAxios.patch(`/nota/${fila.id_nota}`, dto);
      } else {
        response = await ClientAxios.post('/nota', dto);

        handleInputChange(
          fila.id_inscripcion,
          'id_nota',
          response.data.id_nota,
        );
      }

      toaster.create({
        title: 'Guardado',
        description: `Nota de ${fila.nombre_completo} guardada.`,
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
      <Box bg={ComponentColors.lightGray} p={8} borderRadius="xl" minH="400px">
        <Center h="300px">
          <Box textAlign="center">
            <Spinner size="xl" color={ComponentColors.wine} />
            <Text mt={4} color={ComponentColors.textSecondary} fontWeight="600">
              Cargando notas...
            </Text>
          </Box>
        </Center>
      </Box>
    );
  }

  return (
    <Box
      bg={ComponentColors.lightGray}
      p={10}
      borderRadius="2xl"
      minH="100vh"
      boxShadow="inset 0 0 25px rgba(0,0,0,0.06)"
    >
      {/* Header */}
      <Box mb={10}>
        <Heading
          size="xl"
          color={ComponentColors.wine}
          fontWeight="800"
          letterSpacing="tight"
        >
          Registro de Notas
        </Heading>
        <Text color={ComponentColors.textSecondary} fontSize="md" mt={2}>
          Gestiona las calificaciones de los estudiantes inscritos
        </Text>
      </Box>

      {/* Contador */}
      <Flex justify="space-between" align="center" mb={4}>
        <Text color={ComponentColors.textSecondary} fontSize="sm" fontWeight="600">
          {filas.length}{' '}
          {filas.length === 1 ? 'estudiante inscrito' : 'estudiantes inscritos'}
        </Text>
      </Flex>

      {/* Tabla */}
      <Box
        bg={ComponentColors.white}
        borderRadius="2xl"
        overflow="hidden"
        boxShadow="0 8px 25px rgba(0,0,0,0.08)"
        border="1px solid"
        borderColor={ComponentColors.mediumGray}
      >
        <Box overflowX="auto">
          <Table.Root size="md" variant="outline">
            <Table.Header>
              <Table.Row bg={ComponentColors.lightGray}>
                {[
                  'Estudiante',
                  'Nota (0-100)',
                  '¿Aprobado?',
                  'Observaciones',
                  'Acciones',
                ].map((titulo) => (
                  <Table.ColumnHeader
                    key={titulo}
                    color={ComponentColors.black}
                    fontWeight="800"
                    fontSize="xs"
                    py={5}
                    px={6}
                    letterSpacing="1px"
                    textTransform="uppercase"
                    borderBottom="2px solid"
                    borderColor={ComponentColors.mediumGray}
                  >
                    {titulo}
                  </Table.ColumnHeader>
                ))}
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {filas.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={5} py={14} textAlign="center">
                    <Text color={ComponentColors.textSecondary} fontSize="lg" fontWeight="700">
                      No hay estudiantes inscritos
                    </Text>
                    <Text color={ComponentColors.textSecondary} fontSize="sm">
                      Cuando existan inscripciones aparecerán aquí automáticamente
                    </Text>
                  </Table.Cell>
                </Table.Row>
              ) : (
                filas.map((fila, idx) => (
                  <Table.Row
                    key={fila.id_inscripcion}
                    bg={idx % 2 === 0 ? 'white' : '#FAFAFA'}
                    _hover={{
                      bg: '#F1F5F9',
                      transform: 'scale(1.002)',
                      transition: 'all .15s ease',
                    }}
                    borderBottom="1px solid"
                    borderColor={ComponentColors.mediumGray}
                  >
                    <Table.Cell py={4} px={6}>
                      <Text fontWeight="600" color={ComponentColors.black} fontSize="md">
                        {fila.nombre_completo}
                      </Text>
                    </Table.Cell>

                    <Table.Cell py={4} px={6}>
                      <Flex justify="center">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={fila.nota_final}
                          onChange={(e) =>
                            handleInputChange(
                              fila.id_inscripcion,
                              'nota_final',
                              e.target.value,
                            )
                          }
                          w="100px"
                          textAlign="center"
                          bg="white"
                          borderRadius="lg"
                          color={ComponentColors.black}
                          borderColor={ComponentColors.borderColor}
                          borderWidth="2px"
                          _hover={{ borderColor: ComponentColors.wine }}
                          _focus={{
                            borderColor: ComponentColors.wine,
                            boxShadow: `0 0 0 2px ${ComponentColors.wine}40`,
                          }}
                        />
                      </Flex>
                    </Table.Cell>

                    <Table.Cell py={4} px={6}>
                      <Flex justify="center">
                        <Checkbox.Root
                          checked={fila.aprobado}
                          onCheckedChange={(details) => {
                            handleInputChange(
                              fila.id_inscripcion,
                              'aprobado',
                              details.checked as boolean,
                            );
                          }}
                        >
                          <Checkbox.Control
                            borderColor={ComponentColors.borderColor}
                            borderRadius="md"
                            borderWidth="2px"
                            _checked={{
                              bg: ComponentColors.checkboxGreen,
                              borderColor: ComponentColors.checkboxGreen,
                              boxShadow: `0 0 0 2px ${ComponentColors.checkboxGreen}40`,
                            }}
                          />
                          <Checkbox.Label
                            ml={2}
                            color={ComponentColors.black}
                            fontWeight="500"
                            fontSize="sm"
                          >
                            {fila.aprobado ? 'Sí' : 'No'}
                          </Checkbox.Label>
                        </Checkbox.Root>
                      </Flex>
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
                        bg="white"
                        borderRadius="lg"
                        color={ComponentColors.black}
                        borderColor={ComponentColors.borderColor}
                        borderWidth="2px"
                        _hover={{ borderColor: ComponentColors.wine }}
                        _focus={{
                          borderColor: ComponentColors.wine,
                          boxShadow: `0 0 0 2px ${ComponentColors.wine}40`,
                        }}
                      />
                    </Table.Cell>

                    <Table.Cell py={4} px={6}>
                      <Flex justify="center">
                        <Button
                          size="sm"
                          bg={ComponentColors.successGreen}
                          color="white"
                          borderRadius="lg"
                          fontWeight="700"
                          px={7}
                          py={5}
                          _hover={{
                            bg: ComponentColors.successGreenHover,
                            transform: 'translateY(-2px)',
                            boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
                          }}
                          _active={{
                            transform: 'translateY(0)',
                          }}
                          transition="all .15s ease"
                          onClick={() => handleGuardarFila(fila)}
                        >
                          Guardar
                        </Button>
                      </Flex>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table.Root>
        </Box>
      </Box>
    </Box>
  );
}
