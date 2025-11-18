import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Checkbox, // <-- Importado para 'aprobado'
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
}

// Lo que esperamos de /nota?evento=ID
interface Nota {
  id_nota: string; // La entidad Nota tiene ID UUID (string)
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

// La estructura que usaremos para renderizar la tabla
interface FilaNota {
  id_inscripcion: string;
  nombre_completo: string;
  id_nota: string | null; // null si aún no se ha creado
  nota_final: number;
  aprobado: boolean;
  observaciones: string;
}

export default function NotasTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaNota[]>([]);
  const [loading, setLoading] = useState(true);

  // ID del personal que registra (simulado)
  // TODO: Este ID debería obtenerse del usuario logueado
  // Por ahora, lo hardcodeamos a '1' como en Postman.
  const ID_REGISTRADO_POR = 1;

  const loadData = async () => {
    setLoading(true);
    try {
      const [resInscripciones, resNotas] = await Promise.all([
        ClientAxios.get(`/inscripcion?evento=${id}`), // <-- Dependencia Dev 4
        ClientAxios.get(`/nota?evento=${id}`), // <-- Tu Backend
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
    } catch (error: any) {
      console.error('Error al cargar datos de notas:', error);
      toaster.create({
        title: 'Error al cargar datos',
        description:
          error.response?.data?.message ||
          'No se pudieron cargar los inscritos o las notas.',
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

  // Manejador para guardar una fila específica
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
        // --- ACTUALIZAR (PATCH) ---
        // Usamos el id_nota (UUID string)
        response = await ClientAxios.patch(`/nota/${fila.id_nota}`, dto);
      } else {
        // --- CREAR (POST) ---
        response = await ClientAxios.post('/nota', dto);
        // Actualizamos el id_nota en el estado para el próximo guardado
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
        Registro de Notas
      </Text>
      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
            <Table.ColumnHeader>Nota (0-100)</Table.ColumnHeader>
            <Table.ColumnHeader>¿Aprobado?</Table.ColumnHeader>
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
                  value={fila.nota_final}
                  onChange={(e) =>
                    handleInputChange(
                      fila.id_inscripcion,
                      'nota_final',
                      e.target.value,
                    )
                  }
                  w="100px"
                />
              </Table.Cell>
              <Table.Cell>
                <Checkbox.Root
                  checked={fila.aprobado}
                  onCheckedChange={(details) => {
                    handleInputChange(
                      fila.id_inscripcion,
                      'aprobado',
                      details.checked as boolean,
                    );
                  }}
                  colorScheme="teal"
                >
                  <Checkbox.Control />
                </Checkbox.Root>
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