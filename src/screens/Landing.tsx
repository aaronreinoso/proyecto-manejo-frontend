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
    Center,
    Image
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
import { useConfig } from "../context/ConfigContext";

// 🖼️ Configuración de la imagen de fondo
const BACKGROUND_IMAGE_URL = '/src/img/FISEI.jpg';

interface Evento {
    id_evento: string;
    nombre_evento: string;
    numero_horas?: number;
    estado?: string;
    imagen_url?: string;
    destacado: boolean;
}

interface FeatureBlockProps {
    icon: React.ElementType;
    title: string;
    description: string;
    accentColor: string;
}

const FeatureBlock: React.FC<FeatureBlockProps> = ({ 
    icon, 
    title, 
    description, 
    accentColor
}) => {
    const cardBg = useColorModeValue('white', 'gray.800');
    const cardTextColor = useColorModeValue('#555555', 'whiteAlpha.900');
    const featureBorderColor = useColorModeValue('transparent', 'gray.700');
    const featureHoverBg = useColorModeValue('gray.50', 'gray.700');

    return (
        <VStack
            w={{ base: '100%', md: '33.33%' }}
            bg={cardBg}
            p={8}
            align="flex-start"
            gap={2}
            textAlign="left"
            borderLeft="1px solid"
            borderColor={featureBorderColor}
            transition="all 0.3s ease-in-out"
            _hover={{
                bg: featureHoverBg
            }}
        >
            <Icon as={icon} w={6} h={6} color={accentColor} mb={2} />
            <Heading size="sm" fontWeight="bold" color={accentColor}>
                {title}
            </Heading>
            <Text fontSize="xs" color={cardTextColor}>
                {description}
            </Text>
        </VStack>
    );
};

