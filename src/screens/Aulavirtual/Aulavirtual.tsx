import {
  Box, Heading, Tabs, Text, Flex, Button, Image, SimpleGrid, 
  Card, Icon, VStack, Badge, Spinner, Center
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FaFilePdf, FaChalkboardTeacher, FaDownload } from "react-icons/fa";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";
import { generarCertificadoPDF } from "../../utils/pdfBuilder";

// Reutilizamos tus componentes de gestión
import AsistenciaTab from "../Eventos/tabs/AsistenciaTab";
import NotasTab from "../Eventos/tabs/NotasTab";

export default function AulaVirtual() {
  const { idEvento, idInscripcion } = useParams(); // Asumimos que la ruta pasa ambos o buscamos la inscripcion
  const [evento, setEvento] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Roles
  const roleName = localStorage.getItem("roleName");
  const isDocente = roleName === "Administrador" || roleName === "Docente"; // Ajustar según tu lógica de roles

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await ClientAxios.get(`/eventos/${idEvento}`);
        setEvento(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [idEvento]);

  // --- Lógica para Generar Certificado (Estudiante) ---
  const handleGenerarCertificado = async () => {
    if (!idInscripcion) return;
    try {
      const { data } = await ClientAxios.get(`/certificado/validar/${idInscripcion}`);
      
      if (data.apto) {
        generarCertificadoPDF(data.datos);
        toaster.create({ description: "Certificado descargado.", type: "success" });
      } else {
        toaster.create({ description: `No elegible: ${data.mensaje}`, type: "error" });
      }
    } catch (error) {
      toaster.create({ description: "Error validando requisitos.", type: "error" });
    }
  };

  if (loading) return <Spinner />;

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />
      
      {/* CABECERA DEL CURSO */}
      <Box bg="white" p={8} boxShadow="sm">
        <Flex maxW="1200px" mx="auto" gap={8} direction={{ base: "column", md: "row" }}>
          <Image 
            src="/src/img/FISEI.jpg" // O evento.imagen si existiera
            h="200px" w="300px" objectFit="cover" borderRadius="xl" 
          />
          <VStack align="flex-start" flex={1} padding={4}>
            <Badge colorScheme="teal" fontSize="md">{evento.tipo_evento?.nombre_tipo}</Badge>
            <Heading size="2xl" color={Colors.primaryColor}>{evento.nombre_evento}</Heading>
            <Text fontSize="lg" color="gray.600">{evento.descripcion}</Text>
            <Text><b>Horas:</b> {evento.numero_horas}h | <b>Modalidad:</b> {evento.modalidad}</Text>
          </VStack>
        </Flex>
      </Box>

      {/* CONTENIDO PRINCIPAL */}
      <Box maxW="1200px" mx="auto" p={6}>
        <Tabs.Root defaultValue="contenidos" variant="enclosed">
          <Tabs.List mb={4}>
            <Tabs.Trigger value="contenidos"><Icon as={FaChalkboardTeacher} mr={2}/> Contenidos</Tabs.Trigger>
            
            {/* Pestañas SOLO para Docente */}
            {isDocente && <Tabs.Trigger value="asistencia">Gestionar Asistencia</Tabs.Trigger>}
            {isDocente && <Tabs.Trigger value="notas">Gestionar Notas</Tabs.Trigger>}
            
            {/* Pestaña SOLO para Estudiante */}
            {!isDocente && <Tabs.Trigger value="certificado"><Icon as={FaFilePdf} mr={2}/> Certificado</Tabs.Trigger>}
          </Tabs.List>

          
            {/* --- PESTAÑA CONTENIDOS (Visible para todos) --- */}
            <Tabs.Content value="contenidos">
              <SimpleGrid columns={{ base: 1, md: 2 }} padding={6}>
                <Card.Root p={6} bg="white">
                  <Heading size="md" mb={4}>Temario y Objetivos</Heading>
                  <Text whiteSpace="pre-line">{evento.contenidos || "No hay contenidos registrados."}</Text>
                </Card.Root>

                <Card.Root p={6} bg="white">
                  <Flex justify="space-between" align="center" mb={4}>
                    <Heading size="md">Material de Clase</Heading>
                    {isDocente && (
                      <Button size="sm" colorScheme="blue">Subir Archivo</Button>
                      // Aquí iría la lógica para subir archivos a la entidad MaterialEvento
                    )}
                  </Flex>
                  <VStack align="stretch">
                    {/* Aquí mapearías la lista de materiales */}
                    <Box p={3} border="1px solid #eee" borderRadius="md">
                        <Flex justify="space-between">
                          <Text>Silabo del Curso.pdf</Text>
                          <Icon as={FaDownload} cursor="pointer" color="blue.500"/>
                        </Flex>
                    </Box>
                  </VStack>
                </Card.Root>
              </SimpleGrid>
            </Tabs.Content>

            {/* --- PESTAÑAS DOCENTE --- */}
            {isDocente && (
              <>
                <Tabs.Content value="asistencia">
                  <AsistenciaTab id={idEvento!} />
                </Tabs.Content>
                <Tabs.Content value="notas">
                  <NotasTab id={idEvento!} />
                </Tabs.Content>
              </>
            )}

            {/* --- PESTAÑA ESTUDIANTE --- */}
            {!isDocente && (
              <Tabs.Content value="certificado">
                <Center h="300px" flexDirection="column" bg="white" borderRadius="xl" p={10}>
                  <Icon as={FaFilePdf} w={16} h={16} color={Colors.primaryColor} mb={4} />
                  <Heading size="md" mb={2}>Certificado de Finalización</Heading>
                  <Text mb={6} textAlign="center" color="gray.500">
                    Para descargar tu certificado debes cumplir con la nota mínima ({evento.nota_aprobacion}/100) 
                    y la asistencia requerida ({evento.asistencia_minima_pct}%).
                  </Text>
                  <Button 
                    size="lg" 
                    bg={Colors.primaryColor} 
                    color="white" 
                    _hover={{ bg: Colors.hoverColor }}
                    onClick={handleGenerarCertificado}
                  >
                    Generar y Descargar PDF
                  </Button>
                </Center>
              </Tabs.Content>
            )}
          
        </Tabs.Root>
      </Box>
    </Box>
  );
}