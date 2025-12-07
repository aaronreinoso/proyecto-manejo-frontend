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
import { useParams, useLocation } from "react-router-dom";
import {
  FaFilePdf,
  FaChalkboardTeacher,
  FaDownload,
  FaTrash,
} from "react-icons/fa";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";
import { generarCertificadoPDF } from "@/utils/pdfBuilder";
import { useConfig } from "@/context/ConfigContext";

// Componentes personalizados
import AsistenciaTab from "../Eventos/tabs/AsistenciaTab";
import NotasTab from "../Eventos/tabs/NotasTab";
import PdfUploader from "@/components/ui/pdfUploader";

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
  objetivos?: string;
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
  const { config } = useConfig();
  const { idEvento, idInscripcion } = useParams();
  const location = useLocation();

  const [evento, setEvento] = useState<EventoData | null>(null);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const roleName = localStorage.getItem("roleName");
  const isUrlDocente = location.pathname.includes("/Docente/");
  
  const isDocente = 
    isUrlDocente || 
    roleName === "Administrador" || 
    roleName === "Docente" || 
    roleName === "Profesor";

  const loadData = async () => {
    if (!idEvento) return;
    
    try {
      const [resEvento, resMateriales] = await Promise.all([
        ClientAxios.get(`/eventos/${idEvento}`),
        ClientAxios.get(`/material-evento?evento=${idEvento}`).catch(() => ({ data: [] })), 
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
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idEvento]);

  const handleDeleteMaterial = async (id: string) => {
    if (!window.confirm("¿Estás seguro de eliminar este archivo?")) return;

    try {
      await ClientAxios.delete(`/material-evento/${id}`);
      toaster.create({ description: "Archivo eliminado correctamente", type: "success" });
      loadData();
    } catch (error) {
      console.error(error);
      toaster.create({ description: "No se pudo eliminar el archivo", type: "error" });
    }
  };

  const handleGenerarCertificado = async () => {
    if (!idInscripcion) {
      toaster.create({
        description: "No se encontró información de tu inscripción. Accede desde 'Mis Eventos'.",
        type: "error",
      });
      return;
    }

    try {
      const { data } = await ClientAxios.get(`/certificado/validar/${idInscripcion}`);

      if (data.apto) {
        generarCertificadoPDF(data.datos);
        toaster.create({ description: "¡Certificado generado con éxito!", type: "success" });
      } else {
        toaster.create({
          title: "Requisitos no cumplidos",
          description: data.mensaje,
          type: "warning",
          duration: 6000,
        });
      }
    } catch (error: unknown) {
      console.error("Error certificado:", error);
      const err = error as { response?: { data?: { message?: string } } };
      const msg = err.response?.data?.message || "Error validando requisitos.";
      toaster.create({ description: msg, type: "error" });
    }
  };

  if (loading)
    return (
      <Box bg="white" minH="100vh">
        <NavBar />
        <Center h="80vh">
          <Spinner size="xl" color={primaryColor} />
        </Center>
      </Box>
    );

  if (!evento)
    return (
      <Box bg="white" minH="100vh">
        <NavBar />
        <Center h="80vh">
          <Heading>Evento no encontrado</Heading>
        </Center>
      </Box>
    );

  return (
    <Box bg="white" minH="100vh">
      <NavBar />

      {/* --- CABECERA DEL CURSO --- */}
      <Box bg="white" p={{ base: 4, md: 8 }} boxShadow="sm" borderBottom="1px solid #eee">
        <Flex maxW="1200px" mx="auto" gap={8} direction={{ base: "column", md: "row" }}>
          <Image
            src={evento.imagen_url || "/src/img/FISEI.jpg"}
            h={{ base: "200px", md: "220px" }}
            w={{ base: "100%", md: "350px" }}
            objectFit="cover"
            borderRadius="xl"
            shadow="md"
          />
          <VStack align="flex-start" flex={1} padding={3} justify="center">
            <HStack>
                <Badge colorPalette="teal" fontSize="sm" px={3} py={1} borderRadius="full" textTransform="uppercase">
                {evento.tipo_evento?.nombre_tipo || "Evento"}
                </Badge>
                {isDocente && <Badge colorPalette="purple" fontSize="sm">MODO DOCENTE</Badge>}
            </HStack>
            
            <Heading size="2xl" color={primaryColor} lineHeight="shorter">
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
              <Text>Duración: <b>{evento.numero_horas} Horas</b></Text>
              <Text>•</Text>
              <Text>Inicio: {new Date(evento.fecha_inicio).toLocaleDateString()}</Text>
            </HStack>
          </VStack>
        </Flex>
      </Box>

      {/* --- CUERPO PRINCIPAL --- */}
      <Box maxW="1200px" mx="auto" p={{ base: 4, md: 6 }}>
        <Tabs.Root defaultValue="contenidos" variant="enclosed" colorPalette="teal">
          
          {/* BARRA DE PESTAÑAS */}
          <Tabs.List mb={6} bg="white" p={1} borderRadius="lg" boxShadow="sm">
            <Tabs.Trigger value="contenidos" flex={1} _selected={{ color: primaryColor, borderColor: primaryColor, fontWeight: "bold" }}>
              <Icon as={FaChalkboardTeacher} mr={2} /> Contenidos y Recursos
            </Tabs.Trigger>

            {isDocente && (
              <>
                <Tabs.Trigger value="asistencia" flex={1}>Gestionar Asistencia</Tabs.Trigger>
                <Tabs.Trigger value="notas" flex={1}>Gestionar Notas</Tabs.Trigger>
              </>
            )}

            {!isDocente && idInscripcion && (
              <Tabs.Trigger value="certificado" flex={1} _selected={{ color: primaryColor, fontWeight: "bold" }}>
                <Icon as={FaFilePdf} mr={2} /> Certificado
              </Tabs.Trigger>
            )}
          </Tabs.List>

          {/* --- PESTAÑA 1: CONTENIDOS Y RECURSOS --- */}
          <Tabs.Content value="contenidos">
            <SimpleGrid columns={{ base: 1, lg: 3 }} gap={6}>
              
              <Box gridColumn={{ lg: "span 2" }}>
                <Card.Root bg="white" shadow="sm" borderRadius="lg" overflow="hidden">
                  <Card.Header bg="gray.50" borderBottom="1px solid" borderColor="gray.100">
                    <Heading size="md" color="gray.700">Temario y Objetivos</Heading>
                  </Card.Header>
                  <Card.Body p={6}>
                    <Text whiteSpace="pre-line" color="gray.600" lineHeight="tall">
                      {evento.contenidos || "El docente no ha registrado el contenido detallado del curso."}
                    </Text>
                    
                    {evento.objetivos && (
                        <>
                            <Heading size="sm" mt={6} mb={2} color="gray.700">Objetivos de Aprendizaje</Heading>
                            <Text whiteSpace="pre-line" color="gray.600" lineHeight="tall">
                                {evento.objetivos}
                            </Text>
                        </>
                    )}
                  </Card.Body>
                </Card.Root>
              </Box>

              <Box>
                <Card.Root bg="white" shadow="sm" borderRadius="lg" h="100%">
                  <Card.Header bg="gray.50" borderBottom="1px solid" borderColor="gray.100">
                    <Heading size="md" color="gray.700">Material de Clase</Heading>
                  </Card.Header>

                  <Card.Body p={4}>
                    <VStack align="stretch" gap={4}>
                      
                      {isDocente && (
                        <Box p={4} border="1px dashed" borderColor="gray.300" borderRadius="md" bg="gray.50">
                            <Text fontSize="sm" mb={2} fontWeight="bold" color="gray.600">Subir nuevo material:</Text>
                            <PdfUploader clienteSeguroId={idEvento!} /> 
                            <Button size="xs" variant="ghost" onClick={loadData} mt={2} w="full">Refrescar Lista</Button>
                        </Box>
                      )}

                      <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase" mt={2}>
                        Archivos Disponibles ({materiales.length})
                      </Text>

                      {materiales.length > 0 ? (
                        materiales.map((mat) => (
                          <Flex
                            key={mat.id_material}
                            p={3}
                            border="1px solid"
                            borderColor="gray.200"
                            borderRadius="md"
                            bg="white"
                            _hover={{ borderColor: primaryColor, shadow: "sm" }}
                            transition="all 0.2s"
                            justify="space-between"
                            align="center"
                          >
                            <VStack align="start" gap={0} maxW="70%">
                              <Text fontWeight="semibold" fontSize="sm" truncate title={mat.titulo}>
                                {mat.titulo}
                              </Text>
                              <Text fontSize="xs" color="gray.400">
                                {new Date(mat.fecha_subida).toLocaleDateString()}
                              </Text>
                            </VStack>

                            <HStack gap={1}>
                              <a href={mat.archivo_url} target="_blank" rel="noreferrer" download>
                                <IconButton aria-label="Descargar" variant="ghost" colorPalette="blue" size="sm">
                                  <FaDownload />
                                </IconButton>
                              </a>

                              {isDocente && (
                                <IconButton
                                  aria-label="Eliminar"
                                  variant="ghost"
                                  colorPalette="red"
                                  size="sm"
                                  onClick={() => handleDeleteMaterial(mat.id_material)}
                                >
                                  <FaTrash />
                                </IconButton>
                              )}
                            </HStack>
                          </Flex>
                        ))
                      ) : (
                        <Center p={4} border="1px dashed" borderColor="gray.300" borderRadius="md" bg="gray.50">
                          <Text fontSize="sm" color="gray.500">No hay materiales disponibles.</Text>
                        </Center>
                      )}
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Box>
            </SimpleGrid>
          </Tabs.Content>

          {isDocente && (
            <>
              <Tabs.Content value="asistencia">
                <Card.Root bg="white" shadow="sm" borderRadius="lg">
                  <Card.Body p={6}><AsistenciaTab id={idEvento!} /></Card.Body>
                </Card.Root>
              </Tabs.Content>
              <Tabs.Content value="notas">
                <Card.Root bg="white" shadow="sm" borderRadius="lg">
                  <Card.Body p={6}><NotasTab id={idEvento!} /></Card.Body>
                </Card.Root>
              </Tabs.Content>
            </>
          )}

          {!isDocente && idInscripcion && (
            <Tabs.Content value="certificado">
              <Center py={16} flexDirection="column" bg="white" borderRadius="xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <Icon as={FaFilePdf} boxSize="50px" color={primaryColor} mb={4} opacity={0.8} />
                <Heading size="lg" mb={2} color="gray.700">Certificado de Aprobación</Heading>
                
                <Text mb={8} textAlign="center" color="gray.500" maxW="600px" px={4}>
                  Este documento certifica que has completado satisfactoriamente el curso.<br />
                  <strong>Requisitos:</strong> Nota mínima de <Badge colorPalette="green">{evento.nota_aprobacion || 70}/100</Badge> 
                  {" "}y asistencia del <Badge colorPalette="blue">{evento.asistencia_minima_pct || 75}%</Badge>.
                </Text>

                <Button
                  size="xl"
                  bg={primaryColor}
                  color="white"
                  px={8} h="56px"
                  fontSize="lg" fontWeight="bold" rounded="full"
                  _hover={{ bg: accentColor, transform: "translateY(-2px)", shadow: "lg" }}
                  transition="all 0.2s"
                  onClick={handleGenerarCertificado}
                >
                  <Icon as={FaDownload} mr={3} /> Validar y Descargar PDF
                </Button>
              </Center>
            </Tabs.Content>
          )}
        </Tabs.Root>
      </Box>
    </Box>
  );
}