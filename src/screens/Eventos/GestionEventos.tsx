import { Box, Button, Table, Heading, Flex, Spinner, Center } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar";

interface TipoEvento {
  id_tipo_evento: number;
  nombre_tipo: string;
  descripcion?: string;
}

interface Evento {
  id_evento: number;
  nombre_evento: string;
  tipo_evento: TipoEvento; // Objeto anidado correctamente tipado
  estado: string;
}

export default function GestionEventos() {
  const navigate = useNavigate();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />

      {/* Contenedor Flexible para centrar la tarjeta, similar a Registro.tsx */}
      <Flex justify="center" px={4} pb={10}>
        
        {/* Tarjeta contenedora con estilos unificados */}
        <Box 
          w="100%" 
          maxW="1000px" // Ancho máximo para que no se estire demasiado en pantallas grandes
          bg={Colors.cardBgColor || "white"} // Fallback a blanco si cardBgColor no está definido
          borderRadius="2xl" // Mismo borde redondeado que Registro
          boxShadow="xl"     // Misma sombra que Registro
          p={{ base: 6, md: 8 }} // Padding interno responsive
        >
          
          {/* Cabecera interna de la tarjeta */}
          <Flex justify="space-between" align="center" mb={6} wrap="wrap" gap={4}>
            <Heading size="xl" color={Colors.labelColor}>
              Gestión de Eventos
            </Heading>
            
            <Button 
              bg={Colors.primaryColor} 
              color="white" 
              _hover={{ bg: Colors.hoverColor || Colors.primaryColor, opacity: 0.9 }}
              onClick={() => navigate("/CrearEvento")}
            >
              Crear Evento
            </Button>
          </Flex>

          {loading ? (
            <Center py={10}>
              <Spinner size="xl" color={Colors.primaryColor} />
            </Center>
          ) : (
            /* Table.Root es correcto para Chakra UI v3 */
            <Table.Root>
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader color={Colors.labelColor} fontWeight="bold">Nombre</Table.ColumnHeader>
                  <Table.ColumnHeader color={Colors.labelColor} fontWeight="bold">Tipo</Table.ColumnHeader>
                  <Table.ColumnHeader color={Colors.labelColor} fontWeight="bold">Estado</Table.ColumnHeader>
                  <Table.ColumnHeader color={Colors.labelColor} fontWeight="bold">Acciones</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>

              <Table.Body>
                {eventos.map((e) => (
                  <Table.Row key={e.id_evento} _hover={{ bg: "gray.50" }}>
                    <Table.Cell fontWeight="medium">{e.nombre_evento}</Table.Cell>
                    
                    {/* SOLUCIÓN DEL ERROR: Acceso correcto a la propiedad del objeto */}
                    <Table.Cell>{e.tipo_evento.nombre_tipo}</Table.Cell>
                    
                    <Table.Cell>
                      <Box 
                        as="span" 
                        px={3} 
                        py={1} 
                        borderRadius="full" 
                        fontSize="xs" 
                        fontWeight="bold"
                        bg={e.estado === "Activo" ? "green.100" : "yellow.100"}
                        color={e.estado === "Activo" ? "green.700" : "yellow.700"}
                      >
                        {e.estado}
                      </Box>
                    </Table.Cell>
                    
                    <Table.Cell>
                      <Button
                        size="sm"
                        bg={Colors.primaryColor}
                        color="white"
                        _hover={{ bg: Colors.hoverColor || Colors.primaryColor, opacity: 0.9 }}
                        onClick={() => navigate(`/Evento/${e.id_evento}`)}
                      >
                        Ver Detalle
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </Box>
      </Flex>
    </Box>
  );
}