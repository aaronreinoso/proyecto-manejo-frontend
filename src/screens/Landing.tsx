import Navbar from "../components/ui/navLanding";
import Footer from "../components/ui/Footer";
import {
    Box,
    Heading,
    SimpleGrid,
    Text,
    VStack,
    Icon,
    HStack,
    Button,
    Spinner,
    Center
} from "@chakra-ui/react";
import {
    FaGraduationCap,
    FaAward,
    FaGlobe,
    FaSearch
} from 'react-icons/fa';
import { useNavigate } from "react-router-dom";
import { useColorModeValue } from "@/components/ui/color-mode"
import EventCard from "@/components/ui/eventCard";
import ClientAxios from "@/config/axios";
import { useEffect, useState, useRef } from "react";

// 🔴 COLORES Y FONDO UTA
const PRIMARY_UTA_RED = "#800000";
const ACCENT_UTA_RED = "#cc0000";
const DARK_TEXT_UTA = "#555555";
//const UTA_DARK_BLUE = "#0C2B5B"; // Color azul marino para el fondo del portal

// 🖼️ Configuración de la imagen de fondo (Asegúrate de que esta ruta exista)
const BACKGROUND_IMAGE_URL = '/src/img/FISEI.jpg';
const OVERLAY_GRADIENT = "linear-gradient(to bottom, rgba(77, 8, 8, 0.8), rgba(52, 6, 6, 0.95))"; // Degradado azul oscuro

interface Evento {
    id_evento: string;
    nombre_evento: string;
    numero_horas?: number;
    estado?: string;
    imagen_url?: string;
}

interface FeatureBlockProps {
    icon: React.ElementType;
    title: string;
    description: string;
    cardBg: string;
    cardTextColor: string;
}

const FeatureBlock: React.FC<FeatureBlockProps> = ({ icon, title, description, cardBg, cardTextColor }) => (
    <VStack
        w={{ base: '100%', md: '33.33%' }}
        bg={cardBg}
        p={8}
        align="flex-start"
        gap={2}
        textAlign="left"
        borderLeft={useColorModeValue('none', '1px solid')}
        borderColor={useColorModeValue('transparent', 'gray.700')}
        transition="all 0.3s ease-in-out"
        _hover={{
            bg: useColorModeValue('gray.50', 'gray.700')
        }}
    >
        <Icon as={icon} w={6} h={6} color={ACCENT_UTA_RED} mb={2} />
        <Heading size="sm" fontWeight="bold" color={PRIMARY_UTA_RED}>
            {title}
        </Heading>
        <Text fontSize="xs" color={cardTextColor}>
            {description}
        </Text>
    </VStack>
);

