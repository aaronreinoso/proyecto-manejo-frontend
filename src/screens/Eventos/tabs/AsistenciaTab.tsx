import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';
import { toaster } from '@/components/ui/toaster';

// --- Definición de Interfaces ---

// Lo que esperamos de /inscripcion?evento=ID
interface Inscripcion {
  id_inscripcion: string;
  usuario: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
  };
  // ... otros campos de inscripción
}

// Lo que esperamos de /asistencia?evento=ID
interface Asistencia {
  id_asistencia: number; // La entidad Asistencia tiene ID numérico
  porcentaje_asistencia: number;
  observaciones?: string;
  inscripcion: {
    id_inscripcion: string;
  };
  registrado_por: {
    id_evento_personal: number;
  };
}

// La estructura que usaremos para renderizar la tabla
interface FilaAsistencia {
  id_inscripcion: string;
  nombre_completo: string;
  id_asistencia: number | null; // null si aún no se ha creado
  porcentaje_asistencia: number;
  observaciones: string;
}

export default function AsistenciaTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaAsistencia[]>([]);
  const [loading, setLoading] = useState(true);

  // ID del personal que registra (simulado)
  // TODO: Este ID debería obtenerse del usuario logueado
  // Por ahora, lo hardcodeamos a '1' como en Postman.
  const ID_REGISTRADO_POR = 1;

  const loadData = async () => {
    setLoading(true);
    try {
      // Obtenemos inscritos y asistencias en paralelo
      const [resInscripciones, resAsistencias] = await Promise.all([
        ClientAxios.get(`/inscripcion?evento=${id}`), // <-- Dependencia Dev 4
        ClientAxios.get(`/asistencia?evento=${id}`), // <-- Tu Backend
      ]);

      const inscripciones: Inscripcion[] = resInscripciones.data;
      const asistencias: Asistencia[] = resAsistencias.data;

      // Creamos un mapa de asistencias para búsqueda rápida
      const mapaAsistencias = new Map<string, Asistencia>();
      asistencias.forEach((a) => {
        mapaAsistencias.set(a.inscripcion.id_inscripcion, a);
      });

      // Combinamos los datos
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
    } catch (error: any) {
      console.error('Error al cargar datos de asistencia:', error);
      toaster.create({
        title: 'Error al cargar datos',
        description:
          error.response?.data?.message ||
          'No se pudieron cargar los inscritos o las asistencias.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Manejador para actualizar el estado local de la fila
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

  // Manejador para guardar una fila específica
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
        // --- ACTUALIZAR (PATCH) ---
        // Usamos el id_asistencia (numérico)
        response = await ClientAxios.patch(
          `/asistencia/${fila.id_asistencia}`,
          dto,
        );
      } else {
        // --- CREAR (POST) ---
        response = await ClientAxios.post('/asistencia', dto);
        // Actualizamos el id_asistencia en el estado para el próximo guardado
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
    } catch (error: any) {
      toaster.create({
        title: 'Error al guardar',
        description: error.response?.data?.message || 'Error desconocido',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <Center p={10}>
        <Spinner size="xl" color={Colors.primaryColor} />
      </Center>
    );
  }

  return (
    <Box>
      <Text fontSize="lg" fontWeight="bold" mb={4} color={Colors.labelColor}>
        Registro de Asistencia
      </Text>
      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
            <Table.ColumnHeader>Asistencia (%)</Table.ColumnHeader>
            <Table.ColumnHeader>Observaciones</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {filas.map((fila) => (
            <Table.Row key={fila.id_inscripcion}>
              <Table.Cell>{fila.nombre_completo}</Table.Cell>
              <Table.Cell>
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
                  w="100px"
                />
              </Table.Cell>
              <Table.Cell>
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
                />
              </Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  bg={Colors.primaryColor}
                  color="white"
                  _hover={{ bg: Colors.hoverColor }}
                  onClick={() => handleGuardarFila(fila)}
                >
                  Guardar
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}