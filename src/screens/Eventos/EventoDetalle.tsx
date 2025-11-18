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
<<<<<<< HEAD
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
=======
  Stack,
  Text,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import ClientAxios from '@/config/axios';
import NavBar from '@/components/ui/NavBar';

// Colores fijos
const Colors = {
  wine: "#800000",
  darkWine: "#600000",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  gray: "#6B7280",
  grayHover: "#4B5563",
};

interface Evento {
  nombre_evento: string;
  descripcion?: string;
  lugar?: string;
  fecha_inicio?: string | Date;
  fecha_fin?: string | Date;
  fecha_inicio_inscripcion?: string | Date;
  fecha_fin_inscripcion?: string | Date;
  hora_inicio?: string;
  hora_fin?: string;
  modalidad: string;
  cupo_maximo?: number;
  numero_horas?: number;
  costo?: number;
  es_gratuito: boolean;
  nota_aprobacion?: number;
  asistencia_minima_pct?: number;
}

const formatDateForInput = (dateString: string | Date | undefined) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error formateando fecha:', dateString, error);
    return '';
  }
>>>>>>> develop
};

export default function EventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState<Evento | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

<<<<<<< HEAD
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
      });
=======
  const fetchEvento = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get<Evento>(`/eventos/${id}`);
      setEvento(data);
>>>>>>> develop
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
    try {
      setSaving(true);
<<<<<<< HEAD

      const payload = {
        ...evento,
        nota_aprobacion: evento.requiere_nota ? Number(evento.nota_aprobacion) : null,
        asistencia_minima_pct: evento.requiere_asistencia
          ? Number(evento.asistencia_minima_pct)
          : null,
        cupo_maximo: Number(evento.cupo_maximo),
      };

      await ClientAxios.patch(`/eventos/${id}`, payload);

      alert("Cambios guardados correctamente");
    } catch (error: any) {
      alert(error.response?.data?.message || "Error al guardar cambios");
=======
      await ClientAxios.patch(`/eventos/${id}`, evento);
      alert('Cambios guardados correctamente');
    } catch (error: unknown) {
      console.error('Error al guardar:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      alert(`Hubo un error al guardar: ${errorMessage}`);
>>>>>>> develop
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading || !evento) {
    return (
<<<<<<< HEAD
      <Box bg="white" minH="100vh">
        <NavBar />
        <Center h="70vh">
          <Spinner size="xl" />
=======
      <Box bg={Colors.lightGray} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={Colors.wine} />
>>>>>>> develop
        </Center>
      </Box>
    );
  }

<<<<<<< HEAD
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
=======
  if (!evento) {
    return (
      <Box bg={Colors.lightGray} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Text fontSize="lg" color={Colors.textSecondary}>
            No se encontró el evento.
          </Text>
        </Center>
      </Box>
    );
  }

  return (
    <Box bg={Colors.lightGray} minH="100vh">
      <NavBar />

      <Flex justify="center" px={4} py={8}>
        <Box
          w="100%"
          maxW="1000px"
          bg={Colors.white}
          p={{ base: 6, md: 10 }}
          borderRadius="2xl"
          boxShadow="0 4px 6px rgba(0,0,0,0.07)"
          border="1px solid"
          borderColor={Colors.borderColor}
        >
          {/* Header */}
          <Box mb={8}>
            <Heading size="2xl" mb={2} color={Colors.black} fontWeight="700">
              Configuración del Evento
            </Heading>
            <Text color={Colors.textSecondary} fontSize="md">
              Edita la información y configuración del evento
            </Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
            {/* COLUMNA 1 */}
            <GridItem as={Stack} gap={5}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Nombre del Evento
                </Field.Label>
>>>>>>> develop
                <Input
                  bg="white"
                  color="black"
                  value={evento.nombre_evento}
                  onChange={(e) =>
                    setEvento({ ...evento, nombre_evento: e.target.value })
                  }
<<<<<<< HEAD
                />
              </Field.Root>

              <Field.Root mb={4}>
                <Field.Label color="black">Descripción</Field.Label>
                <Textarea
                  bg="white"
                  color="black"
                  minH="110px"
                  value={evento.descripcion}
=======
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Lugar
                </Field.Label>
                <Input
                  value={evento.lugar || ''}
>>>>>>> develop
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
<<<<<<< HEAD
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
=======
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  placeholder="Ej: Auditorio FISEI"
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Inicio (Evento)
                </Field.Label>
>>>>>>> develop
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_inicio}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_inicio: e.target.value })
                  }
<<<<<<< HEAD
                />
              </Field.Root>

              <Field.Root mb={3}>
                <Field.Label color="black">Fin del evento</Field.Label>
=======
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Inicio (Inscripción)
                </Field.Label>
>>>>>>> develop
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
<<<<<<< HEAD
                />
              </Field.Root>

              <Field.Root mb={3}>
                <Field.Label color="black">Fin inscripciones</Field.Label>
                <Input
                  bg="white"
                  type="date"
                  value={evento.fecha_fin_inscripcion}
