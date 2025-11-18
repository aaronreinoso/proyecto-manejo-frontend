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
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import ImageUploaderEvento from "@/components/ui/ImageUploaderEvento";

// --------------------------
// Helper para fechas
// --------------------------
const formatDateForInput = (dateString: any) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toISOString().slice(0, 10);
};

export default function EventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ==========================================
  // Cargar evento
  // ==========================================
  const fetchEvento = async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);

      setEvento({
        ...data,
        fecha_inicio: formatDateForInput(data.fecha_inicio),
        fecha_fin: formatDateForInput(data.fecha_fin),
        fecha_inicio_inscripcion: formatDateForInput(data.fecha_inicio_inscripcion),
        fecha_fin_inscripcion: formatDateForInput(data.fecha_fin_inscripcion),
        // Aseguramos que numero_horas tenga un valor o sea string vacío
        numero_horas: data.numero_horas || "", 
      });
    } catch (error) {
      console.error("Error al cargar evento:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchEvento();
  }, [id]);

  // ==========================================
  // Guardar cambios
  // ==========================================
  const handleSave = async () => {
    try {
      setSaving(true);

      const payload = {
        ...evento,
        estado: "Abierto",
        nota_aprobacion: evento.requiere_nota ? Number(evento.nota_aprobacion) : null,
        asistencia_minima_pct: evento.requiere_asistencia
          ? Number(evento.asistencia_minima_pct)
          : null,
        cupo_maximo: Number(evento.cupo_maximo),
        // Convertimos a número al guardar
        numero_horas: Number(evento.numero_horas), 
      };

      await ClientAxios.patch(`/eventos/${id}`, payload);

      alert("Cambios guardados correctamente");
    } catch (error: any) {
      alert(error.response?.data?.message || "Error al guardar cambios");
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading || !evento) {
    return (
      <Box bg="white" minH="100vh">
        <NavBar />
        <Center h="70vh">
          <Spinner size="xl" />
        </Center>
      </Box>
    );
  }

  return (
    <Box bg="white" minH="100vh">
      <NavBar />
      <Flex justify="center" px={4} pb={10}>
        <Box
          w="100%"
          maxW="850px"
          bg="white"
          border="1px solid #ddd"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          boxShadow="lg"
        >
          <Heading size="xl" mb={8} textAlign="center" color="black">
            Configuración del Evento
          </Heading>

          {/* ============================
              IMAGEN DEL EVENTO
          ============================ */}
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
              border="2px solid #ccc"
            />

            <ImageUploaderEvento
              eventoId={id!}
              onUpload={(url) => setEvento((prev: any) => ({ ...prev, imagen_url: url }))}
            />
          </VStack>

          {/* ============================
              FORMULARIO PRINCIPAL
          ============================ */}
          <SimpleGrid columns={{ base: 1 }} gap={6}>
            <GridItem>
              <Field.Root mb={4}>
                <Field.Label color="black">Nombre del evento</Field.Label>
                <Input
                  bg="white"
                  color="black"
                  value={evento.nombre_evento}
                  onChange={(e) =>
                    setEvento({ ...evento, nombre_evento: e.target.value })
                  }
                />
              </Field.Root>

              {/* 🔹 CAMPO NÚMERO DE HORAS AÑADIDO AQUÍ 🔹 */}
              <Field.Root mb={4}>
                <Field.Label color="black">Número de Horas</Field.Label>
                <Input
                  bg="white"
                  color="black"
                  type="number"
                  placeholder="Ej: 40"
                  value={evento.numero_horas}
                  onChange={(e) =>
                    setEvento({ ...evento, numero_horas: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color="black">Descripción</Field.Label>
                <Textarea
                  bg="white"
                  color="black"
                  minH="110px"
                  value={evento.descripcion}
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color="black">Contenidos</Field.Label>
                <Textarea
                  bg="white"
                  color="black"
                  minH="110px"
                  value={evento.contenidos}
                  onChange={(e) =>
                    setEvento({ ...evento, contenidos: e.target.value })
                  }
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color="black">Objetivos</Field.Label>
                <Textarea
                  bg="white"
                  color="black"
                  minH="110px"
                  value={evento.objetivos}
                  onChange={(e) =>
                    setEvento({ ...evento, objetivos: e.target.value })
                  }
                />
              </Field.Root>
            </GridItem>

            {/* ============================
                FECHAS (INSCRIPCIÓN + EVENTO)
            ============================ */}
            <GridItem>
              <Heading size="md" color="black" mb={4}>
                Fechas del evento
              </Heading>

              <Field.Root mb={3}>
                <Field.Label color="black">Inicio del evento</Field.Label>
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
                <Field.Label color="black">Fin del evento</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_fin}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_fin: e.target.value })
                  }
                />
              </Field.Root>

              <Heading size="md" color="black" mt={6} mb={4}>
                Fechas de inscripción
              </Heading>

              <Field.Root mb={3}>
                <Field.Label color="black">Inicio inscripciones</Field.Label>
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
                <Field.Label color="black">Fin inscripciones</Field.Label>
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

            {/* ============================
                REGLAS DE CERTIFICACIÓN
            ============================ */}
            <GridItem>
              <Heading size="md" color="black" mb={3}>
                Reglas de certificación
              </Heading>

              {/* --- Requiere nota --- */}
              <Checkbox.Root
                checked={!!evento.requiere_nota}
                onCheckedChange={(checked) =>
                  setEvento((prev: any) => ({
                    ...prev,
                    requiere_nota: !!checked,
                    nota_aprobacion: checked ? prev.nota_aprobacion : null,
                  }))
                }
                mt={2}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label color="black">Requiere nota</Checkbox.Label>
              </Checkbox.Root>

              {evento.requiere_nota && (
                <Field.Root mt={2}>
                  <Field.Label color="black">Nota mínima</Field.Label>
                  <Input
                    bg="white"
                    type="number"
                    value={evento.nota_aprobacion ?? ""}
                    onChange={(e) =>
                      setEvento((prev: any) => ({
                        ...prev,
                        nota_aprobacion: e.target.value,
                      }))
                    }
                  />
                </Field.Root>
              )}

              {/* --- Requiere asistencia --- */}
              <Checkbox.Root
                checked={!!evento.requiere_asistencia}
                onCheckedChange={(checked) =>
                  setEvento((prev: any) => ({
                    ...prev,
                    requiere_asistencia: !!checked,
                    asistencia_minima_pct: checked
                      ? prev.asistencia_minima_pct
                      : null,
                  }))
                }
                mt={4}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label color="black">Requiere asistencia</Checkbox.Label>
              </Checkbox.Root>

              {evento.requiere_asistencia && (
                <Field.Root mt={2}>
                  <Field.Label color="black">Asistencia mínima (%)</Field.Label>
                  <Input
                    bg="white"
                    type="number"
                    value={evento.asistencia_minima_pct ?? ""}
                    onChange={(e) =>
                      setEvento((prev: any) => ({
                        ...prev,
                        asistencia_minima_pct: e.target.value,
                      }))
                    }
                  />
                </Field.Root>
              )}

              {/* CUPOS */}
              <Field.Root mt={4}>
                <Field.Label color="black">Cupo máximo</Field.Label>
                <Input
                  bg="white"
                  type="number"
                  value={evento.cupo_maximo}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      cupo_maximo: e.target.value,
                    })
                  }
                />
              </Field.Root>
            </GridItem>
          </SimpleGrid>

          {/* ============================
              BOTONES ORIGINALES
          ============================ */}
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

            <Button
              bg="#0066FF"
              color="white"
              _hover={{ bg: "#0052d6" }}
              onClick={handleConfigurar}
              size="lg"
              flexGrow={1}
            >
              Configurar (Requisitos, Staff, etc.)
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}