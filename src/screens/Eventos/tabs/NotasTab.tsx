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
import { toaster } from "@/components/ui/toaster";
import { useConfig } from "@/context/ConfigContext";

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
    id_evento_personal: string;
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
  nota_final: number | string;
  aprobado: boolean;
  observaciones: string;
}

export default function NotasTab({ id }: { id: string }) {
  const { config } = useConfig();
  const [filas, setFilas] = useState<FilaNota[]>([]);
  const [loading, setLoading] = useState(true);
  const [registradorId, setRegistradorId] = useState<string | null>(null);
  const [notaMinima, setNotaMinima] = useState<number>(70);

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const currentUserId = localStorage.getItem("userId");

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

      const minNota = resEvento.data.nota_aprobacion;
      if (minNota !== undefined && minNota !== null) {
        setNotaMinima(Number(minNota));
      }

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
    } catch (error: unknown) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleInputChange = (
    id_inscripcion: string,
    campo: keyof FilaNota,
    valor: string | number | boolean
  ) => {
    setFilas((filasActuales) =>
      filasActuales.map((f) => {
        if (f.id_inscripcion === id_inscripcion) {
          const nuevaFila = { ...f, [campo]: valor };

          if (campo === "nota_final") {
            const notaNumerica = Number(valor);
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
    if (!registradorId) {
      toaster.create({
        description: "No estás asignado como personal para calificar.",
        type: "error",
      });
      return;
    }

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
        id_registrado_por: registradorId,
      };

      let response;
      if (fila.id_nota) {
        response = await ClientAxios.patch(`/nota/${fila.id_nota}`, dto);
        toaster.create({
          description: `Nota actualizada correctamente.`,
          type: "success",
        });
      } else {
        response = await ClientAxios.post("/nota", dto);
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
    } catch (error: unknown) {
      console.error(error);
      const err = error as { response?: { data?: { message?: string | string[] } } };
      const msg = err.response?.data?.message || "Error desconocido";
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
        <Spinner size="xl" color={primaryColor} />
      </Center>
    );
  }

  return (
    <Box>
      <HStack justify="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="bold" color="gray.700">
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
                  borderColor="gray.300"
                />
              </Table.Cell>

              <Table.Cell>
                <Checkbox.Root
                  checked={fila.aprobado}
                  disabled={true}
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
                  borderColor="gray.300"
                />
              </Table.Cell>

              <Table.Cell>
                <Button
                  size="sm"
                  bg={primaryColor}
                  color="white"
                  _hover={{ bg: accentColor }}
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