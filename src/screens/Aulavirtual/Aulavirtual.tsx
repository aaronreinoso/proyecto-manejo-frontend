import {
  Box,
  Heading,
  Tabs,
  Text,
  Flex,
  Button,
  Image,
  SimpleGrid,
  Card,
  Icon,
  VStack,
  Badge,
  Spinner,
  Center,
  HStack,
  IconButton,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  FaFilePdf,
  FaChalkboardTeacher,
  FaDownload,
  FaTrash,
} from "react-icons/fa";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";
import { generarCertificadoPDF } from "@/utils/pdfBuilder";

// Componentes personalizados
import AsistenciaTab from "../Eventos/tabs/AsistenciaTab";
import NotasTab from "../Eventos/tabs/NotasTab";
import MaterialUploader from "@/components/ui/MaterialUploader"; // <-- Componente de subida

// --- Interfaces ---
interface Material {
  id_material: string;
  titulo: string;
  archivo_url: string;
  fecha_subida: string;
}

interface EventoData {
  id_evento: string;
  nombre_evento: string;
  descripcion: string;
  contenidos?: string;
  imagen_url?: string;
  fecha_inicio: string;
  numero_horas: number;
  modalidad: string;
  nota_aprobacion?: number;
  asistencia_minima_pct?: number;
  tipo_evento?: {
    nombre_tipo: string;
  };
}

