import { Box, Button, Field, Input, NativeSelect, Heading, Flex } from "@chakra-ui/react";
import { useState } from "react";
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar"; // Asumo que quieres el NavBar también aquí

export default function CrearEvento() {
  const navigate = useNavigate();

  const [nombre_evento, setNombre] = useState("");
  const [tipo_evento, setTipo] = useState("CURSO");
  const [modalidad, setModalidad] = useState("PRESENCIAL");
  const [loading, setLoading] = useState(false);

  const handleCrear = async () => {
    if (!nombre_evento.trim()) return; // Validación básica

    try {
      setLoading(true);
      const { data } = await ClientAxios.post("/eventos", {
        nombre_evento,
        tipo_evento,
        modalidad,
      });
      
      // Redirigir al detalle del evento creado
      navigate(`/Evento/${data.id_evento}`);
    } catch (error) {
      console.error("Error al crear evento:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      {/* Incluimos el NavBar para consistencia */}
      <NavBar />

      <Flex justify="center" px={4} pb={10}>
        <Box 
          w="100%" 
          maxW="600px" 
          bg={Colors.cardBgColor || "white"} 
          p={{ base: 6, md: 8 }} 
          borderRadius="2xl" 
          boxShadow="xl"
        >
          <Heading size="xl" mb={6} color={Colors.labelColor} textAlign="center">
            Crear Evento
          </Heading>

          <Field.Root>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Nombre del Evento
            </Field.Label>
            <Input 
              value={nombre_evento} 
              onChange={e => setNombre(e.target.value)} 
              placeholder="Ej: Taller de Programación"
              size="lg"
              borderRadius="md"
            />
          </Field.Root>

          <Field.Root mt={6}>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Tipo de Evento
            </Field.Label>
            {/* CORRECCIÓN: Usamos NativeSelect para selectores simples con <option> */}
            <NativeSelect.Root size="lg">
              <NativeSelect.Field value={tipo_evento} onChange={e => setTipo(e.target.value)} borderRadius="md">
                <option value="CURSO">Curso</option>
                <option value="TALLER">Taller</option>
                <option value="CONFERENCIA">Conferencia</option>
                <option value="CONGRESO">Congreso</option>
                <option value="TORNEO_CAMPEONATO">Torneo / Campeonato</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>

          <Field.Root mt={6}>
            <Field.Label mb={2} fontWeight="medium" color={Colors.labelColor}>
              Modalidad
            </Field.Label>
            <NativeSelect.Root size="lg">
              <NativeSelect.Field value={modalidad} onChange={e => setModalidad(e.target.value)} borderRadius="md">
                <option value="PRESENCIAL">Presencial</option>
                <option value="VIRTUAL">Virtual</option>
                <option value="HIBRIDO">Híbrido</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>

          <Flex justify="center" mt={8}>
            <Button 
              bg={Colors.primaryColor} 
              color="white" 
              _hover={{ bg: Colors.hoverColor || Colors.primaryColor, opacity: 0.9 }}
              onClick={handleCrear}
              loading={loading}
              size="lg"
              width="full"
            >
              Crear y continuar
            </Button>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}