import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Textarea,
  Flex,
  Spinner,
  Center,
  SimpleGrid,
  GridItem,
  Checkbox,
  VStack,
  Image,
} from "@chakra-ui/react";

import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import ImageUploaderEvento from "@/components/ui/ImageUploaderEvento";
import { useThemeColors } from "@/hooks/useThemeColors";

// --------------------------
// Interfaces
// --------------------------
interface Evento {
  nombre_evento: string;
  descripcion: string;
  contenidos: string;
  objetivos: string;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripcion: string;
  fecha_fin_inscripcion: string;
  requiere_nota: boolean;
  nota_aprobacion: number | null;
  requiere_asistencia: boolean;
  asistencia_minima_pct: number | null;
  cupo_maximo: number;
  numero_horas: number; // <--- 1. NUEVO CAMPO EN INTERFAZ
  imagen_url?: string;
}

// --------------------------
// Helper para fechas
// --------------------------
const formatDateForInput = (dateString: string | Date | null | undefined): string => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toISOString().slice(0, 10);
};

export default function EventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const colors = useThemeColors();
  
  const roleName = localStorage.getItem("roleName");

  const [evento, setEvento] = useState<Evento | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ==========================================
  // Cargar evento
  // ==========================================
  const fetchEvento = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);

      setEvento({
        ...data,
        fecha_inicio: formatDateForInput(data.fecha_inicio),
        fecha_fin: formatDateForInput(data.fecha_fin),
        fecha_inicio_inscripcion: formatDateForInput(data.fecha_inicio_inscripcion),
        fecha_fin_inscripcion: formatDateForInput(data.fecha_fin_inscripcion),
      });
    } catch (error) {
      console.error("Error al cargar evento:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchEvento();
  }, [id, fetchEvento]);

  // ==========================================
  // Guardar cambios
  // ==========================================
  const handleSave = async () => {
    if (!evento) return;

    try {
      setSaving(true);

      const payload = {
        ...evento,
        estado: "Abierto",
        // 2. NUEVO CAMPO EN PAYLOAD
        numero_horas: Number(evento.numero_horas), 
        nota_aprobacion: evento.requiere_nota ? Number(evento.nota_aprobacion) : null,
        asistencia_minima_pct: evento.requiere_asistencia
          ? Number(evento.asistencia_minima_pct)
          : null,
        cupo_maximo: Number(evento.cupo_maximo),
      };

      await ClientAxios.patch(`/eventos/${id}`, payload);

      alert("Cambios guardados correctamente");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error al guardar cambios";
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading || !evento) {
    return (
      <Box bg={colors.background} minH="100vh">
        <NavBar />
        <Center h="70vh">
          <Spinner size="xl" color={colors.primary} />
        </Center>
      </Box>
    );
  }

  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      <Flex justify="center" px={4} pb={10}>
        <Box
          w="100%"
          maxW="850px"
          bg="white"
          border="1px solid"
          borderColor="gray.200"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          boxShadow="lg"
        >
          <Heading size="xl" mb={8} textAlign="center" color={colors.primary}>
            Configuración del Evento
          </Heading>

          {/* IMAGEN DEL EVENTO */}
          <VStack mb={6}>
            <Image
              borderRadius="xl"
              boxSize="260px"
              objectFit="cover"
              src={
                evento.imagen_url ||
                "https://cdn-icons-png.flaticon.com/512/6596/6596121.png"
              }
              alt="Imagen del evento"
              border="2px solid"
              borderColor={colors.primary}
            />

            <ImageUploaderEvento
              eventoId={id!}
              onUpload={(url) => setEvento((prev) => prev ? { ...prev, imagen_url: url } : null)}
            />
          </VStack>

          {/* FORMULARIO PRINCIPAL */}
          <SimpleGrid columns={{ base: 1 }} gap={6}>
            <GridItem>
              <Field.Root mb={4}>
                <Field.Label color={colors.primary}>Nombre del evento</Field.Label>
                <Input
                  bg="white"
                  color="gray.800"
                  value={evento.nombre_evento}
                  onChange={(e) =>
                    setEvento({ ...evento, nombre_evento: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color={colors.primary}>Descripción</Field.Label>
                <Textarea
                  bg="white"
                  color="gray.800"
                  minH="110px"
                  value={evento.descripcion}
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color={colors.primary}>Contenidos</Field.Label>
                <Textarea
                  bg="white"
                  color="gray.800"
                  minH="110px"
                  value={evento.contenidos}
                  onChange={(e) =>
                    setEvento({ ...evento, contenidos: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color={colors.primary}>Objetivos</Field.Label>
                <Textarea
                  bg="white"
                  color="gray.800"
                  minH="110px"
                  value={evento.objetivos}
                  onChange={(e) =>
                    setEvento({ ...evento, objetivos: e.target.value })
                  }
                />
              </Field.Root>
            </GridItem>

            {/* FECHAS */}
            <GridItem>
              <Heading size="md" color={colors.primary} mb={4}>
                Fechas del evento
              </Heading>

              <Field.Root mb={3}>
                <Field.Label color={colors.primary}>Inicio del evento</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_inicio}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_inicio: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={3}>
                <Field.Label color={colors.primary}>Fin del evento</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_fin}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_fin: e.target.value })
                  }
                />
              </Field.Root>

              <Heading size="md" color={colors.primary} mt={6} mb={4}>
                Fechas de inscripción
              </Heading>

              <Field.Root mb={3}>
                <Field.Label color={colors.primary}>Inicio inscripciones</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_inicio_inscripcion}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      fecha_inicio_inscripcion: e.target.value,
                    })
                  }
                />
              </Field.Root>

              <Field.Root mb={3}>
                <Field.Label color={colors.primary}>Fin inscripciones</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_fin_inscripcion}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      fecha_fin_inscripcion: e.target.value,
                    })
                  }
                />
              </Field.Root>
            </GridItem>

            {/* REGLAS DE CERTIFICACIÓN */}
            <GridItem>
              <Heading size="md" color={colors.primary} mb={3}>
                Reglas de certificación
              </Heading>

              {/* 3. VISUALIZACIÓN DEL NUEVO CAMPO (Número de Horas) */}
              <Field.Root mb={4}>
                <Field.Label color={colors.primary}>Número de Horas Académicas</Field.Label>
                <Input
                  bg="white"
                  type="number"
                  placeholder="Ej: 40"
                  value={evento.numero_horas}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      numero_horas: Number(e.target.value),
                    })
                  }
                />
              </Field.Root>

              {/* --- Requiere nota --- */}
              <Checkbox.Root
                checked={!!evento.requiere_nota}
                onCheckedChange={(checked) =>
                  setEvento((prev) => prev ? ({
                    ...prev,
                    requiere_nota: !!checked,
                    nota_aprobacion: checked ? prev.nota_aprobacion : null,
                  }) : null)
                }
                mt={2}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label color="gray.800">Requiere nota</Checkbox.Label>
              </Checkbox.Root>

              {evento.requiere_nota && (
                <Field.Root mt={2}>
                  <Field.Label color={colors.primary}>Nota mínima</Field.Label>
                  <Input
                    bg="white"
                    type="number"
                    value={evento.nota_aprobacion ?? ""}
                    onChange={(e) =>
                      setEvento((prev) => prev ? ({
                        ...prev,
                        nota_aprobacion: Number(e.target.value),
                      }) : null)
                    }
                  />
                </Field.Root>
              )}

              {/* --- Requiere asistencia --- */}
              <Checkbox.Root
                checked={!!evento.requiere_asistencia}
                onCheckedChange={(checked) =>
                  setEvento((prev) => prev ? ({
                    ...prev,
                    requiere_asistencia: !!checked,
                    asistencia_minima_pct: checked ? prev.asistencia_minima_pct : null,
                  }) : null)
                }
                mt={4}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label color="gray.800">Requiere asistencia</Checkbox.Label>
              </Checkbox.Root>

              {evento.requiere_asistencia && (
                <Field.Root mt={2}>
                  <Field.Label color={colors.primary}>Asistencia mínima (%)</Field.Label>
                  <Input
                    bg="white"
                    type="number"
                    value={evento.asistencia_minima_pct ?? ""}
                    onChange={(e) =>
                      setEvento((prev) => prev ? ({
                        ...prev,
                        asistencia_minima_pct: Number(e.target.value),
                      }) : null)
                    }
                  />
                </Field.Root>
              )}

              {/* CUPOS */}
              <Field.Root mt={4}>
                <Field.Label color={colors.primary}>Cupo máximo</Field.Label>
                <Input
                  bg="white"
                  type="number"
                  value={evento.cupo_maximo}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      cupo_maximo: Number(e.target.value),
                    })
                  }
                />
              </Field.Root>
            </GridItem>
          </SimpleGrid>

          {/* BOTONES DE ACCIÓN */}
          <Flex justify="space-between" mt={8} wrap="wrap" gap={4}>
            <Button
              bg="gray.500"
              color="white"
              _hover={{ bg: "gray.600" }}
              onClick={handleSave}
              loading={saving}
              size="lg"
              flexGrow={1}
            >
              Guardar cambios
            </Button>

            {roleName !== "Administrador" && (
              <Button
                bg={colors.accent}
                color="white"
                _hover={{ bg: colors.accentHover }}
                onClick={handleConfigurar}
                size="lg"
                flexGrow={1}
              >
                Configurar (Requisitos, Staff, etc.)
              </Button>
            )}
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}