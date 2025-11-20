import { Box, Button, Field, Input, Heading, Flex, Text, Stack } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import GenericSelect from "@/components/ui/select";

// (Tus colores)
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

// Interfaces
interface TipoEvento {
  id_tipo_evento: string;
  nombre_tipo: string;
}
interface Usuario {
  id_usuario: string;
  nombres: string;
  apellidos: string;
  rol: { nombre_rol: string };
}

// 🔹 Opciones estáticas para Modalidad
const opcionesModalidad = [
  { label: "Presencial", value: "PRESENCIAL" },
  { label: "Virtual", value: "VIRTUAL" },
  { label: "Híbrido", value: "HIBRIDO" },
];

export default function CrearEvento() {
  const navigate = useNavigate();

  // Estados del formulario
  const [nombre_evento, setNombre] = useState("");
  const [id_tipo_evento, setIdTipoEvento] = useState("");
  const [id_encargado, setIdEncargado] = useState("");
  const [modalidad, setModalidad] = useState(""); // 🔹 Nuevo estado para modalidad
  
  const [loading, setLoading] = useState(false);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  // Listas para dropdowns
  const [tiposList, setTiposList] = useState<TipoEvento[]>([]);
  const [encargadosList, setEncargadosList] = useState<Usuario[]>([]);

  // Carga de datos iniciales
  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        setLoadingDropdowns(true);
        const [resTipos, resUsuarios] = await Promise.all([
          ClientAxios.get("/tipo-evento"),
          ClientAxios.get("/usuario")
        ]);

        const tipos: TipoEvento[] = resTipos.data;
        const usuarios: Usuario[] = resUsuarios.data;

        // Filtra usuarios que NO sean 'Administrador'
        const encargados = usuarios.filter(
          u => u.rol.nombre_rol !== 'Administrador'
        );

        setTiposList(tipos);
        setEncargadosList(encargados);

        // Valores por defecto
        if (tipos.length > 0) setIdTipoEvento(tipos[0].id_tipo_evento);
        if (encargados.length > 0) setIdEncargado(encargados[0].id_usuario);
        // Valor por defecto para modalidad (opcional)
        setModalidad("PRESENCIAL");

      } catch (error) {
        console.error("Error al cargar datos para el formulario:", error);
      } finally {
        setLoadingDropdowns(false);
      }
    };

    loadDropdownData();
  }, []);

  const handleCrear = async () => {
    // 🔹 Validación incluyendo modalidad
    if (!nombre_evento.trim() || !id_tipo_evento || !id_encargado || !modalidad) {
        console.error("Faltan datos obligatorios.");
        return;
    }

    try {
      setLoading(true);
      
      const { data } = await ClientAxios.post("/eventos", {
        nombre_evento,
        id_tipo_evento,
        id_encargado,
        modalidad, // 🔹 Se envía la modalidad seleccionada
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
          {/* Header */}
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
              {/* Campo Nombre */}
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

              {/* Campo Tipo Evento */}
              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Tipo de Evento
                </Field.Label>
                <GenericSelect
                  items={tiposList.map(tipo => ({
                    label: tipo.nombre_tipo,
                    value: tipo.id_tipo_evento
                  }))}
                  value={id_tipo_evento}
                  onChange={(value) => setIdTipoEvento(value)}
                  placeholder={loadingDropdowns ? "Cargando..." : "Selecciona un tipo"}
                  disabled={loadingDropdowns}
                  size="lg"
                />
              </Field.Root>

              {/* 🔹 Campo Modalidad (NUEVO) */}
              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Modalidad
                </Field.Label>
                <GenericSelect
                  items={opcionesModalidad}
                  value={modalidad}
                  onChange={(value) => setModalidad(value)}
                  placeholder="Selecciona modalidad"
                  size="lg"
                />
              </Field.Root>

              {/* Campo Encargado */}
              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Encargado del Evento
                </Field.Label>
                <GenericSelect
                  items={encargadosList.map(user => ({
                    label: `${user.nombres} ${user.apellidos}`,
                    value: user.id_usuario
                  }))}
                  value={id_encargado}
                  onChange={(value) => setIdEncargado(value)}
                  placeholder={loadingDropdowns ? "Cargando..." : "Selecciona un encargado"}
                  disabled={loadingDropdowns}
                  size="lg"
                />
              </Field.Root>

              {/* Botones */}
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
                  loading={loading || loadingDropdowns}
                  loadingText="Creando..."
                  size="lg"
                  flex={1}
                  _hover={{ 
                    bg: UniversityColors.darkWine,
                    transform: "translateY(-1px)",
                    boxShadow: "lg"
                  }}
                  transition="all 0.2s"
                  fontWeight="600"
                  disabled={!nombre_evento.trim() || !id_tipo_evento || !id_encargado || !modalidad || loading || loadingDropdowns}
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