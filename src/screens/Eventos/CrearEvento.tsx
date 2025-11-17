import { Box, Button, Field, Input, NativeSelect, Heading, Flex, Text, Stack } from "@chakra-ui/react";
import { useState } from "react";
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";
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

export default function CrearEvento() {
  const navigate = useNavigate();

  const [nombre_evento, setNombre] = useState("");
  const [tipo_evento, setTipo] = useState("CURSO");
  const [modalidad, setModalidad] = useState("PRESENCIAL");
  const [loading, setLoading] = useState(false);

  const handleCrear = async () => {
    if (!nombre_evento.trim()) return;

    try {
      setLoading(true);
      const { data } = await ClientAxios.post("/eventos", {
        nombre_evento,
        tipo_evento,
        modalidad,
      });
      
      navigate(`/Evento/${data.id_evento}`);
    } catch (error) {
      console.error("Error al crear evento:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg={UniversityColors.lightGray} minH="100vh">
      <NavBar />

      <Box py={8} px={4}>
        <Box maxW="700px" mx="auto">
          {/* Header del formulario */}
          <Box mb={8}>
            <Heading size="xl" color={UniversityColors.black} mb={2}>
              Crear Nuevo Evento
            </Heading>
            <Text color={UniversityColors.textSecondary} fontSize="md">
              Complete la información básica del evento
            </Text>
          </Box>

          {/* Formulario */}
          <Box 
            bg={UniversityColors.white}
            p={8}
            borderRadius="xl"
            boxShadow="0 4px 6px rgba(0,0,0,0.07)"
            border="1px solid"
            borderColor={UniversityColors.borderColor}
          >
            <Stack gap={6}>
              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Nombre del Evento
                </Field.Label>
                <Input 
                  value={nombre_evento} 
                  onChange={e => setNombre(e.target.value)} 
                  placeholder="Ej: Taller de Programación Avanzada"
                  size="lg"
                  borderColor={UniversityColors.borderColor}
                  color={UniversityColors.black}
                  bg={UniversityColors.white}
                  _focus={{ 
                    borderColor: UniversityColors.wine,
                    boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                  }}
                  _dark={{
                    color: UniversityColors.black,
                    bg: UniversityColors.white,
                    borderColor: UniversityColors.borderColor
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Tipo de Evento
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field 
                    value={tipo_evento} 
                    onChange={e => setTipo(e.target.value)}
                    borderColor={UniversityColors.borderColor}
                    color={UniversityColors.black}
                    bg={UniversityColors.white}
                    _dark={{
                      color: UniversityColors.black,
                      bg: UniversityColors.white,
                      borderColor: UniversityColors.borderColor
                    }}
                  >
                    <option value="CURSO" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Curso</option>
                    <option value="TALLER" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Taller</option>
                    <option value="CONFERENCIA" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Conferencia</option>
                    <option value="CONGRESO" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Congreso</option>
                    <option value="TORNEO_CAMPEONATO" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Torneo / Campeonato</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Modalidad
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field 
                    value={modalidad} 
                    onChange={e => setModalidad(e.target.value)}
                    borderColor={UniversityColors.borderColor}
                    color={UniversityColors.black}
                    bg={UniversityColors.white}
                    _dark={{
                      color: UniversityColors.black,
                      bg: UniversityColors.white,
                      borderColor: UniversityColors.borderColor
                    }}
                  >
                    <option value="PRESENCIAL" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Presencial</option>
                    <option value="VIRTUAL" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Virtual</option>
                    <option value="HIBRIDO" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Híbrido</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>

              <Flex gap={3} mt={4}>
                <Button 
                  variant="outline"
                  onClick={() => navigate("/GestionEventos")}
                  size="lg"
                  flex={1}
                  borderColor={UniversityColors.borderColor}
                  color={UniversityColors.black}
                  _hover={{ 
                    bg: UniversityColors.lightGray,
                    borderColor: UniversityColors.textSecondary
                  }}
                  fontWeight="600"
                >
                  Cancelar
                </Button>
                <Button 
                  bg={UniversityColors.wine}
                  color={UniversityColors.white}
                  onClick={handleCrear}
                  loading={loading}
                  size="lg"
                  flex={1}
                  _hover={{ 
                    bg: UniversityColors.darkWine,
                    transform: "translateY(-1px)",
                    boxShadow: "lg"
                  }}
                  transition="all 0.2s"
                  fontWeight="600"
                  disabled={!nombre_evento.trim()}
                >
                  Crear Evento
                </Button>
              </Flex>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}