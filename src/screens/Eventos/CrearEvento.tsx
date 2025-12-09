import { useState, useEffect } from "react";
import { 
    Box, Heading, Input, Button, Stack, Text, Flex, 
    NativeSelect, Spinner 
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import { toaster } from "@/components/ui/toaster";
import { useThemeColors } from "@/hooks/useThemeColors";

interface Usuario {
    id_usuario: string;
    nombres: string;
    apellidos: string;
    rol?: { nombre_rol: string };
}


export default function CrearEvento() {
    const navigate = useNavigate();
    const colors = useThemeColors();
    
    const [nombre, setNombre] = useState("");
    const [idEncargado, setIdEncargado] = useState("");
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [loading, setLoading] = useState(false);

    // 1. Cargar lista de posibles Responsables
    useEffect(() => {
        const fetchUsuarios = async () => {
            try {
                // Asumiendo que tienes un endpoint para listar usuarios
                const { data } = await ClientAxios.get<Usuario[]>("/usuario");
                // Opcional: Filtrar solo los que tienen rol de Responsable si tu backend devuelve el rol
                setUsuarios(data); 
            } catch (error) {
                console.error(error);
                toaster.create({ title: "Error cargando usuarios", type: "error" });
            }
        };
        fetchUsuarios();
    }, []);

    // 2. Crear el "Cascarón" del evento
    const handleSubmit = async () => {
        if (!nombre || !idEncargado) {
            toaster.create({ title: "Faltan datos", description: "Nombre y Encargado son obligatorios", type: "error" });
            return;
        }

        setLoading(true);
        try {
            await ClientAxios.post("/eventos", {
                nombre_evento: nombre,
                id_encargado: idEncargado,
                // El resto de campos se van vacíos o null
                estado: "Borrador" // Sugerencia: Que nazca como borrador
            });

            toaster.create({ title: "Evento Creado", description: "El responsable ahora puede configurarlo.", type: "success" });
            navigate("/GestionEventos");
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data?.message || "Error al crear";
            toaster.create({ title: "Error", description: msg, type: "error" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box bg={colors.background} minH="100vh">
            <NavBar />
            <Box maxW="600px" mx="auto" mt={10} p={6} bg="white" borderRadius="xl" shadow="md">
                <Heading mb={6} color={colors.primary} size="lg">Crear Nuevo Curso (Admin)</Heading>
                
                <Stack gap={6}>
                    <Box>
                        <Text fontWeight="bold" mb={2} color="gray.600">Nombre del Curso</Text>
                        <Input 
                            value={nombre} 
                            onChange={(e) => setNombre(e.target.value)} 
                            placeholder="Ej: Fundamentos de Java" 
                            size="lg"
                        />
                    </Box>

                    <Box>
                        <Text fontWeight="bold" mb={2} color="gray.600">Asignar Responsable</Text>
                        <NativeSelect.Root size="lg">
                            <NativeSelect.Field 
                                placeholder="Seleccione un encargado..." 
                                value={idEncargado} 
                                onChange={(e) => setIdEncargado(e.target.value)}
                            >
                                {usuarios.map(user => (
                                    <option key={user.id_usuario} value={user.id_usuario}>
                                        {user.nombres} {user.apellidos}
                                    </option>
                                ))}
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                        </NativeSelect.Root>
                        <Text fontSize="xs" color="gray.500" mt={1}>
                            * Este usuario será quien complete la información (fechas, costos, etc.)
                        </Text>
                    </Box>

                    <Flex gap={4} mt={4}>
                        <Button 
                            flex={1} 
                            variant="outline" 
                            onClick={() => navigate("/GestionEventos")}
                        >
                            Cancelar
                        </Button>
                        <Button 
                            flex={1} 
                            bg={colors.primary} 
                            color="white" 
                            _hover={{ bg: colors.primaryDark }}
                            onClick={handleSubmit}
                            loading={loading}
                        >
                            Crear y Asignar
                        </Button>
                    </Flex>
                </Stack>
            </Box>
        </Box>
    );
}