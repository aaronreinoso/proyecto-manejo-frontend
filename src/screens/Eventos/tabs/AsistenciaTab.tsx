import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Checkbox,
  HStack,
  Badge,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import { toaster } from "@/components/ui/toaster";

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
    id_evento_personal: string;
  };
}

// Para buscar al profesor en el staff y obtener su ID válido
interface Personal {
  id_evento_personal: string; // UUID
  usuario: {
    id_usuario: string;
  };
}

interface FilaAsistencia {
  id_inscripcion: string;
  nombre_completo: string;
  id_asistencia: number | null;
  porcentaje_asistencia: number | string; // string temporal para inputs
  observaciones: string;
  cumple: boolean; // Nuevo campo calculado para el check visual
}

export default function AsistenciaTab({ id }: { id: string }) {
  const [filas, setFilas] = useState<FilaAsistencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [registradorId, setRegistradorId] = useState<string | null>(null);

  // Configuración del evento (valor por defecto 75% si no está configurado)
  const [minAsistencia, setMinAsistencia] = useState<number>(75);

  // Obtener ID del usuario logueado
  const currentUserId = localStorage.getItem("userId");

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Cargar Evento (para configuración), Staff (para permisos), Inscripciones y Asistencias
      const [resEvento, resPersonal, resInscripciones, resAsistencias] =
        await Promise.all([
          ClientAxios.get(`/eventos/${id}`),
          ClientAxios.get(`/evento-personal?evento=${id}`),
          ClientAxios.get(`/inscripcion?evento=${id}`),
          ClientAxios.get(`/asistencia?evento=${id}`),
        ]);

      // Configurar porcentaje mínimo del evento
      const minPct = resEvento.data.asistencia_minima_pct;
      if (minPct !== undefined && minPct !== null) {
        setMinAsistencia(Number(minPct));
      }

      // Buscar ID del Personal (Profesor Logueado) para poder registrar
      const personal: Personal[] = resPersonal.data;
      const miRegistro = personal.find(
        (p) => p.usuario.id_usuario === currentUserId
      );

      if (miRegistro) {
        setRegistradorId(miRegistro.id_evento_personal);
      } else {
        toaster.create({
          description: "Aviso: No estás asignado como personal en este evento.",
          type: "warning",
          duration: 5000,
        });
      }

      // Procesar datos para la tabla
      const inscripciones: Inscripcion[] = resInscripciones.data;
      const asistencias: Asistencia[] = resAsistencias.data;

      // Mapa para búsqueda rápida
      const mapaAsistencias = new Map<string, Asistencia>();
      asistencias.forEach((a) => {
        if (a.inscripcion) {
          mapaAsistencias.set(a.inscripcion.id_inscripcion, a);
        }
      });

      const filasCombinadas: FilaAsistencia[] = inscripciones.map((insc) => {
        const asistenciaExistente = mapaAsistencias.get(insc.id_inscripcion);
        const porcentaje = asistenciaExistente?.porcentaje_asistencia || 0;

        return {
          id_inscripcion: insc.id_inscripcion,
          nombre_completo: `${insc.usuario.nombres} ${insc.usuario.apellidos}`,
          id_asistencia: asistenciaExistente?.id_asistencia || null,
          porcentaje_asistencia: porcentaje,
          observaciones: asistenciaExistente?.observaciones || "",
          // Calculamos si cumple con el mínimo configurado
          cumple: Number(porcentaje) >= (minPct || 75),
        };
      });

      setFilas(filasCombinadas);
    } catch (error: any) {
      console.error("Error al cargar datos de asistencia:", error);
      toaster.create({
        description: "Error al cargar los datos.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Manejador de cambios en los inputs
  const handleInputChange = (
    id_inscripcion: string,
    campo: keyof FilaAsistencia,
    valor: any
  ) => {
    setFilas((filasActuales) =>
      filasActuales.map((f) => {
        if (f.id_inscripcion === id_inscripcion) {
          const nuevaFila = { ...f, [campo]: valor };

          // LÓGICA AUTOMÁTICA: Recalcular el check visual si cambia el porcentaje
          if (campo === "porcentaje_asistencia") {
            const valorNum = Number(valor);
            if (!isNaN(valorNum)) {
              nuevaFila.cumple = valorNum >= minAsistencia;
            }
          }
          return nuevaFila;
        }
        return f;
      })
    );
  };

  const handleGuardarFila = async (fila: FilaAsistencia) => {
    // Validación de seguridad
    if (!registradorId) {
      toaster.create({
        description: "No tienes permisos para registrar asistencia.",
        type: "error",
      });
      return;
    }

    const pct = Number(fila.porcentaje_asistencia);
    if (pct < 0 || pct > 100) {
      toaster.create({
        description: "El porcentaje debe estar entre 0 y 100.",
        type: "error",
      });
      return;
    }

    try {
      const dto = {
        id_inscripcion: fila.id_inscripcion,
        porcentaje_asistencia: pct,
        observaciones: fila.observaciones,
        id_registrado_por: registradorId, // UUID dinámico
      };

      let response;
      if (fila.id_asistencia) {
        // UPDATE
        response = await ClientAxios.patch(
          `/asistencia/${fila.id_asistencia}`,
          dto
        );
        toaster.create({
          description: "Asistencia actualizada correctamente.",
          type: "success",
        });
      } else {
        // CREATE
        response = await ClientAxios.post("/asistencia", dto);
        // Actualizamos el ID para no crear duplicados si vuelve a guardar
        handleInputChange(
          fila.id_inscripcion,
          "id_asistencia",
          response.data.id_asistencia
        );
        toaster.create({
          description: "Asistencia registrada correctamente.",
          type: "success",
        });
      }
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Error desconocido";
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
        <Text fontSize="lg" fontWeight="bold" color={Colors.labelColor}>
          Registro de Asistencia
        </Text>
        <Badge colorPalette="blue" variant="subtle" size="lg">
          Mínimo requerido: {minAsistencia}%
        </Badge>
      </HStack>

      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
            <Table.ColumnHeader>Asistencia (%)</Table.ColumnHeader>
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
                  value={fila.porcentaje_asistencia}
                  onChange={(e) =>
                    handleInputChange(
                      fila.id_inscripcion,
                      "porcentaje_asistencia",
                      e.target.value
                    )
                  }
                  w="100px"
                  borderColor={Colors.inputBorder}
                  textAlign="center"
                />
              </Table.Cell>

              <Table.Cell>
                {/* Checkbox Visual Automático */}
                <Checkbox.Root
                  checked={fila.cumple}
                  disabled={true} // Solo lectura (automático)
                  colorPalette="teal"
                >
                  <Checkbox.Control />
                  <Checkbox.Label>
                    {fila.cumple ? "Cumple" : "Falta"}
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
                  disabled={!registradorId}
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