export default function AulaVirtual() {
  // Obtenemos parámetros. idInscripcion es opcional (solo estudiantes lo tienen)
  const { idEvento, idInscripcion } = useParams();

  const [evento, setEvento] = useState<EventoData | null>(null);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Roles y Permisos ---
  const roleName = localStorage.getItem("roleName");
  // Ajusta esta lógica según tus roles exactos en BD.
  // Si es Admin, Docente o Profesor, tiene permisos de edición.
  const isDocente =
    roleName === "Administrador" ||
    roleName === "Docente" ||
    roleName === "Profesor";

  // --- 1. Cargar Datos Iniciales ---
  const loadData = async () => {
    try {
      // Carga paralela para mejor rendimiento
      const [resEvento, resMateriales] = await Promise.all([
        ClientAxios.get(`/eventos/${idEvento}`),
        ClientAxios.get(`/material-evento?evento=${idEvento}`),
      ]);
      setEvento(resEvento.data);
      setMateriales(resMateriales.data);
    } catch (error) {
      console.error("Error cargando aula:", error);
      toaster.create({
        description: "Error al cargar los datos del curso.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (idEvento) loadData();
  }, [idEvento]);

  // --- 2. Lógica de Eliminación de Material (Solo Docente) ---
  const handleDeleteMaterial = async (id: string) => {
    // Confirmación simple
    if (!window.confirm("¿Estás seguro de eliminar este archivo?")) return;

    try {
      await ClientAxios.delete(`/material-evento/${id}`);
      toaster.create({
        description: "Archivo eliminado correctamente",
        type: "success",
      });
      loadData(); // Recargar lista
    } catch (error) {
      console.error(error);
      toaster.create({
        description: "No se pudo eliminar el archivo",
        type: "error",
      });
    }
  };

  // --- 3. Lógica para Generar Certificado (Solo Estudiante) ---
  const handleGenerarCertificado = async () => {
    if (!idInscripcion) {
      toaster.create({
        description:
          "No se encontró información de tu inscripción. Accede desde 'Mis Eventos'.",
        type: "error",
      });
      return;
    }

    try {
      // Validar requisitos en el backend
      const { data } = await ClientAxios.get(
        `/certificado/validar/${idInscripcion}`
      );

      if (data.apto) {
        // Generar PDF en el cliente
        generarCertificadoPDF(data.datos);
        toaster.create({
          description: "¡Certificado generado con éxito!",
          type: "success",
        });
      } else {
        // Mostrar razón del rechazo
        toaster.create({
          title: "Requisitos no cumplidos",
          description: data.mensaje,
          type: "warning",
          duration: 6000,
        });
      }
    } catch (error: any) {
      console.error("Error certificado:", error);
      const msg =
        error.response?.data?.message || "Error validando requisitos.";
      toaster.create({ description: msg, type: "error" });
    }
  };

  if (loading)
    return (
      <Box bg={Colors.pageBgColor} minH="100vh">
        <NavBar />
        <Center h="80vh">
          <Spinner size="xl" color={Colors.primaryColor} />
        </Center>
      </Box>
    );

  if (!evento)
    return (
      <Box bg={Colors.pageBgColor} minH="100vh">
        <NavBar />
        <Center h="80vh">
          <Heading>Evento no encontrado</Heading>
        </Center>
      </Box>
    );

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />

      {/* --- CABECERA DEL CURSO --- */}
      <Box
        bg="white"
        p={{ base: 4, md: 8 }}
        boxShadow="sm"
        borderBottom="1px solid #eee"
      >
        <Flex
          maxW="1200px"
          mx="auto"
          gap={8}
          direction={{ base: "column", md: "row" }}
        >
          <Image
            src={evento.imagen_url || "/src/img/FISEI.jpg"}
            h={{ base: "200px", md: "220px" }}
            w={{ base: "100%", md: "350px" }}
            objectFit="cover"
            borderRadius="xl"
            shadow="md"
          />
          <VStack align="flex-start" flex={1} padding={3} justify="center">
            <Badge
              colorPalette="teal"
              fontSize="sm"
              px={3}
              py={1}
              borderRadius="full"
              textTransform="uppercase"
            >
              {evento.tipo_evento?.nombre_tipo || "Evento"}
            </Badge>
            <Heading
              size="2xl"
              color={Colors.primaryColor}
              lineHeight="shorter"
            >
              {evento.nombre_evento}
            </Heading>
            <Text fontSize="lg" color="gray.600" maxW="800px">
              {evento.descripcion}
            </Text>

            <HStack gap={6} color="gray.500" fontSize="sm" mt={2} wrap="wrap">
              <Flex align="center" gap={2}>
                <Icon as={FaChalkboardTeacher} />
                <Text>{evento.modalidad}</Text>
              </Flex>
              <Text>•</Text>
              <Text>
                Duración: <b>{evento.numero_horas} Horas</b>
              </Text>
              <Text>•</Text>
              <Text>
                Inicio: {new Date(evento.fecha_inicio).toLocaleDateString()}
              </Text>
            </HStack>
          </VStack>
        </Flex>
      </Box>

      {/* --- CUERPO PRINCIPAL --- */}
      <Box maxW="1200px" mx="auto" p={{ base: 4, md: 6 }}>
        <Tabs.Root
          defaultValue="contenidos"
          variant="enclosed"
          colorPalette="teal"
        >
          {/* BARRA DE PESTAÑAS */}
          <Tabs.List mb={6} bg="white" p={1} borderRadius="lg" boxShadow="sm">
            <Tabs.Trigger
              value="contenidos"
              flex={1}
              _selected={{
                color: Colors.primaryColor,
                borderColor: Colors.primaryColor,
                fontWeight: "bold",
              }}
            >
              <Icon as={FaChalkboardTeacher} mr={2} /> Contenidos y Recursos
            </Tabs.Trigger>

            {/* Pestañas SOLO para Docente */}
            {isDocente && (
              <>
                <Tabs.Trigger value="asistencia" flex={1}>
                  Gestionar Asistencia
                </Tabs.Trigger>
                <Tabs.Trigger value="notas" flex={1}>
                  Gestionar Notas
                </Tabs.Trigger>
              </>
            )}

            {/* Pestaña SOLO para Estudiante */}
            {!isDocente && (
              <Tabs.Trigger
                value="certificado"
                flex={1}
                _selected={{ color: Colors.primaryColor, fontWeight: "bold" }}
              >
                <Icon as={FaFilePdf} mr={2} /> Certificado
              </Tabs.Trigger>
            )}
          </Tabs.List>

          {/* --- PESTAÑA 1: CONTENIDOS Y RECURSOS (Común) --- */}
          <Tabs.Content value="contenidos">
            <SimpleGrid columns={{ base: 1, lg: 3 }} gap={6}>
              {/* Columna Izquierda: Temario */}
              <Box gridColumn={{ lg: "span 2" }}>
                <Card.Root
                  bg="white"
                  shadow="sm"
                  borderRadius="lg"
                  overflow="hidden"
                >
                  <Card.Header
                    bg="gray.50"
                    borderBottom="1px solid"
                    borderColor="gray.100"
                  >
                    <Heading size="md" color="gray.700">
                      Temario y Objetivos
                    </Heading>
                  </Card.Header>
                  <Card.Body p={6}>
                    <Text
                      whiteSpace="pre-line"
                      color="gray.600"
                      lineHeight="tall"
                    >
                      {evento.contenidos ||
                        "El docente no ha registrado el contenido detallado del curso."}
                    </Text>
                  </Card.Body>
                </Card.Root>
              </Box>

              {/* Columna Derecha: Recursos Descargables */}
              <Box>
                <Card.Root bg="white" shadow="sm" borderRadius="lg" h="100%">
                  <Card.Header
                    bg="gray.50"
                    borderBottom="1px solid"
                    borderColor="gray.100"
                  >
                    <Heading size="md" color="gray.700">
                      Material de Clase
                    </Heading>
                  </Card.Header>

                  <Card.Body p={4}>
                    <VStack align="stretch" gap={4}>
                      {/* Componente de Subida (Solo Docente) */}
                      {isDocente && (
                        <MaterialUploader
                          idEvento={idEvento!}
                          onUploadSuccess={loadData} // Callback para actualizar lista al subir
                        />
                      )}

                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color="gray.400"
                        textTransform="uppercase"
                        mt={2}
                      >
                        Archivos Disponibles ({materiales.length})
                      </Text>

                      {/* Lista de Archivos */}
                      {materiales.length > 0 ? (
                        materiales.map((mat) => (
                          <Flex
                            key={mat.id_material}
                            p={3}
                            border="1px solid"
                            borderColor="gray.200"
                            borderRadius="md"
                            bg="white"
                            _hover={{
                              borderColor: Colors.primaryColor,
                              shadow: "sm",
                            }}
                            transition="all 0.2s"
                            justify="space-between"
                            align="center"
                          >
                            <VStack align="start" gap={0} maxW="75%">
                              <Text
                                fontWeight="semibold"
                                fontSize="sm"
                                // noOfLines={1}
                                title={mat.titulo}
                              >
                                {mat.titulo}
                              </Text>
                              <Text fontSize="xs" color="gray.400">
                                {new Date(
                                  mat.fecha_subida
                                ).toLocaleDateString()}
                              </Text>
                            </VStack>

                            <HStack gap={1}>
                              {/* Botón Descargar (Enlace directo a Cloudinary) */}
                              <a
                                href={mat.archivo_url}
                                target="_blank"
                                rel="noreferrer"
                                download
                              >
                                <IconButton
                                  aria-label="Descargar"
                                  variant="ghost"
                                  colorPalette="blue"
                                  size="sm"
                                >
                                  <FaDownload />
                                </IconButton>
                              </a>

                              {/* Botón Eliminar (Solo Docente) */}
                              {isDocente && (
                                <IconButton
                                  aria-label="Eliminar"
                                  variant="ghost"
                                  colorPalette="red"
                                  size="sm"
                                  onClick={() =>
                                    handleDeleteMaterial(mat.id_material)
                                  }
                                >
                                  <FaTrash />
                                </IconButton>
                              )}
                            </HStack>
                          </Flex>
                        ))
                      ) : (
                        <Center
                          p={4}
                          border="1px dashed"
                          borderColor="gray.300"
                          borderRadius="md"
                          bg="gray.50"
                        >
                          <Text fontSize="sm" color="gray.500">
                            No hay materiales disponibles.
                          </Text>
                        </Center>
                      )}
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Box>
            </SimpleGrid>
          </Tabs.Content>

          {/* --- PESTAÑAS DE GESTIÓN (DOCENTE) --- */}
          {isDocente && (
            <>
              <Tabs.Content value="asistencia">
                <Card.Root bg="white" shadow="sm" borderRadius="lg">
                  <Card.Body p={6}>
                    <AsistenciaTab id={idEvento!} />
                  </Card.Body>
                </Card.Root>
              </Tabs.Content>
              <Tabs.Content value="notas">
                <Card.Root bg="white" shadow="sm" borderRadius="lg">
                  <Card.Body p={6}>
                    <NotasTab id={idEvento!} />
                  </Card.Body>
                </Card.Root>
              </Tabs.Content>
            </>
          )}

          {/* --- PESTAÑA CERTIFICADO (ESTUDIANTE) --- */}
          {!isDocente && (
            <Tabs.Content value="certificado">
              <Center
                py={16}
                flexDirection="column"
                bg="white"
                borderRadius="xl"
                shadow="sm"
                border="1px solid"
                borderColor="gray.100"
              >
                <Icon
                  as={FaFilePdf}
                  boxSize="50px"
                  color={Colors.primaryColor}
                  mb={4}
                  opacity={0.8}
                />

                <Heading size="lg" mb={2} color="gray.700">
                  Certificado de Aprobación
                </Heading>

                <Text
                  mb={8}
                  textAlign="center"
                  color="gray.500"
                  maxW="600px"
                  px={4}
                >
                  Este documento certifica que has completado satisfactoriamente
                  el curso.
                  <br />
                  <strong>Requisitos:</strong> Nota mínima de{" "}
                  <Badge colorPalette="green">
                    {evento.nota_aprobacion || 70}/100
                  </Badge>{" "}
                  y asistencia del{" "}
                  <Badge colorPalette="blue">
                    {evento.asistencia_minima_pct || 75}%
                  </Badge>
                  .
                </Text>

                <Button
                  size="xl"
                  bg={Colors.primaryColor}
                  color="white"
                  px={8}
                  h="56px"
                  fontSize="lg"
                  fontWeight="bold"
                  rounded="full"
                  _hover={{
                    bg: Colors.hoverColor,
                    transform: "translateY(-2px)",
                    shadow: "lg",
                  }}
                  transition="all 0.2s"
                  onClick={handleGenerarCertificado}
                >
                  <Icon as={FaDownload} mr={3} />
                  Validar y Descargar PDF
                </Button>
              </Center>
            </Tabs.Content>
          )}
        </Tabs.Root>
      </Box>
    </Box>
  );
}
