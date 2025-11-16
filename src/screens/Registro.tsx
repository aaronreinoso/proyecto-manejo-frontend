import ClientAxios from '@/config/axios';
// 💡 Eliminamos 'import { Colors } from '@/theme/Colors';' para usar las constantes locales
import { VStack } from "@chakra-ui/react";
import {
    Box, Button, Field, Fieldset, Flex, Heading, Image, Input, 
    Text, Link as ChakraLink, Alert
    // 💡 Usamos Alert estándar de Chakra si AlertRoot no es reconocido,
    // o Alert.Root si es un componente customizado.
    // Lo mantendré como Alert.Root para seguir tu patrón.
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AxiosError } from 'axios';

// 🔴 COLORES CORPORATIVOS UTA (Copiados del Login.tsx)
const PRIMARY_UTA_RED = "#800000"; 
const ACCENT_UTA_RED = "#cc0000"; 
const UTA_DARK_BLUE = "#0C2B5B"; 
const CARD_BG_COLOR = "#FFFFFF"; 
const LABEL_COLOR = 'gray.700';
const INPUT_BORDER = 'gray.300';
const FOCUS_BORDER = ACCENT_UTA_RED;

// 🖼️ Configuración de la imagen de fondo (Copiados del Login.tsx)
const BACKGROUND_IMAGE_URL = '/src/img/fondoLogin.jpg'; 
const OVERLAY_GRADIENT = "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6))";

// Interfaz para la entidad Rol de tu backend
interface Rol {
    id_rol: string;
    nombre_rol: string;
}

// 💡 Si usas Field.Root y Field.Label, asumimos que son componentes de tu librería interna.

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
                // 💡 LOGICA: Busca el ID del Rol 'Usuario'
                const { data } = await ClientAxios.get<Rol[]>('/rol');
                const rolUsuario = data.find(r => r.nombre_rol === 'Usuario');

                if (rolUsuario) {
                    setIdRolUsuario(rolUsuario.id_rol);
                } else {
                    setError("Error de configuración: No se encontró el rol 'Usuario'.");
                }
            } catch (e: unknown) { // Cambiamos 'err' a 'e' para ser más concisos
         let message = "Error al registrarse.";
         if (e instanceof AxiosError) {
             message = e.response?.data?.message || message;
         }
         setError(message);
    }
        };
        fetchRolUsuario();
    }, []); 
    

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        // --- VALIDACIÓN ---
        if (!nombres || !apellidos || !cedula || !email || !password || !fecha_nacimiento) {
            setError("Todos los campos son obligatorios.");
            return;
        }

        if (!id_rol_usuario) {
            setError("Error de configuración de rol. Intente de nuevo.");
            return;
        }

        try {
            // --- ENVÍO DE DATOS ---
            await ClientAxios.post("/usuario", { 
                nombres,
                apellidos,
                cedula,
                email,
                password,
                fecha_nacimiento,
                id_rol: id_rol_usuario,
                perfil_completo: false, 
            });

            setSuccess("¡Registro exitoso! Serás redirigido al login.");
            setTimeout(() => {
                navigate("/login"); // 💡 LOGICA: Redirige al login después de 3 segundos
            }, 3000);

        } catch (err: unknown) {
             let message = "Error al registrarse.";
             if (err instanceof AxiosError) {
                 message = err.response?.data?.message || message;
             }
             setError(message);
        }
    };

    return (
        // 🖼️ CONTENEDOR PRINCIPAL CON IMAGEN DE FONDO (Igual que Login.tsx)
        <Flex 
            w="100%" 
            minH="100vh" 
            align="center" 
            justify="center" 
            px={4}
            backgroundImage={`${OVERLAY_GRADIENT}, url(${BACKGROUND_IMAGE_URL})`}
            backgroundSize="cover"
            backgroundPosition="center"
        >
            {/* 🎨 Tarjeta de Registro (Fondo blanco) */}
            <Box 
                p={12} 
                borderRadius="2xl" 
                boxShadow="dark-lg" 
                bg={CARD_BG_COLOR} 
                w={{ base: "90%", md: "500px" }} // Un poco más ancho para más campos
                maxW="95%"
            >
                <Heading as="h2" size="xl" mb={4} textAlign="center" color={UTA_DARK_BLUE}>
                    GESTOR DE EVENTOS
                </Heading>
                <Image 
                    src="/src/img/logoUta.png" 
                    alt="Logo UTA" 
                    boxSize="100px" 
                    objectFit="cover" 
                    mx="auto" 
                    mb={4} 
                />
                <Heading as="h3" size="lg" mb={8} textAlign="center" color={UTA_DARK_BLUE}>
                    Crear Cuenta
                </Heading>
                
                <form onSubmit={handleSubmit}>
                    <Fieldset.Root>
                        {/* Aumentamos el gap un poco debido a la cantidad de campos */}
                        <VStack gap={3} align="stretch"> 

                            {/* Campo Nombres */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Nombres</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Tus nombres"
                                    value={nombres}
                                    onChange={(e) => setNombres(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                />
                            </Field.Root>

                            {/* Campo Apellidos */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Apellidos</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Tus apellidos"
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                />
                            </Field.Root>

                            {/* Campo Cédula */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Cédula</Field.Label>
                                <Input
                                    type="text"
                                    placeholder="Tu número de cédula"
                                    value={cedula}
                                    onChange={(e) => setCedula(e.target.value)}
                                    maxLength={10}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                />
                            </Field.Root>

                            {/* Campo Fecha de Nacimiento */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Fecha de Nacimiento</Field.Label>
                                <Input
                                    type="date" 
                                    value={fecha_nacimiento}
                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                    color="gray.800"
                                />
                            </Field.Root>

                            {/* Campo Correo */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Correo</Field.Label>
                                <Input
                                    type="email"
                                    placeholder="Tu correo"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                />
                            </Field.Root>

                            {/* Campo Contraseña */}
                            <Field.Root>
                                <Field.Label color={LABEL_COLOR}>Contraseña</Field.Label>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    borderRadius="md"
                                    backgroundColor="white"
                                    borderColor={INPUT_BORDER}
                                    _focus={{ borderColor: FOCUS_BORDER, boxShadow: `0 0 0 1px ${FOCUS_BORDER}` }}
                                />
                            </Field.Root>

                            {/* Alertas */}
                            {error && (<Alert.Root status="error" borderRadius="md" mt={2}>{error}</Alert.Root>)}
                            {success && (<Alert.Root status="success" borderRadius="md" mt={2}>{success}</Alert.Root>)}

                            {/* 🎨 Botón Principal: Rojo Vino UTA */}
                            <Button 
                                type="submit" 
                                bg={PRIMARY_UTA_RED} 
                                color="white" 
                                _hover={{ bg: ACCENT_UTA_RED }} 
                                size="lg" 
                                mt={4} 
                                disabled={!!success}
                            >
                                Registrarse
                            </Button>
                            
                            {/* Link para Iniciar Sesión */}
                            <Text textAlign={'center'} color={LABEL_COLOR} mt={2}>
                                ¿Ya tienes cuenta?{' '}
                                <ChakraLink asChild>
                                    <RouterLink to="/login" style={{ color: PRIMARY_UTA_RED, fontWeight: "bold" }}>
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