export default function Landing() {
    const navigate = useNavigate();

    const bodyBg = useColorModeValue('gray.50', 'gray.900');
    const cardBg = useColorModeValue('white', 'gray.800');
    const textColor = useColorModeValue(DARK_TEXT_UTA, 'whiteAlpha.900');
    const separatorBorder = useColorModeValue('gray.200', 'gray.700');
    const [eventosCargados, setEventosCargados] = useState<Evento[]>([]);
    const [loading, setLoading] = useState(true);
const cursosRef = useRef<HTMLDivElement>(null);

const handleScrollToCursos = () => {
        cursosRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    
    useEffect(() => {
        const fetchEventos = async () => {
            try {
                setLoading(true);
                // Llama al endpoint de eventos publicados
                const { data } = await ClientAxios.get('/eventos/publicados');
                setEventosCargados(data);
            } catch (error) {
                console.error("Error al cargar eventos publicados:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEventos();
    }, []);

    return (
        <Box bg={bodyBg} minH="100vh">
            <Navbar />
            <Box
                backgroundImage={`${OVERLAY_GRADIENT}, url(${BACKGROUND_IMAGE_URL})`}
                backgroundSize="cover"
                backgroundPosition="center"
                boxShadow="lg"
                pt={{ base: 16, md: 24 }}
                pb={{ base: 12, md: 20 }}
                textAlign="center"
                mb={0}
            >
                <VStack
                    gap={5}
                    maxW="1100px"
                    mx="auto"
                    px={4}
                    color="white"
                >
                    <Icon as={FaGraduationCap} w={10} h={10} color="white" />

                    <Heading
                        fontSize={{ base: "3xl", md: "5xl" }}
                        fontWeight="extrabold"
                        color="white"
                        maxW="800px"
                        lineHeight="normal"
                    >
                        Portal Académico – Formación Continua UTA
                    </Heading>
                    <Text
                        fontSize={{ base: "md", md: "xl" }}
                        maxW="700px"
                        color="gray.200"
                        mb={8}
                    >
                        Potencia tu desarrollo profesional con nuestra oferta de cursos y certificaciones diseñados para el éxito en el mundo actual.
                    </Text>

                    <HStack>
                        <Button
                            bg="white"
                            color={PRIMARY_UTA_RED}
                            fontWeight="bold"
                            size="lg"
                            _hover={{ bg: 'gray.100' }}
                            onClick={handleScrollToCursos}
                        >
                            Ver Cursos Disponibles
                        </Button>
                        <Button
                            variant="outline"
                            border="2px solid white"
                            color="white"
                            fontWeight="bold"
                            size="lg"
                            _hover={{
                                bg: ACCENT_UTA_RED,
                            }}
                            onClick={() => navigate("/login")}
                        >
                            Inscribirme Ahora
                        </Button>
                    </HStack>
                </VStack>
            </Box>

            <HStack
                maxW="1100px"
                mx="auto"
                gap={0}
                align="stretch"
                my={16}
                boxShadow={useColorModeValue('lg', 'dark-lg')}
                borderRadius="lg"
                overflow="hidden"
                border="1px solid"
                borderColor={separatorBorder}
            >
                <FeatureBlock
                    icon={FaAward}
                    title="Certificación Oficial"
                    description="Obtén certificados con validez universitaria que impulsarán tu perfil profesional."
                    cardBg={cardBg}
                    cardTextColor={textColor}
                />
                <FeatureBlock
                    icon={FaGlobe}
                    title="Acceso Global 24/7"
                    description="Aprende a tu propio ritmo desde cualquier lugar del mundo con acceso completo a nuestra plataforma."
                    cardBg={cardBg}
                    cardTextColor={textColor}
                />
                <FeatureBlock
                    icon={FaSearch}
                    title="Aprendizaje Práctico"
                    description="Desarrolla habilidades aplicables al mercado laboral a través de proyectos y talleres reales."
                    cardBg={cardBg}
                    cardTextColor={textColor}
                />
            </HStack>

            <Box ref={cursosRef} maxW="1100px" mx="auto" p={8} mb={10}>

                <Heading
                    mb={12}
                    color={useColorModeValue(PRIMARY_UTA_RED, ACCENT_UTA_RED)}
                    fontSize={{ base: "2xl", md: "3xl" }}
                    borderBottom="3px solid"
                    borderColor={ACCENT_UTA_RED}
                    pb={3}
                    textAlign="center"
                    fontWeight="bold"
                >
                    Nuestros Cursos Destacados
                </Heading>
                {loading ? (
                    <Center py={10}>
                        <Spinner size="xl" color={PRIMARY_UTA_RED} />
                    </Center>
                ) : (
                    <SimpleGrid
                        columns={{ base: 1, md: 2, lg: 3 }}
                        gap={10}
                        p={4}
                    >
                        {eventosCargados.length > 0 ? (
                            eventosCargados.map(evento => (
                                <EventCard
                                    key={evento.id_evento}
                                    nombre={evento.nombre_evento}
                                    imagenUrl={evento.imagen_url}
                                    duracion={evento.numero_horas}
                                    estado={evento.estado}
                                    onClick={() => navigate(`/login`)} // Navega al login
                                />
                            ))
                        ) : (
                            <Text textAlign="center" color={textColor} gridColumn="span 3">
                                No hay eventos publicados por el momento.
                            </Text>
                        )}
                    </SimpleGrid>
                )}
            </Box>

            <Footer />

        </Box>
    );
}