import {
  Box,
  Button,
  Table,
  Input,
  Text,
  Spinner,
  Center,
  Badge,
  HStack,
  VStack,
  Flex,
  Icon,
} from "@chakra-ui/react";
import { useEffect, useState, useMemo } from "react";
import ClientAxios from "@/config/axios";
import { toaster } from "@/components/ui/toaster";
import { useConfig } from "@/context/ConfigContext";
import { FaSave, FaCheckCircle, FaTimesCircle, FaExclamationTriangle } from "react-icons/fa";

// --- Interfaces ---

interface Inscripcion {
  id_inscripcion: string;
  estado_inscripcion: string;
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
}

interface Personal {
  id_evento_personal: string;
  usuario: {
    id_usuario: string;
  };
}

interface FilaNota {
  id_inscripcion: string;
  nombre_completo: string;
  id_nota: string | null;
  nota_final: number | string; // string temporalmente mientras escribe
  aprobado: boolean;
  observaciones: string;
  isModified?: boolean; // Para saber si cambió
}

export default function NotasTab({ id }: { id: string }) {
  const { config } = useConfig();
  const [filas, setFilas] = useState<FilaNota[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [registradorId, setRegistradorId] = useState<string | null>(null);
  const [notaMinima, setNotaMinima] = useState<number>(70);

  // Colores dinámicos
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const currentUserId = localStorage.getItem("userId");

  // ==========================================
  // 1. Carga de Datos
  // ==========================================
  const loadData = async () => {
    setLoading(true);
    try {
      const [resEvento, resPersonal, resInscripciones, resNotas] =
        await Promise.all([
          ClientAxios.get(`/eventos/${id}`),
          ClientAxios.get(`/evento-personal?evento=${id}`),
          ClientAxios.get(`/inscripcion?evento=${id}`),
          ClientAxios.get(`/nota?evento=${id}`),
        ]);

      // Configurar nota mínima del evento
      const minNota = resEvento.data.nota_aprobacion;
      if (minNota !== undefined && minNota !== null) {
        setNotaMinima(Number(minNota));
      }

      // Validar permisos de docente
      const personal: Personal[] = resPersonal.data;
      const miRegistro = personal.find(
        (p) => p.usuario.id_usuario === currentUserId
      );

      if (miRegistro) {
        setRegistradorId(miRegistro.id_evento_personal);
      } else {
        // Opcional: mostrar aviso si no es staff
      }

      const inscripciones: Inscripcion[] = resInscripciones.data;
      const notas: Nota[] = resNotas.data;

      // Mapear notas existentes
      const mapaNotas = new Map<string, Nota>();
      notas.forEach((n) => {
        mapaNotas.set(n.inscripcion.id_inscripcion, n);
      });

      // 🟢 CORRECCIÓN: Filtramos solo los legalmente inscritos
      const alumnosValidos = inscripciones.filter(insc => 
          insc.estado_inscripcion === 'INSCRITO' || 
          insc.estado_inscripcion === 'APROBADO'
      );

      // Construir filas
      const filasCombinadas: FilaNota[] = alumnosValidos.map((insc) => {
        const notaExistente = mapaNotas.get(insc.id_inscripcion);
        return {
          id_inscripcion: insc.id_inscripcion,
          nombre_completo: `${insc.usuario.nombres} ${insc.usuario.apellidos}`,
          id_nota: notaExistente?.id_nota || null,
          nota_final: notaExistente?.nota_final ?? "",
          aprobado: notaExistente?.aprobado || false,
          observaciones: notaExistente?.observaciones || "",
          isModified: false,
        };
      });

      setFilas(filasCombinadas);
    } catch (error) {
      console.error("Error al cargar datos:", error);
      toaster.create({
        description: "Error al cargar las notas.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ==========================================
  // 2. Manejo de Cambios en Inputs
  // ==========================================
  const handleInputChange = (
    id_inscripcion: string,
    campo: keyof FilaNota,
    valor: string
  ) => {
    setFilas((prev) =>
      prev.map((fila) => {
        if (fila.id_inscripcion === id_inscripcion) {
          const nuevaFila = { ...fila, [campo]: valor, isModified: true };

          // Recalcular aprobación al vuelo
          if (campo === "nota_final") {
            const notaNum = parseFloat(valor);
            // Si está vacío o no es número, no está aprobado
            nuevaFila.aprobado = !isNaN(notaNum) && notaNum >= notaMinima;
          }
          return nuevaFila;
        }
        return fila;
      })
    );
  };

  // ==========================================
  // 3. Guardado Masivo (Bulk Save)
  // ==========================================
  const handleGuardarTodo = async () => {
    if (!registradorId) {
      toaster.create({
        description: "No tienes permisos para calificar.",
        type: "error",
      });
      return;
    }

    // Filtrar solo las modificadas o nuevas con valor
    const filasAGuardar = filas.filter(f => f.isModified || (f.nota_final !== "" && !f.id_nota));

    if (filasAGuardar.length === 0) {
      toaster.create({ description: "No hay cambios pendientes.", type: "info" });
      return;
    }

    // Validar rango
    const invalidas = filasAGuardar.some(
      f => Number(f.nota_final) < 0 || Number(f.nota_final) > 100
    );
    if (invalidas) {
      toaster.create({
        description: "Existen notas fuera del rango (0-100). Revísalas.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      // Procesamos todas las promesas en paralelo
      const promesas = filasAGuardar.map(fila => {
        const dto = {
          id_inscripcion: fila.id_inscripcion,
          nota_final: Number(fila.nota_final),
          aprobado: fila.aprobado,
          observaciones: fila.observaciones,
          id_registrado_por: registradorId,
        };

        if (fila.id_nota) {
          // Actualizar (PATCH)
          return ClientAxios.patch(`/nota/${fila.id_nota}`, dto);
        } else {
          // Crear (POST)
          return ClientAxios.post("/nota", dto);
        }
      });

      await Promise.all(promesas);

      toaster.create({
        title: "¡Éxito!",
        description: "Todas las notas se han guardado correctamente.",
        type: "success",
      });
      
      // Recargar para limpiar flags de modificado y traer IDs nuevos
      await loadData();

    } catch (error) {
      console.error(error);
      toaster.create({
        description: "Ocurrió un error al guardar algunas notas.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Cálculos para el resumen
  const resumen = useMemo(() => {
    const total = filas.length;
    const aprobados = filas.filter(f => f.aprobado).length;
    const reprobados = filas.filter(f => !f.aprobado && f.nota_final !== "").length;
    return { total, aprobados, reprobados };
  }, [filas]);

  if (loading) {
    return (
      <Center p={10}>
        <Spinner size="xl" color={primaryColor} />
      </Center>
    );
  }

  return (
    <Box>
      {/* --- Header con Estadísticas --- */}
      <Flex 
        direction={{ base: "column", md: "row" }} 
        justify="space-between" 
        align={{ base: "stretch", md: "center" }}
        mb={6} 
        gap={4}
      >
        <VStack align="start" gap={0}>
          <Text fontSize="lg" fontWeight="bold" color="gray.700">
            Registro de Calificaciones
          </Text>
          <Text fontSize="sm" color="gray.500">
            Nota mínima para aprobar: <b>{notaMinima}/100</b>
          </Text>
        </VStack>

        <HStack gap={4}>
          <Badge colorPalette="gray" fontSize="md" px={3} py={1}>
            Total: {resumen.total}
          </Badge>
          <Badge colorPalette="green" fontSize="md" px={3} py={1}>
            Aprobados: {resumen.aprobados}
          </Badge>
          <Badge colorPalette="red" fontSize="md" px={3} py={1}>
            Reprobados: {resumen.reprobados}
          </Badge>
        </HStack>
      </Flex>

      {/* --- Tabla de Notas --- */}
      <Box 
        border="1px solid" 
        borderColor="gray.200" 
        borderRadius="xl" 
        overflow="hidden"
        bg="white"
        mb={6}
      >
        <Table.Root variant="line" size="lg">
          <Table.Header bg="gray.50">
            <Table.Row>
              <Table.ColumnHeader color="gray.600">Estudiante</Table.ColumnHeader>
              <Table.ColumnHeader color="gray.600" textAlign="center" w="150px">Nota (0-100)</Table.ColumnHeader>
              <Table.ColumnHeader color="gray.600" textAlign="center">Estado</Table.ColumnHeader>
              <Table.ColumnHeader color="gray.600">Observaciones</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {filas.map((fila) => (
              <Table.Row key={fila.id_inscripcion} bg={fila.isModified ? "blue.50" : "white"}>
                <Table.Cell fontWeight="medium">
                  {fila.nombre_completo}
                </Table.Cell>

                <Table.Cell textAlign="center">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={fila.nota_final}
                    onChange={(e) =>
                      handleInputChange(fila.id_inscripcion, "nota_final", e.target.value)
                    }
                    textAlign="center"
                    fontWeight="bold"
                    borderColor={fila.isModified ? "blue.300" : "gray.300"}
                    bg="white"
                    _focus={{ borderColor: primaryColor, boxShadow: `0 0 0 1px ${primaryColor}` }}
                  />
                </Table.Cell>

                <Table.Cell textAlign="center">
                  {fila.nota_final === "" ? (
                    <Badge colorPalette="gray"><Icon as={FaExclamationTriangle} mr={1}/> Pendiente</Badge>
                  ) : fila.aprobado ? (
                    <Badge colorPalette="green" variant="solid"><Icon as={FaCheckCircle} mr={1}/> Aprobado</Badge>
                  ) : (
                    <Badge colorPalette="red" variant="solid"><Icon as={FaTimesCircle} mr={1}/> Reprobado</Badge>
                  )}
                </Table.Cell>

                <Table.Cell>
                  <Input
                    size="sm"
                    value={fila.observaciones}
                    onChange={(e) =>
                      handleInputChange(fila.id_inscripcion, "observaciones", e.target.value)
                    }
                    placeholder="Opcional..."
                    bg="white"
                    borderColor="gray.300"
                  />
                </Table.Cell>
              </Table.Row>
            ))}

            {filas.length === 0 && (
              <Table.Row>
                <Table.Cell colSpan={4} textAlign="center" py={8} color="gray.500">
                  No hay estudiantes inscritos en este evento.
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Root>
      </Box>

      {/* --- Footer Actions --- */}
      <Flex justify="flex-end" pt={2}>
        <Button
          size="xl"
          bg={primaryColor}
          color="white"
          _hover={{ bg: accentColor }}
          onClick={handleGuardarTodo}
          loading={saving}
          loadingText="Guardando..."
          disabled={!registradorId || filas.length === 0}
          boxShadow="lg"
        >
          <Icon as={FaSave} mr={2} />
          Guardar Todas las Notas
        </Button>
      </Flex>
    </Box>
  );
}