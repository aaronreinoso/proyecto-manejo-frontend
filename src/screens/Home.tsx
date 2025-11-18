import { 
    Box, 
    Flex, 
    Heading, 
    Text, 
    VStack, 
    useBreakpointValue, 
    SimpleGrid,
    Spinner,
    Center,
    Container
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import EventCard from "@/components/ui/eventCard"; 
import ClientAxios from "@/config/axios";

// 🔴 COLORES INSTITUCIONALES UTA
const UTA_WINE_RED = "#800000";
const ACCENT_WHITE = "white";
const TEXT_DARK_COLOR = "gray.700";

// Interfaz para los eventos que vienen del backend
interface Evento {
    id_evento: string;
    nombre_evento: string;
    numero_horas?: number;
    fecha_inicio: string;
    imagen_url?: string;
    estado?: string;
}

export default function Home() {
    const navigate = useNavigate();

    // --- LÓGICA DE DATOS DEL USUARIO ---
    const roleName = localStorage.getItem("roleName");
    const userId = localStorage.getItem("userId");
    const userEmail = localStorage.getItem("userName") || "Usuario";
    const userNameOnly = userEmail.includes("@")
        ? userEmail.split("@")[0]
        : userEmail;
    
    const isAdministrator = roleName === "Administrador";

    // --- ESTADOS PARA EVENTOS (SOLO USUARIO) ---
    const [eventosRecomendados, setEventosRecomendados] = useState<Evento[]>([]);
    const [loading, setLoading] = useState(false);

    // --- EFECTO DE CARGA ---
    useEffect(() => {
        // Si es administrador o no hay ID, no cargamos eventos recomendados
        if (isAdministrator || !userId) return;

        const fetchEventos = async () => {
            setLoading(true);
            try {
                // 🔹 LLAMADA AL NUEVO SERVICIO BACKEND
                // Busca eventos filtrados por la carrera/facultad del usuario
                const { data } = await ClientAxios.get(`/eventos/recomendados/${userId}`);
                setEventosRecomendados(data);
            } catch (error) {
                console.error("Error al cargar eventos recomendados:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEventos();
    }, [isAdministrator, userId]);

    // --- RESPONSIVIDAD ---
    const heroPadding = useBreakpointValue({ base: 12, md: 20 });
    const heroTitleSize = useBreakpointValue({ base: "2xl", md: "4xl", lg: "5xl" });
    const welcomeTextSize = useBreakpointValue({ base: "md", md: "xl" });
    const instructionBoxSize = useBreakpointValue({ base: "sm", md: "md" });

    return (
        <Box minH="100vh" bg="gray.50">
            
            <NavBar />

            {/* 1. HERO SECTION - BIENVENIDA */}
            <Box
                bg={UTA_WINE_RED}
                color={ACCENT_WHITE}
                py={heroPadding}
                textAlign="center"
                boxShadow="xl"
            >
                <VStack 
                    maxW="1200px" 
                    mx="auto" 
                    px={{ base: 4, lg: 8 }}
                >
                    <Heading 
                        fontSize={heroTitleSize}
                        fontWeight="extrabold"
                        letterSpacing="tight"
                    >
                        {isAdministrator ? "Panel de Administración" : "Portal de Estudiante"}
                    </Heading>

                    <Text 
                        fontSize={welcomeTextSize}
                        fontWeight="medium"
                        color="whiteAlpha.900"
                        mt={2}
                    >
                        Bienvenido, 
                        <Box as="span" color={ACCENT_WHITE} fontWeight="bold">
                            {" "}{userNameOnly}
                        </Box>
                    </Text>
                </VStack>
            </Box>

            {/* 2. CONTENIDO PRINCIPAL */}
            <Container maxW="1200px" py={10} px={4}>
                
                {isAdministrator ? (
                    /* --- VISTA DE ADMINISTRADOR (Instrucciones) --- */
                    <Flex align="center" justify="center">
                        <Box
                            bg="white"
                            p={{ base: 6, md: 8 }}
                            borderRadius="xl"
                            boxShadow="lg" 
                            textAlign="center"
                            maxW="650px"
                            w="100%"
                            borderTop="4px solid" 
                            borderColor={UTA_WINE_RED}
                        >
                            <Heading size="lg" mb={4} color={UTA_WINE_RED}>
                                Gestión del Sistema
                            </Heading>
                            <Text fontSize={instructionBoxSize} color={TEXT_DARK_COLOR}>
                                Puedes gestionar usuarios, eventos y revisar sugerencias accediendo a los módulos del menú superior.
                            </Text>
                        </Box>
                    </Flex>
                ) : (
                    /* --- VISTA DE USUARIO (Eventos Recomendados) --- */
                    <Box>
                        <Heading 
                            size="xl" 
                            mb={6} 
                            color={TEXT_DARK_COLOR}
                            borderBottom="2px solid"
                            borderColor="gray.200"
                            pb={2}
                        >
                            Eventos Recomendados para Ti
                        </Heading>
                        <Text mb={6} color="gray.600">
                            Basado en tu carrera y facultad.
                        </Text>
                        
                        {loading ? (
                            <Center py={20}>
                                <Spinner size="xl" color={UTA_WINE_RED} />
                            </Center>
                        ) : eventosRecomendados.length > 0 ? (
                            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                                {eventosRecomendados.map((evento) => (
                                    <EventCard 
                                        key={evento.id_evento}
                                        // 🔹 IMPORTANTE: Pasamos el ID para que EventCard pueda devolverlo en el onClick
                                        id={evento.id_evento}
                                        nombre={evento.nombre_evento}
                                        imagenUrl={evento.imagen_url}
                                        duracion={evento.numero_horas}
                                        estado={evento.estado}
                                        // 🔹 Al hacer click, navegamos a la vista pública usando el ID que nos devuelve la tarjeta
                                        onClick={(id) => navigate(`/ver-evento/${id}`)}
                                    />
                                ))}
                            </SimpleGrid>
                        ) : (
                            <Flex 
                                direction="column" 
                                align="center" 
                                justify="center" 
                                bg="white" 
                                p={10} 
                                borderRadius="lg"
                                boxShadow="sm"
                            >
                                <Text fontSize="lg" color="gray.500">
                                    No hay eventos disponibles para tu perfil en este momento.
                                </Text>
                            </Flex>
                        )}
                    </Box>
                )}
            </Container>
        </Box>
    );
}