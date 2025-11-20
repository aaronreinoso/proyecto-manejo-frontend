import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Checkbox,
  Badge,
  HStack,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import { toaster } from "@/components/ui/toaster"; // Usamos tu componente toaster

// --- Interfaces ---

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
    id_evento_personal: string; // UUID
  };
}

// Interfaz para buscar al profesor en el staff
interface Personal {
  id_evento_personal: string; // UUID
  usuario: {
    id_usuario: string;
  };
}

interface FilaNota {
  id_inscripcion: string;
  nombre_completo: string;
  id_nota: string | null;
  nota_final: number | string; // string temporalmente mientras se escribe
  aprobado: boolean;
  observaciones: string;
}

export default function NotasTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaNota[]>([]);
  const [loading, setLoading] = useState(true);
  const [registradorId, setRegistradorId] = useState<string | null>(null);
  const [notaMinima, setNotaMinima] = useState<number>(70); // Valor por defecto 70 si no se configura

  // ID del usuario actual (logueado)
  const currentUserId = localStorage.getItem("userId");

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Obtenemos Evento (para nota mínima), Personal (para ID registrador), Inscripciones y Notas
      const [resEvento, resPersonal, resInscripciones, resNotas] =
        await Promise.all([
          ClientAxios.get(`/eventos/${id}`),
          ClientAxios.get(`/evento-personal?evento=${id}`),
          ClientAxios.get(`/inscripcion?evento=${id}`),
          ClientAxios.get(`/nota?evento=${id}`),
        ]);

      // Configurar Nota Mínima del evento
      const minNota = resEvento.data.nota_aprobacion;
      if (minNota !== undefined && minNota !== null) {
        setNotaMinima(Number(minNota));
      }

      // Buscar ID del Personal (Profesor Logueado)
      const personal: Personal[] = resPersonal.data;
      const miRegistro = personal.find(
        (p) => p.usuario.id_usuario === currentUserId
      );

      if (miRegistro) {
        setRegistradorId(miRegistro.id_evento_personal);
      } else {
        toaster.create({
          description: "No tienes permisos de personal (staff) en este evento.",
          type: "warning",
          duration: 5000,
        });
      }

      // Procesar filas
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
          observaciones: notaExistente?.observaciones || "",
        };
      });

      setFilas(filasCombinadas);
    } catch (error: any) {
      console.error("Error al cargar datos:", error);
      toaster.create({
        description: "Error al cargar los datos de notas.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Manejador inteligente de cambios
  const handleInputChange = (
    id_inscripcion: string,
    campo: keyof FilaNota,
    valor: any
  ) => {
    setFilas((filasActuales) =>
      filasActuales.map((f) => {
        if (f.id_inscripcion === id_inscripcion) {
          const nuevaFila = { ...f, [campo]: valor };

          // LÓGICA AUTOMÁTICA: Si cambia la nota, recalculamos 'aprobado'
          if (campo === "nota_final") {
            const notaNumerica = Number(valor);
            // Si es un número válido, comparamos con la nota mínima
            if (!isNaN(notaNumerica)) {
              nuevaFila.aprobado = notaNumerica >= notaMinima;
            }
          }

          return nuevaFila;
        }
        return f;
      })
    );
  };

  const handleGuardarFila = async (fila: FilaNota) => {
    // Validación de seguridad: ID del registrador
    if (!registradorId) {
      toaster.create({
        description: "No estás asignado como personal para calificar.",
        type: "error",
      });
      return;
    }

    // Validación de nota
    const notaValor = Number(fila.nota_final);
    if (notaValor < 0 || notaValor > 100) {
      toaster.create({
        description: "La nota debe estar entre 0 y 100.",
        type: "error",
      });
      return;
    }

    try {
      const dto = {
        id_inscripcion: fila.id_inscripcion,
        nota_final: notaValor,
        aprobado: fila.aprobado,
        observaciones: fila.observaciones,
        id_registrado_por: registradorId, // UUID Correcto
      };

      let response;
      if (fila.id_nota) {
        // Actualizar
        response = await ClientAxios.patch(`/nota/${fila.id_nota}`, dto);
        toaster.create({
          description: `Nota actualizada correctamente.`,
          type: "success", // En Chakra v3 a veces es "success" o "info" según el tema
        });
      } else {
        // Crear
        response = await ClientAxios.post("/nota", dto);
        // Actualizar ID en la fila para evitar duplicados si se guarda de nuevo
        handleInputChange(
          fila.id_inscripcion,
          "id_nota",
          response.data.id_nota
        );

        toaster.create({
          description: `Nota registrada correctamente.`,
          type: "success",
        });
      }
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Error desconocido";
      // Si es array de errores (class-validator), mostramos el primero
      const descripcion = Array.isArray(msg) ? msg[0] : msg;

      toaster.create({
        description: `Error al guardar: ${descripcion}`,
        type: "error",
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
      <HStack justify="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="bold" mb={2} color={Colors.labelColor}>
          Registro de Notas
        </Text>
        <Badge colorPalette="blue" variant="subtle" size="lg">
          Nota mínima para aprobar: {notaMinima}%
        </Badge>
      </HStack>

      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
            <Table.ColumnHeader>Nota (0-100)</Table.ColumnHeader>
            <Table.ColumnHeader>Estado</Table.ColumnHeader>
            <Table.ColumnHeader>Observaciones</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {filas.map((fila) => (
            <Table.Row key={fila.id_inscripcion}>
              <Table.Cell fontWeight="medium">
                {fila.nombre_completo}
              </Table.Cell>

              <Table.Cell>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={fila.nota_final}
                  onChange={(e) =>
                    handleInputChange(
                      fila.id_inscripcion,
                      "nota_final",
                      e.target.value
                    )
                  }
                  w="100px"
                  borderColor={Colors.inputBorder}
                />
              </Table.Cell>

              <Table.Cell>
                {/* Checkbox deshabilitado para que sea solo lectura automática, 
                    o habilitado si quieres permitir override manual. 
                    Lo dejo "readOnly" visualmente para forzar la lógica automática. */}
                <Checkbox.Root
                  checked={fila.aprobado}
                  disabled={true} // Bloqueado porque es automático según la nota
                  colorPalette="teal"
                >
                  <Checkbox.Control />
                  <Checkbox.Label>
                    {fila.aprobado ? "Aprobado" : "Reprobado"}
                  </Checkbox.Label>
                </Checkbox.Root>
              </Table.Cell>

              <Table.Cell>
                <Input
                  type="text"
                  value={fila.observaciones}
                  onChange={(e) =>
                    handleInputChange(
                      fila.id_inscripcion,
                      "observaciones",
                      e.target.value
                    )
                  }
                  placeholder="Opcional"
                  borderColor={Colors.inputBorder}
                />
              </Table.Cell>

              <Table.Cell>
                <Button
                  size="sm"
                  bg={Colors.primaryColor}
                  color="white"
                  _hover={{ bg: Colors.hoverColor }}
                  onClick={() => handleGuardarFila(fila)}
                  disabled={!registradorId} // Deshabilitar si no hay permisos
                >
                  Guardar
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
          {filas.length === 0 && (
            <Table.Row>
              <Table.Cell colSpan={5} textAlign="center">
                No hay estudiantes inscritos en este evento.
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}
