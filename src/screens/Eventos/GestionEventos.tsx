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
import { FaEllipsisV, FaCheck, FaBan, FaPlay, FaLock, FaMoneyBillWave, FaStar } from "react-icons/fa"; // 🔹 Agregado FaStar
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";
import { useThemeColors } from "@/hooks/useThemeColors";
import { AxiosError } from "axios";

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
  destacado: boolean; // 🔹 Agregado campo destacado
  encargado: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
  };
}

export default function GestionEventos() {
  const navigate = useNavigate();
  const colors = useThemeColors();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // 🔹 Obtener datos del usuario logueado
  const roleName = localStorage.getItem("roleName");
  const userId = localStorage.getItem("userId");

  // --- Cargar Eventos ---
  const fetchEventos = async () => {
    setLoading(true);
    try {
      const { data } = await ClientAxios.get<Evento[]>("/eventos");

      // 🔹 LÓGICA DE FILTRADO
      if (roleName === "Responsable") {
        // Filtrar solo los eventos donde el encargado coincide con el usuario logueado
        const misEventos = data.filter(evento =>
          evento.encargado && evento.encargado.id_usuario === userId
        );
        setEventos(misEventos);
      } else {
        // Administrador ve todo
        setEventos(data);
      }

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
      await ClientAxios.patch(`/eventos/${id}`, { estado: nuevoEstado });

      toaster.create({
        title: "Estado actualizado",
        description: `El evento ahora está: ${nuevoEstado}`,
        type: "success"
      });

      fetchEventos();
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      const errorMessage = error instanceof AxiosError
        ? error.response?.data?.message || "No se pudo cambiar el estado"
        : "No se pudo cambiar el estado";
      toaster.create({
        title: "Error",
        description: errorMessage,
        type: "error"
      });
    }
  };

  // 🔹 FUNCIÓN: Alternar Destacado (Lógica idéntica a Cursos.tsx)
  const toggleDestacado = async (evento: Evento) => {
    try {
      const nuevoEstado = !evento.destacado;
            setEventos(prev => prev.map(e => 
        e.id_evento === evento.id_evento ? { ...e, destacado: nuevoEstado } : e
      ));

      // Petición al Backend
      await ClientAxios.patch(`/eventos/${evento.id_evento}`, {
        destacado: nuevoEstado
      });

      toaster.create({ 
        title: nuevoEstado ? "Evento destacado" : "Evento quitado de destacados", 
        type: "success" 
      });

    } catch (error) {
      console.error("Error actualizando destacado:", error);
      toaster.create({ title: "Error al actualizar", type: "error" });
      fetchEventos(); // Revertir cambios si falla
    }
  };

  // --- Filtrado (Búsqueda por texto) ---
  const eventosFiltrados = eventos.filter((e) =>
    e.nombre_evento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.tipo_evento?.nombre_tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.estado.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Colores de Estado ---
  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'Abierto': return 'green';
      case 'En_Curso': return 'blue';
      case 'Finalizado': return 'gray';
      case 'INSCRIPCION_CERRADA': return 'orange';
      case 'Cancelado': return 'red';
      default: return 'yellow';
    }
  };

  return (
    <Box bg={colors.background} minH="100vh">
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
              <Heading size="2xl" color={colors.primary} fontWeight="700" mb={2}>
                Gestión de Eventos
              </Heading>
              <Text color="gray.600" fontSize="md">
                {roleName === 'Responsable' ? 'Mis Eventos Asignados' : 'Todos los Eventos'}
                {' '}({eventosFiltrados.length})
              </Text>
            </Box>

            {/* 🔹 Solo mostrar el botón si NO es Responsable */}
            {roleName !== 'Responsable' && (
              <Button
                bg={colors.primary}
                color="white"
                onClick={() => navigate("/CrearEvento")}
                size="lg"
                fontWeight="600"
                px={8}
                _hover={{ bg: colors.primaryDark, transform: "translateY(-1px)", boxShadow: "lg" }}
              >
                Crear Evento
              </Button>
            )}
          </Flex>

          {/* Búsqueda */}
          <Box mb={6}>
            <Input
              placeholder="Buscar por nombre, tipo o estado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg="white"
              borderColor="gray.300"
              size="lg"
              _focus={{ borderColor: colors.primary, boxShadow: `0 0 0 1px ${colors.primary}` }}
              color="gray.800"
            />
          </Box>

          {/* Tabla de Eventos */}
          <Box
            bg="white"
            borderRadius="xl"
            overflow="hidden"
            boxShadow="sm"
            border="1px solid"
            borderColor="gray.200"
          >
            {loading ? (
              <Flex justify="center" align="center" py={16}>
                <Text fontSize="lg" color="gray.600">Cargando eventos...</Text>
              </Flex>
            ) : (
              <Box overflowX="auto">
                <Table.Root size="md">
                  <Table.Header>
                    <Table.Row bg="gray.50">
                      {["Nombre", "Encargado", "Tipo", "Estado", "Acciones"].map((col) => (
                        <Table.ColumnHeader key={col} color={colors.primary} fontWeight="700">
                          {col}
                        </Table.ColumnHeader>
                      ))}
                    </Table.Row>
                  </Table.Header>

                  <Table.Body bg="white">
                    {eventosFiltrados.length === 0 ? (
                      <Table.Row>
                        <Table.Cell colSpan={5} py={12} textAlign="center">
                          <Text color="gray.600">No se encontraron eventos.</Text>
                        </Table.Cell>
                      </Table.Row>
                    ) : (
                      eventosFiltrados.map((evento) => (
                        <Table.Row key={evento.id_evento} _hover={{ bg: "gray.50" }}>

                          <Table.Cell py={4} px={6}>
                            <Text fontWeight="600" color="gray.900">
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

                              {/* 🔹 BOTÓN DESTACADO (Estilo igual al de Pagos) */}
                              <Button
                                size="sm"
                                variant="solid"
                                // Si es destacado = Naranja, si no = Gris
                                bg={evento.destacado ? "orange.400" : "gray.400"}
                                color="white"
                                _hover={{ bg: evento.destacado ? "orange.500" : "gray.500" }}
                                onClick={() => toggleDestacado(evento)}
                                title={evento.destacado ? "Quitar de destacados" : "Marcar como destacado"}
                              >
                                <Box as={FaStar} mr={1} /> 
                                {evento.destacado ? "Destacado" : " Destacar "}
                              </Button>

                              {/* BOTÓN DE PAGOS */}
                              <Button
                                size="sm"
                                variant="solid"
                                bg="green.500" // Color distintivo
                                color="white"
                                _hover={{ bg: "green.600" }}
                                onClick={() => navigate(`/eventos/${evento.id_evento}/pagos`)}
                                title="Gestionar Pagos"
                              >
                                <Box as={FaMoneyBillWave} mr={1} /> Pagos
                              </Button>

                              {/* Botón Ver Detalle (Existente) */}
                              <Button
                                size="sm"
                                variant="outline"
                                borderColor={colors.primary}
                                color={colors.primary}
                                _hover={{ bg: `${colors.primary}15` }}
                                onClick={() => navigate(`/Evento/${evento.id_evento}/configurar`)}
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

                                  {/* Opción para Cancelar */}
                                  {evento.estado !== 'Cancelado' && evento.estado !== 'Finalizado' && (
                                    <MenuItem
                                      value="cancelar"
                                      color="red.500"
                                      onClick={() => {
                                        if (window.confirm("¿Estás seguro de cancelar este evento?")) {
                                          handleChangeEstado(evento.id_evento, 'Cancelado');
                                        }
                                      }}
                                      gap={2}
                                    >
                                      <Box as={FaBan} /> Cancelar Evento
                                    </MenuItem>
                                  )}

                                  {/* Opción para reabrir si se canceló */}
                                  {evento.estado === 'Cancelado' && (
                                    <MenuItem value="borrador" onClick={() => handleChangeEstado(evento.id_evento, 'Borrador')} gap={2}>
                                      <Box as={FaCheck} /> Volver a Borrador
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