import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors'; // Asumiendo que este archivo existe en tu proyecto
import { VStack } from "@chakra-ui/react";
import {
    Box, Button, Field, Fieldset, Flex, Heading, Image, Input,
    Text, Link as ChakraLink, AlertRoot // Usando AlertRoot como en tu código
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";

// Interfaz para la entidad Rol de tu backend
interface Rol {
    id_rol: string;
    nombre_rol: string;
}

const Registro = () => {
    const navigate = useNavigate();

    // Estados para el DTO create-usuario.dto.ts
    const [nombres, setNombres] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [cedula, setCedula] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fecha_nacimiento, setFechaNacimiento] = useState(""); 
    
    const [id_rol_usuario, setIdRolUsuario] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Cargar el ID del rol 'Usuario' al montar
    useEffect(() => {
        const fetchRolUsuario = async () => {
            try {
                const { data } = await ClientAxios.get<Rol[]>('/rol');
                // Buscamos el rol "Usuario"
                const rolUsuario = data.find(r => r.nombre_rol == 'Usuario');

                if (rolUsuario) {
                    setIdRolUsuario(rolUsuario.id_rol); // <-- Asignamos el ID
                } else {
                    setError("Error de configuración: No se encontró el rol 'Usuario'.");
                }
            } catch (err) {
                setError("No se pudieron cargar los roles para el registro.");
            }
        };
        fetchRolUsuario();
    }, []); // Se ejecuta solo una vez

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        // --- VALIDACIÓN ACTUALIZADA ---
        if (!nombres || !apellidos || !cedula || !email || !password || !fecha_nacimiento) {
            setError("Todos los campos son obligatorios.");
            return;
        }

        if (!id_rol_usuario) {
            setError("Error de configuración de rol. No se puede registrar. Contacte al administrador.");
            return;
        }

        try {
            // --- ENVÍO ACTUALIZADO ---
            await ClientAxios.post("/usuario", { 
                nombres,
                apellidos,
                cedula,
                email,
                password,
                fecha_nacimiento, // <-- Campo añadido
                id_rol: id_rol_usuario,
                perfil_completo: false, 
            });

            setSuccess("¡Registro exitoso! Serás redirigido al login.");
            setTimeout(() => {
                navigate("/login");
            }, 3000);

        } catch (err: any) {
            const message = err.response?.data?.message ?? "Error al registrarse.";
            setError(message);
        }
    };

    return (
        <Flex w="100%" minH="100vh" align="center" justify="center" bg={Colors.pageBgColor} px={4}>
            <Box p={12} borderRadius="2xl" boxShadow="xl" bg={Colors.cardBgColor} w={{ base: "90%", md: "450px" }}>
                <Heading as="h2" size="xl" mb={6} textAlign="center" color={Colors.labelColor}>
                    GESTOR DE EVENTOS
                </Heading>
                <Image src="/vite.svg" alt="Logo" borderRadius="full" boxSize="100px" objectFit="cover" mx="auto" mb={4} />
                <Heading as="h2" size="xl" mb={6} textAlign="center" color={Colors.labelColor}>
                    Crear Cuenta
                </Heading>
                <form onSubmit={handleSubmit}>
                    <Fieldset.Root>
                        <VStack gap={4} align="stretch">

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Nombres</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Tus nombres"
                                    value={nombres}
                                    onChange={(e) => setNombres(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Apellidos</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Tus apellidos"
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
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
                                    placeholder="Tu número de cédula"
                                    value={cedula}
                                    onChange={(e) => setCedula(e.target.value)}
                                    maxLength={10}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            {/* --- CAMPO AÑADIDO --- */}
                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Fecha de Nacimiento</Field.Label>
                                <Input
                                    type="date" // Tipo 'date' para el selector de fecha
                                    value={fecha_nacimiento}
                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                    // Añadimos color al texto para que sea visible en Safari/Chrome
                                    color="gray.800"
                                    _dark={{ color: "white" }}
                                />
                            </Field.Root>
                            {/* --- FIN CAMPO AÑADIDO --- */}


                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Correo</Field.Label>
                                <Input
                                    type="email"
                                    placeholder="Tu correo"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label color={Colors.labelColor}>Contraseña</Field.Label>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={Colors.inputBorder}
                                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                                />
                            </Field.Root>

                            {/* Alertas sin AlertIcon */}
                            {error && (<AlertRoot status="error" borderRadius="md">{error}</AlertRoot>)}
                            {success && (<AlertRoot status="success" borderRadius="md">{success}</AlertRoot>)}

                            <Button type="submit" bg={Colors.primaryColor} color="white" _hover={{ bg: Colors.hoverColor }} size="lg" mt={2} disabled={!!success}>
                                Registrarse
                            </Button>
                            <Text textAlign={'center'}>
                                ¿Ya tienes cuenta?{' '}
                                <ChakraLink asChild>
                                    <RouterLink to="/login" style={{ color: Colors.primaryColor, fontWeight: "bold" }}>
                                        Inicia Sesión
                                    </RouterLink>
                                </ChakraLink>
                            </Text>
                        </VStack>
                    </Fieldset.Root>
                </form>
            </Box>
        </Flex>
    );
};

export default Registro;