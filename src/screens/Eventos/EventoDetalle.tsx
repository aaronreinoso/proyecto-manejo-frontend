import { Box, Button, Field, Heading, Input, NativeSelect, Textarea, Flex, Spinner, Center } from "@chakra-ui/react";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar"; // Agregamos la NavBar para consistencia

export default function EventoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [evento, setEvento] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchEvento = async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);
      setEvento(data);
    } catch (error) {
      console.error("Error al cargar evento:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchEvento();
  }, [id]);

  const handleSave = async () => {
    try {
      setSaving(true);
      await ClientAxios.patch(`/eventos/${id}`, evento);
      // Podrías usar un Toast aquí en lugar de alert
      alert("Cambios guardados correctamente");
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  const handleConfigurar = () => navigate(`/Evento/${id}/configurar`);

  if (loading) {
    return (
      <Box bg={Colors.pageBgColor} minH="100vh">
        <NavBar />
        <Center h="50vh">
          <Spinner size="xl" color={Colors.primaryColor} />
        </Center>
      </Box>
    );
  }

  if (!evento) return <Box p={6}>No se encontró el evento.</Box>;

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />

      <Flex justify="center" px={4} pb={10}>
        <Box 
          w="100%" 
          maxW="900px" 
          bg={Colors.cardBgColor || "white"} 
          p={{ base: 6, md: 8 }} 
          borderRadius="2xl" 
          boxShadow="xl"
        >
          <Heading size="xl" mb={6} color={Colors.labelColor} textAlign="center">
            Plantilla del Evento
          </Heading>

          <Field.Root>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Nombre del Evento
            </Field.Label>
            <Input
              color={"black"}
              value={evento.nombre_evento}
              onChange={e => setEvento({ ...evento, nombre_evento: e.target.value })}
              borderRadius="md"
              size="lg"
            />
          </Field.Root>

          <Field.Root mt={6}>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Descripción
            </Field.Label>
            <Textarea
            color={"black"}
              value={evento.descripcion || ""}
              onChange={e => setEvento({ ...evento, descripcion: e.target.value })}
              borderRadius="md"
              size="lg"
              minH="120px"
            />
          </Field.Root>

          <Field.Root mt={6}>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Modalidad
            </Field.Label>
            
            {/* CORRECCIÓN: Reemplazado Select.HiddenSelect por NativeSelect */}
            <NativeSelect.Root size="lg">
              <NativeSelect.Field 
                value={evento.modalidad}
                onChange={e => setEvento({ ...evento, modalidad: e.target.value })}
                borderRadius="md"
              >
                <option value="PRESENCIAL">Presencial</option>
                <option value="VIRTUAL">Virtual</option>
                <option value="HIBRIDO">Híbrido</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>

          <Flex justify="space-between" mt={8} wrap="wrap" gap={4}>
            <Button 
              colorScheme="gray" // O usar bg="gray.500"
              bg="gray.500"
              color="white" 
              _hover={{ bg: "gray.600" }}
              onClick={handleSave}
              loading={saving}
              size="lg"
            >
              Guardar cambios
            </Button>
            
            <Button 
              bg={Colors.primaryColor} 
              color="white" 
              _hover={{ bg: Colors.hoverColor || Colors.primaryColor, opacity: 0.9 }}
              onClick={handleConfigurar}
              size="lg"
            >
              Configurar Evento
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}