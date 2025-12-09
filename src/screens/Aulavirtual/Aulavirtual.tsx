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
  Alert,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import {
  FaFilePdf,
  FaChalkboardTeacher,
  FaDownload,
  FaTrash,
  FaLock,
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
  fecha_fin: string;
  numero_horas: number;
  modalidad: string;
  estado: string; 
  nota_aprobacion?: number;
  asistencia_minima_pct?: number;
  tipo_evento?: {
    nombre_tipo: string;
  };
}

interface PersonalData {
    id_evento_personal: string;
    usuario: {
        id_usuario: string;
    }
}

export default function AulaVirtual() {
  const { config } = useConfig();
  const { idEvento, idInscripcion } = useParams();
  const location = useLocation();

  const [evento, setEvento] = useState<EventoData | null>(null);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 🟢 CORRECCIÓN: Estado para saber si es staff en ESTE evento específico
  const [isStaff, setIsStaff] = useState(false);

  // Colores dinámicos
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  // Datos del usuario actual
  const roleName = localStorage.getItem("roleName");
  const currentUserId = localStorage.getItem("userId");
  
  const isUrlDocente = location.pathname.includes("/Docente/");
  
  // Roles globales que siempre ven vista docente
  const isGlobalDocente = 
    isUrlDocente || 
    roleName === "Administrador" || 
    roleName === "Docente" || 
    roleName === "Profesor" ||
    roleName === "Encargado"; // Agregamos encargado por seguridad

  // 🟢 Lógica Combinada: Es docente si tiene rol global O si es staff del evento
  const showDocenteView = isGlobalDocente || isStaff;

  const loadData = async () => {
    if (!idEvento) return;
    
    try {
      // 🟢 CORRECCIÓN: Consultamos también el personal del evento
      const [resEvento, resMateriales, resPersonal] = await Promise.all([
        ClientAxios.get(`/eventos/${idEvento}`),
        ClientAxios.get(`/material-evento?evento=${idEvento}`).catch(() => ({ data: [] })),
        ClientAxios.get(`/evento-personal?evento=${idEvento}`).catch(() => ({ data: [] })), 
      ]);
      
      setEvento(resEvento.data);
      setMateriales(resMateriales.data);

      // 🟢 Verificamos si el usuario actual está en la lista de personal
      if (resPersonal.data && currentUserId) {
          const soyPersonal = resPersonal.data.some((p: PersonalData) => p.usuario.id_usuario === currentUserId);
          setIsStaff(soyPersonal);
      }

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
        description: "No se encontró información de tu inscripción.",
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
          title: "No elegible",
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

  const cursoFinalizado = evento.estado === 'Finalizado';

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
                <Badge colorPalette={cursoFinalizado ? "green" : "blue"} variant="solid">
                  {evento.estado}
                </Badge>
                {/* 🟢 Mostramos Badge si se detectó permisos de docente */}
                {showDocenteView && <Badge colorPalette="purple" variant="outline">VISTA DOCENTE</Badge>}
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
              <Icon as={FaChalkboardTeacher} mr={2} /> Contenidos
            </Tabs.Trigger>

            {/* 🟢 USAMOS LA VARIABLE COMBINADA showDocenteView */}
            {showDocenteView && (
              <>
                <Tabs.Trigger value="asistencia" flex={1} _selected={{ color: primaryColor, fontWeight: "bold" }}>
                   Asistencia
                </Tabs.Trigger>
                <Tabs.Trigger value="notas" flex={1} _selected={{ color: primaryColor, fontWeight: "bold" }}>
                   Calificaciones
                </Tabs.Trigger>
              </>
            )}

            {!showDocenteView && idInscripcion && (
              <Tabs.Trigger value="certificado" flex={1} _selected={{ color: primaryColor, fontWeight: "bold" }}>
                <Icon as={FaFilePdf} mr={2} /> Certificado
              </Tabs.Trigger>
            )}
          </Tabs.List>

          {/* --- CONTENIDO --- */}
          <Tabs.Content value="contenidos">
            <SimpleGrid columns={{ base: 1, lg: 3 }} gap={6}>
              <Box gridColumn={{ lg: "span 2" }}>
                <Card.Root bg="white" shadow="sm" borderRadius="lg" overflow="hidden">
                  <Card.Header bg="gray.50" borderBottom="1px solid" borderColor="gray.100">
                    <Heading size="md" color="gray.700">Temario y Objetivos</Heading>
                  </Card.Header>
                  <Card.Body p={6}>
                    <Text whiteSpace="pre-line" color="gray.600" lineHeight="tall">
                      {evento.contenidos || "Información no disponible."}
                    </Text>
                    {evento.objetivos && (
                        <>
                            <Heading size="sm" mt={6} mb={2} color="gray.700">Objetivos</Heading>
                            <Text whiteSpace="pre-line" color="gray.600">{evento.objetivos}</Text>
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
                      {/* 🟢 Permitimos subir material si es docente o staff */}
                      {showDocenteView && (
                        <Box p={4} border="1px dashed" borderColor="gray.300" borderRadius="md" bg="gray.50">
                            <Text fontSize="sm" mb={2} fontWeight="bold">Subir material:</Text>
                            <PdfUploader clienteSeguroId={idEvento!} /> 
                            <Button size="xs" variant="ghost" onClick={loadData} mt={2} w="full">Actualizar</Button>
                        </Box>
                      )}
                      
                      {materiales.map((mat) => (
                          <Flex key={mat.id_material} p={2} border="1px solid" borderColor="gray.200" borderRadius="md" justify="space-between" align="center">
                             <Text fontSize="sm" truncate maxW="150px">{mat.titulo}</Text>
                             <HStack>
                                <a href={mat.archivo_url} target="_blank" download><Icon as={FaDownload} color="blue.500"/></a>
                                {showDocenteView && <Icon as={FaTrash} color="red.500" cursor="pointer" onClick={() => handleDeleteMaterial(mat.id_material)}/>}
                             </HStack>
                          </Flex>
                      ))}
                      {materiales.length === 0 && <Text fontSize="sm" color="gray.500">Sin materiales.</Text>}
                    </VStack>
                  </Card.Body>
                </Card.Root>
              </Box>
            </SimpleGrid>
          </Tabs.Content>

          {/* 🟢 Renderizado condicional con la nueva variable */}
          {showDocenteView && (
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

          {!showDocenteView && idInscripcion && (
            <Tabs.Content value="certificado">
              <Center py={16} flexDirection="column" bg="white" borderRadius="xl" shadow="sm" border="1px solid" borderColor="gray.100">
                <Icon as={FaFilePdf} boxSize="50px" color={cursoFinalizado ? primaryColor : "gray.400"} mb={4} />
                
                <Heading size="lg" mb={2} color="gray.700">Certificado de Aprobación</Heading>
                
                <Text mb={6} textAlign="center" color="gray.500" maxW="600px" px={4}>
                  {cursoFinalizado 
                    ? "El curso ha finalizado. Si cumpliste con la nota y asistencia requerida, puedes descargar tu certificado."
                    : "El curso aún se encuentra en progreso. El certificado estará disponible una vez que el docente finalice el evento."
                  }
                </Text>

                <HStack mb={8} gap={4}>
                   <Badge colorPalette="gray" variant="surface">Nota Mín: {evento.nota_aprobacion || 70}/100</Badge>
                   <Badge colorPalette="gray" variant="surface">Asistencia Mín: {evento.asistencia_minima_pct || 75}%</Badge>
                </HStack>

                {!cursoFinalizado ? (
                   <Alert.Root status="info" maxW="500px">
                      <Alert.Indicator><FaLock /></Alert.Indicator>
                      <Alert.Title>Certificado Bloqueado</Alert.Title>
                      <Alert.Description>
                         Debes esperar a que el curso cambie al estado "Finalizado".
                      </Alert.Description>
                   </Alert.Root>
                ) : (
                  <Button
                    size="xl"
                    bg={primaryColor}
                    color="white"
                    px={8} h="56px"
                    fontSize="lg" fontWeight="bold" rounded="full"
                    _hover={{ bg: accentColor, transform: "translateY(-2px)", shadow: "lg" }}
                    onClick={handleGenerarCertificado}
                  >
                    <Icon as={FaDownload} mr={3} /> Descargar Certificado
                  </Button>
                )}
              </Center>
            </Tabs.Content>
          )}

        </Tabs.Root>
      </Box>
    </Box>
  );
}