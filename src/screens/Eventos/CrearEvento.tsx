import { Box, Button, Field, Input, Heading, Flex, Text, Stack } from "@chakra-ui/react";
// 1. Importa useEffect y GenericSelect
import { useState, useEffect } from "react";
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import GenericSelect from "@/components/ui/select"; // <-- Importado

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

// 2. Define las interfaces para los datos que cargarás
interface TipoEvento {
  id_tipo_evento: string;
  nombre_tipo: string;
}
interface Usuario {
  id_usuario: string;
  nombres: string;
  apellidos: string;
  rol: { nombre_rol: string }; // Necesario para el filtro
}

// 3. Define las opciones estáticas para Modalidad
const opcionesModalidad = [
  { label: "Presencial", value: "PRESENCIAL" },
  { label: "Virtual", value: "VIRTUAL" },
  { label: "Híbrido", value: "HIBRIDO" },
];

export default function CrearEvento() {
  const navigate = useNavigate();

  // 4. Estados para los IDs seleccionados
  const [nombre_evento, setNombre] = useState("");
  const [id_tipo_evento, setIdTipoEvento] = useState(""); // <-- ID de la BD
  const [modalidad, setModalidad] = useState("PRESENCIAL");
  const [id_encargado, setIdEncargado] = useState(""); // <-- NUEVO
  
  const [loading, setLoading] = useState(false); // Loading para el botón crear
  const [loadingDropdowns, setLoadingDropdowns] = useState(true); // Loading para los selects

  // 5. Estados para las listas de los dropdowns
  const [tiposList, setTiposList] = useState<TipoEvento[]>([]);
  const [encargadosList, setEncargadosList] = useState<Usuario[]>([]); // <-- Lista de encargados

  // 6. useEffect para cargar datos de los selects
  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        setLoadingDropdowns(true);
        const [resTipos, resUsuarios] = await Promise.all([
          ClientAxios.get("/tipo-evento"), // Endpoint de tu backend
          ClientAxios.get("/usuario")      // Endpoint de tu backend
        ]);

        const tipos: TipoEvento[] = resTipos.data;
        const usuarios: Usuario[] = resUsuarios.data;

        // --- TU NUEVO FILTRO ---
        // Filtra usuarios que NO sean 'Administrador'
        const encargados = usuarios.filter(
          u => u.rol.nombre_rol !== 'Administrador'
        );
        // --- FIN DEL FILTRO ---

        setTiposList(tipos);
        setEncargadosList(encargados); // Setea la lista ya filtrada

        // Establece valores por defecto para los selects
        if (tipos.length > 0) {
          setIdTipoEvento(tipos[0].id_tipo_evento);
        }
        if (encargados.length > 0) {
          setIdEncargado(encargados[0].id_usuario);
        }

      } catch (error) {
        console.error("Error al cargar datos para el formulario:", error);
      } finally {
        setLoadingDropdowns(false);
      }
    };

    loadDropdownData();
  }, []); // El array vacío [] asegura que solo se ejecute una vez

  const handleCrear = async () => {
    // 7. Valida todos los campos
    if (!nombre_evento.trim() || !id_tipo_evento || !id_encargado) {
        console.error("Faltan datos obligatorios: nombre, tipo o encargado.");
        return;
    }

    try {
      setLoading(true);
      // 8. Envía el DTO completo que tu servicio 'create' espera
      const { data } = await ClientAxios.post("/eventos", {
        nombre_evento,
        id_tipo_evento, // <-- Envía el ID
        modalidad,
        id_encargado,   // <-- Envía el ID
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

              {/* --- 9. CAMPO TIPO EVENTO CON GENERICSELECT --- */}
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

              {/* --- 10. CAMPO MODALIDAD CON GENERICSELECT --- */}
              <Field.Root>
                <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                  Modalidad
                </Field.Label>
                <GenericSelect
                  items={opcionesModalidad}
                  value={modalidad}
                  onChange={(value) => setModalidad(value)}
                  placeholder="Selecciona una modalidad"
                  size="lg"
                />
              </Field.Root>

              {/* --- 11. CAMPO ENCARGADO CON GENERICSELECT --- */}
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
                  onClick={() => navigate("/GestionEventos")} // Asumo que esta es la ruta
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
                  loading={loading || loadingDropdowns} // Deshabilitado si está creando O cargando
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
                  disabled={!nombre_evento.trim() || !id_tipo_evento || !id_encargado || loading || loadingDropdowns}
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