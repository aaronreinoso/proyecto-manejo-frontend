import ClientAxios from '@/config/axios';
import { VStack } from "@chakra-ui/react";
import {
    Box, Button, Field, Fieldset, Flex, Heading, Image, Input,
    Text, Link as ChakraLink, Alert
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AxiosError } from 'axios';
import { useColorModeValue } from "@/components/ui/color-mode";

// 🔴 COLORES UTA
const PRIMARY_UTA_RED = "#800000";
const ACCENT_UTA_RED = "#cc0000";
const UTA_DARK_BLUE = "#0C2B5B";

// 🖼️ Fondo
const BACKGROUND_IMAGE_URL = '/src/img/fondoLogin.jpg';
const OVERLAY_GRADIENT = "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6))";

interface Rol {
    id_rol: string;
    nombre_rol: string;
}

const Registro = () => {

    const navigate = useNavigate();

    // ───────────────────────────────────────────────
    // ESTADOS
    // ───────────────────────────────────────────────

    const [nombres, setNombres] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [cedula, setCedula] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fecha_nacimiento, setFechaNacimiento] = useState("");

    const [id_rol_usuario, setIdRolUsuario] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // ───────────────────────────────────────────────
    // 🎨 COLORES ADAPTATIVOS
    // ───────────────────────────────────────────────

    const cardBg = useColorModeValue("#FFFFFF", "gray.800");
    const labelColor = useColorModeValue("gray.700", "gray.200");
    const inputBg = useColorModeValue("white", "gray.700");
    const inputBorder = useColorModeValue("gray.300", "gray.600");
    const inputText = useColorModeValue("gray.800", "white");
    const headingColor = useColorModeValue(UTA_DARK_BLUE, "white");
    const linkTextColor = useColorModeValue("gray.700", "gray.300");

    // ───────────────────────────────────────────────
    // CARGAR ROL 'Usuario'
    // ───────────────────────────────────────────────

    useEffect(() => {
        const fetchRolUsuario = async () => {
            try {
                const { data } = await ClientAxios.get<Rol[]>('/rol');
                const rolUsuario = data.find(r => r.nombre_rol === 'Usuario');

                if (rolUsuario) {
                    setIdRolUsuario(rolUsuario.id_rol);
                } else {
                    setError("No se encontró el rol 'Usuario'.");
                }

            } catch (e: unknown) {
                let message = "Error al obtener rol de usuario.";
                if (e instanceof AxiosError) {
                    message = e.response?.data?.message || message;
                }
                setError(message);
            }
        };
        fetchRolUsuario();
    }, []);

    // ───────────────────────────────────────────────
    // REGISTRO
    // ───────────────────────────────────────────────

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!nombres || !apellidos || !cedula || !email || !password || !fecha_nacimiento) {
            setError("Todos los campos son obligatorios.");
            return;
        }

        try {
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

            setSuccess("¡Registro exitoso! Serás redirigido.");
            setTimeout(() => navigate("/login"), 3000);

        } catch (err: unknown) {
            let message = "Error al registrarse.";
            if (err instanceof AxiosError) {
                message = err.response?.data?.message || message;
            }
            setError(message);
        }
    };

    // ───────────────────────────────────────────────
    // RENDER
    // ───────────────────────────────────────────────

    return (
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
            <Box
                p={12}
                borderRadius="2xl"
                boxShadow="dark-lg"
                bg={cardBg}
                w={{ base: "90%", md: "500px" }}
                maxW="95%"
            >
                <Heading as="h2" size="xl" mb={4} textAlign="center" color={headingColor}>
                    GESTOR DE EVENTOS
                </Heading>

                <Image
                    src="/src/img/logoUta.png"
                    boxSize="100px"
                    objectFit="cover"
                    mx="auto"
                    mb={4}
                />

                <Heading as="h3" size="lg" mb={8} textAlign="center" color={headingColor}>
                    Crear Cuenta
                </Heading>

                <form onSubmit={handleSubmit}>
                    <Fieldset.Root>
                        <VStack gap={4} align="stretch">

                            {/* Nombres */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Nombres</Field.Label>
                                <Input
                                    type="text"
                                    value={nombres}
                                    onChange={(e) => setNombres(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Apellidos */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Apellidos</Field.Label>
                                <Input
                                    type="text"
                                    value={apellidos}
                                    onChange={(e) => setApellidos(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Cedula */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Cédula</Field.Label>
                                <Input
                                    type="text"
                                    maxLength={10}
                                    value={cedula}
                                    onChange={(e) => setCedula(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Fecha nacimiento */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Fecha de Nacimiento</Field.Label>
                                <Input
                                    type="date"
                                    value={fecha_nacimiento}
                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Correo */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Correo</Field.Label>
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Password */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Contraseña</Field.Label>
                                <Input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: ACCENT_UTA_RED }}
                                />
                            </Field.Root>

                            {/* Alertas */}
                            {error && <Alert.Root status="error">{error}</Alert.Root>}
                            {success && <Alert.Root status="success">{success}</Alert.Root>}

                            {/* Botón */}
                            <Button
                                type="submit"
                                bg={PRIMARY_UTA_RED}
                                color="white"
                                _hover={{ bg: ACCENT_UTA_RED }}
                                size="lg"
                                mt={4}
                            >
                                Registrarse
                            </Button>

                            {/* Link */}
                            <Text textAlign={'center'} color={linkTextColor}>
                                ¿Ya tienes cuenta?{" "}
                                <ChakraLink asChild>
                                    <RouterLink to="/login" style={{ color: PRIMARY_UTA_RED }}>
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
