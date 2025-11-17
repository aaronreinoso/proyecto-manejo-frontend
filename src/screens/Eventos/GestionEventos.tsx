import { Box, Button, Heading, Flex,  Input, Text, Table, Tag } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";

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

interface TipoEvento {
  id_tipo_evento: number;
  nombre_tipo: string;
  descripcion?: string;
}

interface Evento {
  id_evento: number;
  nombre_evento: string;
  tipo_evento: TipoEvento;
  estado: string;
}

export default function GestionEventos() {
  const navigate = useNavigate();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchEventos = async () => {
      try {
        const { data } = await ClientAxios.get("/eventos");
        setEventos(data);
      } catch (error) {
        console.error("Error al obtener eventos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEventos();
  }, []);

  const eventosFiltrados = eventos.filter((e) =>
    e.nombre_evento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.tipo_evento.nombre_tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.estado.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              <Heading 
                size="2xl"
                color={UniversityColors.black}
                fontWeight="700"
                mb={2}
              >
                Gestión de Eventos
              </Heading>
              <Text color={UniversityColors.textSecondary} fontSize="md">
                {eventosFiltrados.length} {eventosFiltrados.length === 1 ? 'evento' : 'eventos'} en el sistema
              </Text>
            </Box>

            <Button
              bg={UniversityColors.wine}
              color={UniversityColors.white}
              onClick={() => navigate("/CrearEvento")}
              size="lg"
              fontWeight="600"
              px={8}
              _hover={{ 
                bg: UniversityColors.darkWine,
                transform: "translateY(-1px)",
                boxShadow: "lg"
              }}
              transition="all 0.2s"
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
              _focus={{ 
                borderColor: UniversityColors.wine,
                boxShadow: `0 0 0 1px ${UniversityColors.wine}`
              }}
              color={UniversityColors.black}
              _dark={{
                bg: UniversityColors.white,
                color: UniversityColors.black,
                borderColor: UniversityColors.borderColor
              }}
            />
          </Box>

          {/* Tabla */}
          <Box
            bg={UniversityColors.white}
            borderRadius="xl"
            overflow="hidden"
            boxShadow="0 4px 6px rgba(0,0,0,0.07)"
            border="1px solid"
            borderColor={UniversityColors.borderColor}
            _dark={{
              bg: UniversityColors.white,
              borderColor: UniversityColors.borderColor,
            }}
          >
            {loading ? (
              <Flex justify="center" align="center" py={16}>
                <Text fontSize="lg" color={UniversityColors.textSecondary}>
                  Cargando eventos...
                </Text>
              </Flex>
            ) : (
              <Box overflowX="auto">
                <Table.Root size="md">
                  <Table.Header>
                    <Table.Row bg={UniversityColors.lightGray}>
                      {["Nombre del Evento", "Encargado", "Tipo de Evento", "Estado", "Acciones"].map(
                        (col) => (
                          <Table.ColumnHeader
                            key={col}
                            color={UniversityColors.black}
                            fontWeight="700"
                            fontSize="sm"
                            py={4}
                            px={6}
                            textTransform="uppercase"
                            letterSpacing="wider"
                          >
                            {col}
                          </Table.ColumnHeader>
                        )
                      )}
                    </Table.Row>
                  </Table.Header>

                  <Table.Body bg={UniversityColors.white} _dark={{ bg: UniversityColors.white }}>
                    {eventosFiltrados.length === 0 ? (
                      <Table.Row bg={UniversityColors.white} _dark={{ bg: UniversityColors.white }}>
                        <Table.Cell colSpan={4} py={12}>
                          <Flex direction="column" align="center" gap={3}>
                            <Text 
                              color={UniversityColors.textSecondary}
                              fontSize="lg"
                              fontWeight="500"
                            >
                              {searchTerm ? "No se encontraron eventos con ese criterio de búsqueda" : "No hay eventos registrados en el sistema"}
                            </Text>
                          </Flex>
                        </Table.Cell>
                      </Table.Row>
                    ) : (
                      eventosFiltrados.map((evento, idx) => (
                        <Table.Row
                          key={evento.id_evento}
                          bg={UniversityColors.white}
                          _dark={{ bg: UniversityColors.white }}
                          _hover={{ bg: UniversityColors.lightGray }}
                          borderBottom={idx !== eventosFiltrados.length - 1 ? "1px solid" : "none"}
                          borderBottomColor={UniversityColors.mediumGray}
                        >
                          <Table.Cell py={4} px={6}>
                            <Text fontWeight="600" color={UniversityColors.black} _dark={{ color: UniversityColors.black }}>
                              {evento.nombre_evento}
                            </Text>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Tag.Root 
                              size="md"
                              bg={UniversityColors.lightGray}
                              borderRadius="full"
                              _dark={{ bg: UniversityColors.lightGray }}
                            >
                              <Tag.Label fontWeight="600" color={UniversityColors.black} _dark={{ color: UniversityColors.black }}>
                                {evento.tipo_evento.nombre_tipo}
                              </Tag.Label>
                            </Tag.Root>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Tag.Root 
                              size="md"
                              colorPalette={evento.estado === "Activo" ? "green" : "yellow"}
                              borderRadius="full"
                            >
                              <Tag.Label fontWeight="600">
                                {evento.estado}
                              </Tag.Label>
                            </Tag.Root>
                          </Table.Cell>

                          <Table.Cell py={4} px={6}>
                            <Button
                              size="sm"
                              bg={UniversityColors.wine}
                              color={UniversityColors.white}
                              _hover={{ 
                                bg: UniversityColors.darkWine,
                              }}
                              onClick={() => navigate(`/Evento/${evento.id_evento}`)}
                              fontWeight="600"
                            >
                              Ver Detalle
                            </Button>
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