import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';
import {
    Box, Button, Field, Flex, Heading, Input,
    AlertRoot,
    Stack, // <-- Importado de tu ejemplo
    useBreakpointValue // <-- Importado de tu ejemplo
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import GenericSelect from '@/components/ui/select';

// Interfaz para la entidad Rol de tu backend
interface Rol {
    id_rol: string;
    nombre_rol: string;
}

const CrearUsuario = () => {
    const navigate = useNavigate();
    // Hook para responsive, igual que en tu CrearClienteForm
    const isMobile = useBreakpointValue({ base: true, md: false });

    // (Los estados permanecen igual)
    const [nombres, setNombres] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [cedula, setCedula] = useState("");
    const [email, setEmail] = useState("");
    const [fecha_nacimiento, setFechaNacimiento] = useState("");
    const [id_rol, setIdRol] = useState("");
    const [roles, setRoles] = useState<Rol[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // (El useEffect para cargar roles permanece igual)
    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const { data } = await ClientAxios.get<Rol[]>('/rol');
                const rolesFiltrados = data.filter(
                    r => r.nombre_rol === 'Usuario' || r.nombre_rol === 'Administrador'
                );
                setRoles(rolesFiltrados);
                if (rolesFiltrados.length > 0) {
                    setIdRol(rolesFiltrados[0].id_rol);
                } else {
                    setError("Error de configuración: No se encontraron roles 'Usuario' o 'Administrador'.");
                }
            } catch (err) {
                setError("No se pudieron cargar los roles.");
            }
        };
        fetchRoles();
    }, []);

    // (El handleSubmit permanece igual)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        if (!nombres || !apellidos || !cedula || !email || !fecha_nacimiento || !id_rol) {
            setError("Todos los campos son obligatorios.");
            return;
        }
        try {
            await ClientAxios.post("/usuario", {
                nombres, apellidos, cedula, email, password:cedula, fecha_nacimiento,
                id_rol: id_rol,
                perfil_completo: false,
            });
            setSuccess("¡Usuario creado exitosamente!");
            setTimeout(() => {
                navigate("/GestionUsuarios");
            }, 2000);
        } catch (err: any) {
            const message = err.response?.data?.message ?? "Error al crear el usuario.";
            setError(message);
        }
    };
    
    // Detectar si estamos en modo oscuro (para el color del texto del input date)
    const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    return (
        // Contenedor principal, más ancho para el layout horizontal
        <Box p={8} borderRadius="2xl" boxShadow="xl" bg={Colors.cardBgColor} w={{ base: "100%", md: "800px" }} mx="auto">
            <Heading as="h2" size="xl" mb={8} textAlign="center" color={Colors.labelColor}>
                Crear Nuevo Usuario
            </Heading>
            
            <form onSubmit={handleSubmit}>
                {/* --- CAMBIO: Usamos Flex en lugar de VStack --- */}
                <Flex direction={isMobile ? "column" : "row"} gap={6}>
                    
                    {/* --- Columna Izquierda --- */}
                    <Box flex={1}>
                        <Stack gap={4}>
                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Nombres</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Nombres"
                                    value={nombres}
                                    onChange={(e) => setNombres(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Cédula</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Número de cédula"
                                    value={cedula}
                                    onChange={(e) => setCedula(e.target.value)}
                                    maxLength={10}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Correo</Field.Label>
                                <Input
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>
                        </Stack>
                    </Box>

                    {/* --- Columna Derecha --- */}
                    <Box flex={1}>
                        <Stack gap={4}>
                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Apellidos</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Apellidos"
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Fecha de Nacimiento</Field.Label>
                                <Input
                                    type="date"
                                    value={fecha_nacimiento}
                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                    color={isDarkMode ? "white" : "gray.800"}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Rol</Field.Label>
                                <GenericSelect
                                    items={roles.map(rol => ({ 
                                        label: rol.nombre_rol, 
                                        value: rol.id_rol 
                                    }))}
                                    value={id_rol}
                                    onChange={(value) => setIdRol(value)}
                                    placeholder="Selecciona un rol"
                                />
                            </Field.Root>
                        </Stack>
                    </Box>

                </Flex>

                {/* --- Botones y Alertas (fuera del Flex/Grid) --- */}
                <Stack gap={4} align="stretch" mt={6}>
                    {error && (<AlertRoot status="error" borderRadius="md">{error}</AlertRoot>)}
                    {success && (<AlertRoot status="success" borderRadius="md">{success}</AlertRoot>)}
                </Stack>

                <Flex mt={8} justify="center" gap={4}>
                    <Button
                        type="submit"
                        bg={Colors.primaryColor}
                        color="white"
                        _hover={{ bg: Colors.hoverColor }}
                        size="lg"
                        width="200px"
                        disabled={!!success}
                    >
                        Guardar
                    </Button>
                    <Button
                        type="button"
                        bg="gray.500"
                        color="white"
                        _hover={{ bg: "gray.600" }}
                        size="lg"
                        width="200px"
                        onClick={() => navigate("/GestionUsuarios")} // Ruta correcta
                        disabled={!!success}
                    >
                        Cancelar
                    </Button>
                </Flex>
            </form>
        </Box>
    );
};

export default CrearUsuario;