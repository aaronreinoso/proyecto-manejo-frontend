import { Box, Button, Field, Input, Heading, Flex, Text, Stack } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import GenericSelect from "@/components/ui/select";
import { useThemeColors } from "@/hooks/useThemeColors";

// Interfaces
interface TipoEvento {
  id_tipo_evento: string;
  nombre_tipo: string;
  // 🟢 KAN-15: Agregamos estas propiedades para la lógica condicional
  requiere_nota: boolean;
  requiere_asistencia: boolean;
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
  const colors = useThemeColors();

  // Estados del formulario básicos
  const [nombre_evento, setNombre] = useState("");
  const [id_tipo_evento, setIdTipoEvento] = useState("");
  const [id_encargado, setIdEncargado] = useState("");
  const [modalidad, setModalidad] = useState("");

  // 🟢 KAN-15: Estados para lógica condicional
  const [nota_aprobacion, setNotaAprobacion] = useState("");
  const [asistencia_minima_pct, setAsistenciaMinima] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  // Listas para dropdowns
  const [tiposList, setTiposList] = useState<TipoEvento[]>([]);
  const [encargadosList, setEncargadosList] = useState<Usuario[]>([]);

  // 🟢 KAN-15: Detectar tipo seleccionado para mostrar campos
  const selectedTipo = tiposList.find(t => t.id_tipo_evento === id_tipo_evento);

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

        // 🔹 CAMBIO AQUÍ: Filtra usuarios para mostrar SOLO los que tienen rol 'Responsable'
        const encargados = usuarios.filter(
          u => u.rol.nombre_rol === 'Responsable'
        );

        setTiposList(tipos);
        setEncargadosList(encargados);

        // Valores por defecto
        if (tipos.length > 0) setIdTipoEvento(tipos[0].id_tipo_evento);
        if (encargados.length > 0) setIdEncargado(encargados[0].id_usuario);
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
    if (!nombre_evento.trim() || !id_tipo_evento || !id_encargado || !modalidad) {
        console.error("Faltan datos obligatorios.");
        alert("Complete todos los campos obligatorios");
        return;
    }

    try {
      setLoading(true);
      
      // Construir payload
      const payload: any = {
        nombre_evento,
        id_tipo_evento,
        id_encargado,
        modalidad,
        // Valores por defecto (se pueden editar luego en Configuración)
        cupo_maximo: 30, 
        estado: "Borrador"
      };

      // 🟢 KAN-15: Agregar campos condicionales si aplica
      if (selectedTipo?.requiere_nota && nota_aprobacion) {
        payload.nota_aprobacion = Number(nota_aprobacion);
      }
      if (selectedTipo?.requiere_asistencia && asistencia_minima_pct) {
        payload.asistencia_minima_pct = Number(asistencia_minima_pct);
      }

      const { data } = await ClientAxios.post("/eventos", payload);
      
      // Redirigir al detalle
      navigate(`/Evento/${data.id_evento}`);
    } catch (error) {
      console.error("Error al crear evento:", error);
      alert("Error al crear el evento");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />

      <Box py={8} px={4}>
        <Box maxW="700px" mx="auto">
          {/* Header */}
          <Box mb={8}>
            <Heading size="xl" color={colors.primary} mb={2}>
              Crear Nuevo Evento
            </Heading>
            <Text color="gray.600" fontSize="md">
              Complete la información básica del evento
            </Text>
          </Box>

          {/* Formulario */}
          <Box 
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="0 4px 6px rgba(0,0,0,0.07)"
            border="1px solid"
            borderColor="gray.200"
          >
            <Stack gap={6}>
              {/* Campo Nombre */}
              <Field.Root>
                <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                  Nombre del Evento *
                </Field.Label>
                <Input 
                  value={nombre_evento} 
                  onChange={e => setNombre(e.target.value)} 
                  placeholder="Ej: Taller de Programación Avanzada"
                  size="lg"
                  borderColor="gray.300"
                  color="gray.800"
                  bg="white"
                  _focus={{ 
                    borderColor: colors.primary,
                    boxShadow: `0 0 0 1px ${colors.primary}`
                  }}
                />
              </Field.Root>

              {/* Campo Tipo Evento */}
              <Field.Root>
                <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                  Tipo de Evento *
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

              {/* 🟢 KAN-15: Campos Condicionales */}
              <Flex gap={4} direction={{ base: "column", md: "row" }}>
                {selectedTipo?.requiere_nota && (
                  <Field.Root flex={1} animation="fadeIn 0.3s">
                    <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                      Nota Mínima (0-100)
                    </Field.Label>
                    <Input 
                      type="number"
                      value={nota_aprobacion}
                      onChange={e => setNotaAprobacion(e.target.value)}
                      placeholder="Ej: 70"
                      size="lg"
                      borderColor="gray.300"
                      bg="white"
                      color="gray.800"
                    />
                  </Field.Root>
                )}

                {selectedTipo?.requiere_asistencia && (
                  <Field.Root flex={1} animation="fadeIn 0.3s">
                    <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                      Asistencia Mínima (%)
                    </Field.Label>
                    <Input 
                      type="number"
                      value={asistencia_minima_pct}
                      onChange={e => setAsistenciaMinima(e.target.value)}
                      placeholder="Ej: 75"
                      size="lg"
                      borderColor="gray.300"
                      bg="white"
                      color="gray.800"
                    />
                  </Field.Root>
                )}
              </Flex>

              {/* Campo Modalidad */}
              <Field.Root>
                <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                  Modalidad *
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
                <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                  Encargado del Evento *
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
                  borderColor="gray.300"
                  color="gray.800"
                  _hover={{ 
                    bg: "gray.100",
                    borderColor: "gray.400"
                  }}
                  fontWeight="600"
                >
                  Cancelar
                </Button>
                <Button 
                  bg={colors.primary}
                  color="white"
                  onClick={handleCrear}
                  loading={loading || loadingDropdowns}
                  loadingText="Creando..."
                  size="lg"
                  flex={1}
                  _hover={{ 
                    bg: colors.primaryDark,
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