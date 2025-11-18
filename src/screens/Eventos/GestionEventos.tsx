import { 
  Box, 
  Button, 
  Heading, 
  Flex, 
  Input, 
  Text, 
  Table, 
  Tag,
  MenuRoot,
  MenuTrigger,
  MenuContent,
  MenuItem
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaEllipsisV, FaCheck, FaBan, FaPlay, FaStop, FaLock } from "react-icons/fa";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";

// --- Colores ---
const UniversityColors = {
  wine: "#800000",
  darkWine: "#600000",
  lightWine: "#F5E6E8",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
};

// --- Interfaces ---
interface TipoEvento {
  id_tipo_evento: number;
  nombre_tipo: string;
}

interface Evento {
  id_evento: string;
  nombre_evento: string;
  tipo_evento: TipoEvento;
  estado: string;
  encargado: {
    nombres: string;
    apellidos: string;
  };
}

export default function GestionEventos() {
  const navigate = useNavigate();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // --- Cargar Eventos ---
  const fetchEventos = async () => {
    setLoading(true);
    try {
      const { data } = await ClientAxios.get("/eventos");
      setEventos(data);
    } catch (error) {
      console.error("Error al obtener eventos:", error);
      toaster.create({ title: "Error", description: "No se pudieron cargar los eventos", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
  }, []);

  // --- Cambiar Estado ---
  const handleChangeEstado = async (id: string, nuevoEstado: string) => {
    try {
      // Llamamos al endpoint PATCH genérico para actualizar el campo 'estado'
      await ClientAxios.patch(`/eventos/${id}`, { estado: nuevoEstado });
      
      toaster.create({ 
        title: "Estado actualizado", 
        description: `El evento ahora está: ${nuevoEstado}`, 
        type: "success" 
      });
      
      // Recargamos para ver el cambio reflejado
      fetchEventos();
    } catch (error: any) {
      console.error("Error al cambiar estado:", error);
      toaster.create({ 
        title: "Error", 
        description: error.response?.data?.message || "No se pudo cambiar el estado", 
        type: "error" 
      });
    }
  };

  // --- Filtrado ---
  const eventosFiltrados = eventos.filter((e) =>
    e.nombre_evento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.tipo_evento?.nombre_tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.estado.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Colores de Estado ---
  const getEstadoColor = (estado: string) => {
    switch(estado) {
      case 'Abierto': return 'green';           // Inscripciones abiertas
      case 'En_Curso': return 'blue';           // Evento sucediendo
      case 'Finalizado': return 'gray';         // Evento terminó
      case 'INSCRIPCION_CERRADA': return 'orange'; // Cerrado pero no iniciado
      case 'Cancelado': return 'red';           // Cancelado
      default: return 'yellow';                 // Borrador
    }
  };

  return (
    <Box bg={UniversityColors.lightGray} minH="100vh">
      <NavBar />

      <Box py={6} px={{ base: 4, md: 8 }}>
        <Box maxW="1400px" mx="auto">
          
          {/* Header */}
          <Flex 
            justify="space-between" 
            align={{ base: "stretch", md: "center" }}
            mb={6}
            gap={4}
            direction={{ base: "column", md: "row" }}
          >
            <Box>
              <Heading size="2xl" color={UniversityColors.black} fontWeight="700" mb={2}>
                Gestión de Eventos
              </Heading>
              <Text color={UniversityColors.textSecondary} fontSize="md">
                {eventosFiltrados.length} eventos registrados
              </Text>
            </Box>

            <Button
              bg={UniversityColors.wine}
              color={UniversityColors.white}
              onClick={() => navigate("/CrearEvento")}
              size="lg"
              fontWeight="600"
              px={8}
              _hover={{ bg: UniversityColors.darkWine, transform: "translateY(-1px)", boxShadow: "lg" }}
            >
              Crear Evento
            </Button>
          </Flex>

          {/* Búsqueda */}
          <Box mb={6}>
            <Input
              placeholder="Buscar por nombre, tipo o estado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg={UniversityColors.white}
              borderColor={UniversityColors.borderColor}
              size="lg"
              _focus={{ borderColor: UniversityColors.wine, boxShadow: `0 0 0 1px ${UniversityColors.wine}` }}
              color={UniversityColors.black}
            />
          </Box>

          {/* Tabla de Eventos */}
          <Box
            bg={UniversityColors.white}
            borderRadius="xl"
            overflow="hidden"
            boxShadow="sm"
            border="1px solid"
            borderColor={UniversityColors.borderColor}
          >
            {loading ? (
              <Flex justify="center" align="center" py={16}>
                <Text fontSize="lg" color={UniversityColors.textSecondary}>Cargando eventos...</Text>
              </Flex>
            ) : (
              <Box overflowX="auto">
                <Table.Root size="md">
                  <Table.Header>
                    <Table.Row bg={UniversityColors.lightGray}>
                      {["Nombre", "Encargado", "Tipo", "Estado", "Acciones"].map((col) => (
                        <Table.ColumnHeader key={col} color={UniversityColors.black} fontWeight="700">
                          {col}
                        </Table.ColumnHeader>
                      ))}
                    </Table.Row>
                  </Table.Header>

                  <Table.Body bg={UniversityColors.white}>
                    {eventosFiltrados.length === 0 ? (
                      <Table.Row>
                        <Table.Cell colSpan={5} py={12} textAlign="center">
                           <Text color={UniversityColors.textSecondary}>No se encontraron eventos.</Text>
                        </Table.Cell>
                      </Table.Row>
                    ) : (
                      eventosFiltrados.map((evento) => (
                        <Table.Row key={evento.id_evento} _hover={{ bg: "gray.50" }}>
                          
                          <Table.Cell py={4} px={6}>
                            <Text fontWeight="600" color={UniversityColors.black}>
                              {evento.nombre_evento}
                            </Text>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Text fontSize="sm" color="gray.600">
                                {evento.encargado ? `${evento.encargado.nombres} ${evento.encargado.apellidos}` : 'Sin asignar'}
                            </Text>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Tag.Root size="md" variant="subtle">
                              <Tag.Label>{evento.tipo_evento?.nombre_tipo || 'N/A'}</Tag.Label>
                            </Tag.Root>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Tag.Root size="md" colorPalette={getEstadoColor(evento.estado)} borderRadius="full">
                              <Tag.Label fontWeight="bold">{evento.estado.replace('_', ' ')}</Tag.Label>
                            </Tag.Root>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Flex gap={2} align="center">
                                {/* Botón Ver Detalle */}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  borderColor={UniversityColors.wine}
                                  color={UniversityColors.wine}
                                  _hover={{ bg: UniversityColors.lightWine }}
                                  onClick={() => navigate(`/Evento/${evento.id_evento}`)}
                                >
                                  Detalle
                                </Button>

                                {/* Menú Desplegable de Cambio de Estado */}
                                <MenuRoot>
                                  <MenuTrigger asChild>
                                    <Button size="sm" variant="ghost" color="gray.500">
                                       <Box as={FaEllipsisV} />
                                    </Button>
                                  </MenuTrigger>
                                  <MenuContent>
                                    {/* Opciones disponibles según el estado actual */}
                                    
                                    {/* Borrador -> Abierto */}
                                    {evento.estado === 'Borrador' && (
                                        <MenuItem value="publicar" onClick={() => handleChangeEstado(evento.id_evento, 'Abierto')} gap={2}>
                                            <Box as={FaCheck} color="green.500" /> Publicar (Abrir)
                                        </MenuItem>
                                    )}

                                    {/* Abierto -> Cerrar Inscripción o Iniciar */}
                                    {evento.estado === 'Abierto' && (
                                        <>
                                            <MenuItem value="cerrar" onClick={() => handleChangeEstado(evento.id_evento, 'INSCRIPCION_CERRADA')} gap={2}>
                                                <Box as={FaLock} color="orange.500" /> Cerrar Inscripciones
                                            </MenuItem>
                                            <MenuItem value="iniciar" onClick={() => handleChangeEstado(evento.id_evento, 'En_Curso')} gap={2}>
                                                <Box as={FaPlay} color="blue.500" /> Iniciar Evento
                                            </MenuItem>
                                        </>
                                    )}

                                    {/* En Curso / Cerrado -> Finalizar */}
                                    {(evento.estado === 'En_Curso' || evento.estado === 'INSCRIPCION_CERRADA') && (
                                        <MenuItem value="finalizar" onClick={() => handleChangeEstado(evento.id_evento, 'Finalizado')} gap={2}>
                                            <Box as={FaCheck} color="gray.500" /> Finalizar Evento
                                        </MenuItem>
                                    )}

                                    {/* Opción para Cancelar (siempre visible excepto si ya está cancelado/finalizado) */}
                                    {evento.estado !== 'Cancelado' && evento.estado !== 'Finalizado' && (
                                        <MenuItem 
                                            value="cancelar" 
                                            color="red.500" 
                                            onClick={() => {
                                                if(window.confirm("¿Estás seguro de cancelar este evento?")) {
                                                    handleChangeEstado(evento.id_evento, 'Cancelado');
                                                }
                                            }} 
                                            gap={2}
                                        >
                                            <Box as={FaBan} /> Cancelar Evento
                                        </MenuItem>
                                    )}
                                    
                                    {/* Opción para reabrir si se canceló por error (opcional) */}
                                    {evento.estado === 'Cancelado' && (
                                         <MenuItem value="borrador" onClick={() => handleChangeEstado(evento.id_evento, 'Borrador')} gap={2}>
                                            <Box as={FaStop} /> Volver a Borrador
                                        </MenuItem>
                                    )}

                                  </MenuContent>
                                </MenuRoot>
                            </Flex>
                          </Table.Cell>

                        </Table.Row>
                      ))
                    )}
                  </Table.Body>
                </Table.Root>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}