=======
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Hora Inicio
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_inicio || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_inicio: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Cupo Máximo
                </Field.Label>
                <Input
                  type="number"
                  value={evento.cupo_maximo || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      cupo_maximo: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Nota Mín. Aprobación (0-100)
                </Field.Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={evento.nota_aprobacion || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      nota_aprobacion: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>
            </GridItem>

            {/* COLUMNA 2 */}
            <GridItem as={Stack} gap={5}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Modalidad
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field
                    value={evento.modalidad}
                    onChange={(e) =>
                      setEvento({ ...evento, modalidad: e.target.value })
                    }
                    bg={Colors.white}
                    color={Colors.black}
                    borderColor={Colors.borderColor}
                  >
                    <option value="PRESENCIAL">Presencial</option>
                    <option value="VIRTUAL">Virtual</option>
                    <option value="HIBRIDO">Híbrido</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Número de Horas
                </Field.Label>
                <Input
                  type="number"
                  value={evento.numero_horas || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      numero_horas: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Fin (Evento)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_fin)}
                  onChange={(e) =>
                    setEvento({ ...evento, fecha_fin: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Fecha de Fin (Inscripción)
                </Field.Label>
                <Input
                  type="date"
                  value={formatDateForInput(evento.fecha_fin_inscripcion)}
>>>>>>> develop
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      fecha_fin_inscripcion: e.target.value,
                    })
                  }
<<<<<<< HEAD
=======
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Hora Fin
                </Field.Label>
                <Input
                  type="time"
                  value={evento.hora_fin || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, hora_fin: e.target.value })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Costo (USD)
                </Field.Label>
                <Input
                  type="number"
                  step="0.01"
                  value={evento.costo || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      costo: e.target.value ? parseFloat(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  disabled={evento.es_gratuito}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Asistencia Mín. Aprobación (%)
                </Field.Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={evento.asistencia_minima_pct || ''}
                  onChange={(e) =>
                    setEvento({
                      ...evento,
                      asistencia_minima_pct: e.target.value ? parseInt(e.target.value) : 0,
                    })
                  }
                  size="lg"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
>>>>>>> develop
                />
              </Field.Root>
            </GridItem>

<<<<<<< HEAD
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
=======
            {/* DESCRIPCIÓN */}
            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Field.Root>
                <Field.Label mb={2} fontWeight="600" color={Colors.black}>
                  Descripción
                </Field.Label>
                <Textarea
                  value={evento.descripcion || ''}
                  onChange={(e) =>
                    setEvento({ ...evento, descripcion: e.target.value })
                  }
                  size="lg"
                  minH="120px"
                  bg={Colors.white}
                  color={Colors.black}
                  borderColor={Colors.borderColor}
                  _focus={{
                    borderColor: Colors.wine,
                    boxShadow: `0 0 0 1px ${Colors.wine}`
                  }}
                />
              </Field.Root>
            </GridItem>

            {/* CHECKBOX GRATUITO */}
            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Checkbox.Root
                checked={evento.es_gratuito}
                onCheckedChange={(e) => {
                  const checked = e.valueOf();
                  setEvento({
                    ...evento,
                    es_gratuito: !!checked,
                    costo: checked ? 0 : evento.costo,
                  });
                }}
                size="lg"
>>>>>>> develop
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
<<<<<<< HEAD
                <Checkbox.Label color="black">Requiere nota</Checkbox.Label>
=======
                <Checkbox.Label color={Colors.black} fontWeight="600">
                  Evento Gratuito
                </Checkbox.Label>
>>>>>>> develop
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
                    asistencia_minima_pct: checked ? prev.asistencia_minima_pct : null,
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
                  }                />
              </Field.Root>
            </GridItem>
          </SimpleGrid>

<<<<<<< HEAD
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
=======
          {/* BOTONES */}
          <Flex justify="space-between" mt={10} gap={4} direction={{ base: "column", md: "row" }}>
            <Button
              bg={Colors.gray}
              color={Colors.white}
              _hover={{ bg: Colors.grayHover }}
              onClick={handleSave}
              loading={saving}
              size="lg"
              flex={1}
              fontWeight="600"
>>>>>>> develop
            >
              Guardar Cambios
            </Button>

            <Button
<<<<<<< HEAD
              bg="#0066FF"
              color="white"
              _hover={{ bg: "#0052d6" }}
              onClick={handleConfigurar}
              size="lg"
              flexGrow={1}
=======
              bg={Colors.wine}
              color={Colors.white}
              _hover={{ 
                bg: Colors.darkWine,
                transform: "translateY(-1px)",
                boxShadow: "lg"
              }}
              onClick={handleConfigurar}
              size="lg"
              flex={1}
              fontWeight="600"
>>>>>>> develop
            >
              Configurar Avanzado
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}