export default function Landing() {
    const navigate = useNavigate();
    const { config, loading: configLoading } = useConfig();

    // Colores dinámicos desde la configuración
    const primaryColor = config?.color_primario || "#800000";
    const accentColor = config?.color_acento || "#cc0000";
    const backgroundColor = config?.color_fondo || "gray.50";

    // Color mode values - Patrón de Chakra UI - TODOS los hooks al inicio
    const bodyBg = useColorModeValue(backgroundColor, 'gray.900');
    const textColor = useColorModeValue('#555555', 'whiteAlpha.900');
    const separatorBorder = useColorModeValue('gray.200', 'gray.700');
    const featureBoxShadow = useColorModeValue('lg', 'dark-lg');
    const misionBg = useColorModeValue('white', 'gray.800');
    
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
                const { data } = await ClientAxios.get('/eventos/destacados');
                setEventosCargados(data);
            } catch (error) {
                console.error("Error al cargar eventos publicados:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEventos();
    }, []);

    if (configLoading) {
        return (
            <Center minH="100vh">
                <Spinner size="xl" color={primaryColor} />
            </Center>
        );
    }

    return (
        <Box bg={bodyBg} minH="100vh">
            <Navbar />
            
            {/* Hero Section con overlay dinámico */}
            <Box
                position="relative"
                backgroundImage={config?.logo ? 'none' : `url(${BACKGROUND_IMAGE_URL})`}
                backgroundColor={config?.logo ? primaryColor : 'transparent'}
                backgroundSize="cover"
                backgroundPosition="center"
                boxShadow="lg"
                pt={{ base: 16, md: 24 }}
                pb={{ base: 12, md: 20 }}
                textAlign="center"
                mb={0}
                _before={config?.logo ? undefined : {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: `linear-gradient(to bottom, ${primaryColor}CC, ${primaryColor}F0)`,
                    zIndex: 1
                }}
            >
                <VStack
                    position="relative"
                    zIndex={2}
                    gap={5}
                    maxW="1100px"
                    mx="auto"
                    px={4}
                    color="white"
                >
                    {/* Logo o ícono */}
                    {config?.logo ? (
                        <Image
                            src={config.logo}
                            alt="Logo"
                            maxH="120px"
                            maxW="400px"
                            objectFit="contain"
                            mb={4}
                        />
                    ) : (
                        <Icon as={FaGraduationCap} w={10} h={10} color="white" />
                    )}

                    <Heading
                        fontSize={{ base: "3xl", md: "5xl" }}
                        fontWeight="extrabold"
                        color="white"
                        maxW="800px"
                        lineHeight="normal"
                    >
                        {config?.titulo_principal || "Portal Académico – Formación Continua UTA"}
                    </Heading>
                    
                    <Text
                        fontSize={{ base: "md", md: "xl" }}
                        maxW="700px"
                        color="gray.200"
                        mb={4}
                    >
                        {config?.subtitulo || "Universidad Técnica de Ambato"}
                    </Text>

                    <Text
                        fontSize={{ base: "sm", md: "lg" }}
                        maxW="700px"
                        color="whiteAlpha.900"
                        mb={8}
                    >
                        {config?.texto_bienvenida || "Potencia tu desarrollo profesional con nuestra oferta de cursos y certificaciones."}
                    </Text>

                    <HStack>
                        <Button
                            bg="white"
                            color={primaryColor}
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
                                bg: accentColor,
                            }}
                            onClick={() => navigate("/login")}
                        >
                            Inscribirme Ahora
                        </Button>
                    </HStack>
                </VStack>
            </Box>

            {/* Feature Blocks */}
            <HStack
                maxW="1100px"
                mx="auto"
                gap={0}
                align="stretch"
                my={16}
                boxShadow={featureBoxShadow}
                borderRadius="lg"
                overflow="hidden"
                border="1px solid"
                borderColor={separatorBorder}
            >
                <FeatureBlock
                    icon={FaAward}
                    title="Certificación Oficial"
                    description="Obtén certificados con validez universitaria que impulsarán tu perfil profesional."
                    accentColor={accentColor}
                />
                <FeatureBlock
                    icon={FaGlobe}
                    title="Acceso Global 24/7"
                    description="Aprende a tu propio ritmo desde cualquier lugar del mundo con acceso completo a nuestra plataforma."
                    accentColor={accentColor}
                />
                <FeatureBlock
                    icon={FaSearch}
                    title="Aprendizaje Práctico"
                    description="Desarrolla habilidades aplicables al mercado laboral a través de proyectos y talleres reales."
                    accentColor={accentColor}
                />
            </HStack>

            {/* Cursos Destacados */}
            <Box ref={cursosRef} maxW="1100px" mx="auto" p={8} mb={10}>
                <Heading
                    mb={12}
                    color={primaryColor}
                    fontSize={{ base: "2xl", md: "3xl" }}
                    borderBottom="3px solid"
                    borderColor={accentColor}
                    pb={3}
                    textAlign="center"
                    fontWeight="bold"
                >
                    Nuestros Cursos Destacados
                </Heading>
                
                {loading ? (
                    <Center py={10}>
                        <Spinner size="xl" color={primaryColor} />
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
                                    id={evento.id_evento}
                                    nombre={evento.nombre_evento}
                                    imagenUrl={evento.imagen_url||'/src/img/FISEI.jpg'}
                                    duracion={evento.numero_horas}
                                    estado={evento.estado}
                                    onClick={() => navigate(`/login`)}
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

            {/* Misión y Visión */}
            {(config?.mision || config?.vision) && (
                <Box bg={misionBg} py={16} px={4}>
                    <VStack maxW="1100px" mx="auto" gap={10}>
                        {config.mision && (
                            <Box textAlign="center">
                                <Heading size="lg" color={primaryColor} mb={4}>
                                    Misión
                                </Heading>
                                <Text fontSize="lg" color={textColor} maxW="800px">
                                    {config.mision}
                                </Text>
                            </Box>
                        )}
                        {config.vision && (
                            <Box textAlign="center">
                                <Heading size="lg" color={primaryColor} mb={4}>
                                    Visión
                                </Heading>
                                <Text fontSize="lg" color={textColor} maxW="800px">
                                    {config.vision}
                                </Text>
                            </Box>
                        )}
                    </VStack>
                </Box>
            )}

            <Footer />
        </Box>
    );
}