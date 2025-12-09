import ClientAxios from '@/config/axios';
import { VStack } from "@chakra-ui/react";
import {
    Box, Button, Field, Fieldset, Flex, Heading, Image, Input,
    Text, Link as ChakraLink, Alert, createListCollection, Select, Portal
} from "@chakra-ui/react";
import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AxiosError } from 'axios';
import { useColorModeValue } from "@/components/ui/color-mode";
import { useThemeColors } from '../hooks/useThemeColors';

// 🖼️ Fondo
const BACKGROUND_IMAGE_URL = '/src/img/fondoLogin.jpg';
const OVERLAY_GRADIENT = "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6))";

// NOTA: Se han eliminado las constantes PRIMARY_UTA_RED y ACCENT_UTA_RED
// para usar los colores dinámicos del tema (colors.primary y colors.accent).

// --- INTERFACES ---
interface Rol {
    id_rol: string;
    nombre_rol: string;
}

interface Facultad {
    id_facultad: string;
    nombre_facultad: string;
}

interface Carrera {
    id_carrera: string;
    nombre_carrera: string;
    facultad: Facultad;
}

const Registro = () => {
    const colors = useThemeColors();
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
    
    // Estados para lógica académica
    const [facultades, setFacultades] = useState<Facultad[]>([]);
    const [carreras, setCarreras] = useState<Carrera[]>([]);
    const [selectedFacultad, setSelectedFacultad] = useState<string[]>([]);
    const [selectedCarrera, setSelectedCarrera] = useState<string[]>([]);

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
    const headingColor = useColorModeValue(colors.primary, "white");
    const linkTextColor = useColorModeValue("gray.700", "gray.300");
    
    const dropdownBg = useColorModeValue("white", "gray.800");
    const hoverItemBg = useColorModeValue("gray.100", "gray.700");

    // ✅ CORRECCIÓN: Fondo neutral para la caja institucional.
    const institucionalBg = useColorModeValue("gray.50", "whiteAlpha.50");
    
    // ✅ Nuevo color para el fondo del ítem seleccionado en los Selects
    const selectedItemBg = useColorModeValue("gray.100", "gray.700");


    // ───────────────────────────────────────────────
    // CARGAR DATOS INICIALES
    // ───────────────────────────────────────────────

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [rolesRes, facultadesRes, carrerasRes] = await Promise.all([
                    ClientAxios.get<Rol[]>('/rol'),
                    ClientAxios.get<Facultad[]>('/facultades'),
                    ClientAxios.get<Carrera[]>('/carrera')
                ]);

                const rolUsuario = rolesRes.data.find(r => r.nombre_rol === 'Usuario');
                if (rolUsuario) {
                    setIdRolUsuario(rolUsuario.id_rol);
                } else {
                    setError("No se encontró el rol 'Usuario'.");
                }

                setFacultades(facultadesRes.data);
                setCarreras(carrerasRes.data);

            } catch (e: unknown) {
                let message = "Error al cargar datos del sistema.";
                if (e instanceof AxiosError) {
                    message = e.response?.data?.message || message;
                }
                setError(message);
            }
        };
        fetchData();
    }, []);

    // ───────────────────────────────────────────────
    // LÓGICA DE COLECCIONES (Select Chakra)
    // ───────────────────────────────────────────────

    const facultadesCollection = useMemo(() => {
        return createListCollection({
            items: facultades.map(f => ({ label: f.nombre_facultad, value: f.id_facultad }))
        });
    }, [facultades]);

    // Filtramos las carreras
    const carrerasCollection = useMemo(() => {
        const items: Array<{ label: string; value: string }> = selectedFacultad[0]
            ? carreras
                .filter(c => c.facultad.id_facultad === selectedFacultad[0])
                .map(c => ({ label: c.nombre_carrera, value: c.id_carrera }))
            : [];
        
        return createListCollection({ items });
    }, [selectedFacultad, carreras]);

    // ───────────────────────────────────────────────
    // LÓGICA DE NEGOCIO
    // ───────────────────────────────────────────────

    const isUtaEmail = useMemo(() => {
        return email.trim().toLowerCase().endsWith("@uta.edu.ec");
    }, [email]);

    useEffect(() => {
        if (!isUtaEmail) {
            setSelectedFacultad([]);
            setSelectedCarrera([]);
        }
    }, [isUtaEmail]);

    useEffect(() => {
        setSelectedCarrera([]);
    }, [selectedFacultad]);


    // ───────────────────────────────────────────────
    // 🚀 SUBMIT (LÓGICA ACTUALIZADA)
    // ───────────────────────────────────────────────

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        // 1. Validación básica de campos
        if (!nombres || !apellidos || !cedula || !email || !password || !fecha_nacimiento) {
            setError("Todos los campos básicos son obligatorios.");
            return;
        }

        let idCarreraFinal: string | null = null;

        // 2. Lógica específica para @uta.edu.ec
        if (isUtaEmail) {
            // A) VALIDACIÓN: Facultad Obligatoria
            if (selectedFacultad.length === 0) {
                setError("Al usar un correo institucional, debe seleccionar su Facultad.");
                return;
            }

            const facultadId = selectedFacultad[0];

            // B) DETERMINAR CARRERA
            if (selectedCarrera.length > 0) {
                // Caso: Usuario seleccionó una carrera específica (Estudiante)
                idCarreraFinal = selectedCarrera[0];
            } else {
                // Caso: Usuario NO seleccionó carrera -> Buscar carrera "TODO" (Docente)
                const carreraTodo = carreras.find(c => 
                    c.facultad.id_facultad === facultadId && 
                    c.nombre_carrera === "TODO"
                );

                if (carreraTodo) {
                    idCarreraFinal = carreraTodo.id_carrera;
                } else {
                    // Error de seguridad por si la BD no tiene la carrera "TODO" creada
                    setError("Error interno: No se encontró la configuración de carrera (TODO) para esta facultad.");
                    return;
                }
            }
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
                id_carrera: idCarreraFinal // Enviamos el ID calculado (Específico, TODO, o null)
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
            py={8}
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
                                    _focus={{ borderColor: colors.accent }}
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
                                    _focus={{ borderColor: colors.accent }}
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
                                    _focus={{ borderColor: colors.accent }}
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
                                    _focus={{ borderColor: colors.accent }}
                                />
                            </Field.Root>

                            {/* Correo */}
                            <Field.Root>
                                <Field.Label color={labelColor}>Correo</Field.Label>
                                <Input
                                    type="email"
                                    value={email}
                                    placeholder="ejemplo@uta.edu.ec"
                                    onChange={(e) => setEmail(e.target.value)}
                                    bg={inputBg}
                                    borderColor={inputBorder}
                                    color={inputText}
                                    _focus={{ borderColor: colors.accent }}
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
                                    _focus={{ borderColor: colors.accent }}
                                />
                            </Field.Root>

                            {/* 🎓 SECCIÓN ACADÉMICA */}
                            {isUtaEmail && (
                                <Box 
                                    p={4} 
                                    bg={institucionalBg} 
                                    borderRadius="md" 
                                    borderLeft="4px solid" 
                                    // ✅ CORRECCIÓN: Usar el color primario del tema
                                    borderColor={colors.primary} 
                                    animation="fadeIn 0.5s"
                                >
                                    {/* ✅ CORRECCIÓN: Usar el color primario del tema */}
                                    <Text fontSize="sm" fontWeight="bold" color={colors.primary} mb={3}>
                                        Información Institucional
                                    </Text>
                                    
                                    <VStack gap={4}>
                                        {/* Facultad Dropdown */}
                                        <Field.Root>
                                            <Field.Label color={labelColor} fontSize="sm">Facultad *</Field.Label>
                                            <Select.Root 
                                                collection={facultadesCollection}
                                                value={selectedFacultad}
                                                onValueChange={(e) => setSelectedFacultad(e.value)}
                                            >
                                                <Select.Trigger 
                                                    bg={inputBg}
                                                    borderColor={inputBorder}
                                                    color={inputText}
                                                    // ✅ CORRECCIÓN: Usar el color de acento del tema
                                                    _focus={{ borderColor: colors.accent, boxShadow: `0 0 0 1px ${colors.accent}` }}
                                                >
                                                    <Select.ValueText placeholder="Selecciona tu facultad" />
                                                </Select.Trigger>
                                                <Portal>
                                                    <Select.Positioner>
                                                        <Select.Content bg={dropdownBg} borderColor={inputBorder} color={inputText}>
                                                            {facultadesCollection.items.map((item) => (
                                                                <Select.Item 
                                                                    key={item.value} 
                                                                    item={item}
                                                                    _hover={{ bg: hoverItemBg }}
                                                                    // ✅ CORRECCIÓN: Usar el color primario del tema para el texto y fondo neutro para el seleccionado
                                                                    _selected={{ bg: selectedItemBg, color: colors.primary }}
                                                                >
                                                                    {item.label}
                                                                </Select.Item>
                                                            ))}
                                                        </Select.Content>
                                                    </Select.Positioner>
                                                </Portal>
                                            </Select.Root>
                                        </Field.Root>

                                        {/* Carrera Dropdown */}
                                        {selectedFacultad.length > 0 && (
                                            <Field.Root animation="fadeIn 0.5s">
                                                <Field.Label color={labelColor} fontSize="sm">Carrera (Solo Estudiantes)</Field.Label>
                                                <Select.Root 
                                                    collection={carrerasCollection}
                                                    value={selectedCarrera}
                                                    onValueChange={(e) => setSelectedCarrera(e.value)}
                                                >
                                                    <Select.Trigger 
                                                        bg={inputBg}
                                                        borderColor={inputBorder}
                                                        color={inputText}
                                                        // ✅ CORRECCIÓN: Usar el color de acento del tema
                                                        _focus={{ borderColor: colors.accent, boxShadow: `0 0 0 1px ${colors.accent}` }}
                                                    >
                                                        <Select.ValueText placeholder="Selecciona tu carrera (Opcional si eres Docente)" />
                                                    </Select.Trigger>
                                                    <Portal>
                                                        <Select.Positioner>
                                                            <Select.Content bg={dropdownBg} borderColor={inputBorder} color={inputText}>
                                                                {carrerasCollection.items.map((item) => (
                                                                    <Select.Item 
                                                                        key={item.value} 
                                                                        item={item}
                                                                        _hover={{ bg: hoverItemBg }}
                                                                        // ✅ CORRECCIÓN: Usar el color primario del tema para el texto y fondo neutro para el seleccionado
                                                                        _selected={{ bg: selectedItemBg, color: colors.primary }}
                                                                    >
                                                                        {item.label}
                                                                    </Select.Item>
                                                                ))}
                                                            </Select.Content>
                                                        </Select.Positioner>
                                                    </Portal>
                                                </Select.Root>
                                            </Field.Root>
                                        )}
                                    </VStack>
                                </Box>
                            )}

                            {/* Alertas */}
                            {error && <Alert.Root status="error">{error}</Alert.Root>}
                            {success && <Alert.Root status="success">{success}</Alert.Root>}

                            {/* Botón */}
                            <Button
                                type="submit"
                                bg={colors.primary}
                                color="white"
                                _hover={{ bg: colors.accent }}
                                size="lg"
                                mt={4}
                            >
                                Registrarse
                            </Button>

                            {/* Link */}
                            <Text textAlign={'center'} color={linkTextColor}>
                                ¿Ya tienes cuenta?{" "}
                                <ChakraLink asChild>
                                    <RouterLink to="/login" style={{ color: colors.primary }}>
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