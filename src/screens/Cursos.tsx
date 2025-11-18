import Navbar from "../components/ui/navLanding";
import Footer from "../components/ui/Footer";
import { 
    Box, 
    Heading, 
    SimpleGrid, 
    Text, 
    VStack,
    HStack,
    Button,
    Input,
    Tag
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import {
  useColorModeValue
} from "@/components/ui/color-mode"

// Colores institucionales FIJOS (no cambian con el tema)
const UniversityColors = {
    wine: "#800000",
    darkWine: "#600000",
    lightWine: "#F5E6E8",
};

interface Curso {
    id: number;
    titulo: string;
    descripcion: string;
    categoria: string;
    duracion: string;
    modalidad: string;
    nivel: string;
}

const cursos: Curso[] = [
    {
        id: 1,
        titulo: "Curso de React Avanzado",
        descripcion: "Aprende el estado global con Redux y Context API. Domina los hooks avanzados y optimización de rendimiento.",
        categoria: "Desarrollo Web",
        duracion: "40 horas",
        modalidad: "Virtual",
        nivel: "Avanzado"
    },
    {
        id: 2,
        titulo: "Taller de Node.js",
        descripcion: "Construye APIs RESTful y microservicios escalables. Aprende Express, MongoDB y arquitectura de backend.",
        categoria: "Backend",
        duracion: "35 horas",
        modalidad: "Presencial",
        nivel: "Intermedio"
    },
    {
        id: 3,
        titulo: "Seminario de UX/UI",
        descripcion: "Diseña interfaces centradas en el usuario con Figma. Aprende principios de diseño y prototipado.",
        categoria: "Diseño",
        duracion: "30 horas",
        modalidad: "Híbrido",
        nivel: "Básico"
    },
    {
        id: 4,
        titulo: "Python para Data Science",
        descripcion: "Análisis de datos con Pandas, NumPy y visualización con Matplotlib. Introducción al Machine Learning.",
        categoria: "Ciencia de Datos",
        duracion: "45 horas",
        modalidad: "Virtual",
        nivel: "Intermedio"
    },
    {
        id: 5,
        titulo: "Desarrollo de Apps Móviles",
        descripcion: "Crea aplicaciones móviles con React Native. Aprende navegación, APIs y publicación en stores.",
        categoria: "Móvil",
        duracion: "50 horas",
        modalidad: "Virtual",
        nivel: "Intermedio"
    },
    {
        id: 6,
        titulo: "Ciberseguridad Esencial",
        descripcion: "Fundamentos de seguridad informática, ethical hacking y protección de sistemas empresariales.",
        categoria: "Seguridad",
        duracion: "40 horas",
        modalidad: "Presencial",
        nivel: "Avanzado"
    }
];

export default function Cursos() {
    const navigate = useNavigate();

    // 🎨 COLORES ADAPTATIVOS SEGÚN EL TEMA
    const bgColor = useColorModeValue("#F8F9FA", "gray.900");
    const cardBg = useColorModeValue("white", "gray.800");
    const textPrimary = useColorModeValue("gray.900", "white");
    const textSecondary = useColorModeValue("#64748B", "gray.400");
    const borderColor = useColorModeValue("gray.200", "gray.700");
    const inputBg = useColorModeValue("white", "gray.700");
    const hoverBorderColor = useColorModeValue(UniversityColors.wine, UniversityColors.lightWine);

    return (
        <Box bg={bgColor} minH="100vh">
            <Navbar />

            {/* Hero Section - SIEMPRE VINO */}
            <Box
                bg={UniversityColors.wine}
                color="white"
                py={16}
                px={4}
                textAlign="center"
            >
                <VStack gap={4} maxW="900px" mx="auto">
                    <Heading 
                        fontSize={{ base: "3xl", md: "5xl" }}
                        fontWeight="bold"
                    >
                        Catálogo de Cursos
                    </Heading>
                    <Text fontSize={{ base: "md", md: "xl" }} opacity={0.95}>
                        Descubre nuestra oferta académica diseñada para impulsar tu carrera profesional
                    </Text>
                </VStack>
            </Box>

            {/* Filtros y Búsqueda */}
            <Box maxW="1200px" mx="auto" px={4} py={8}>
                <HStack mb={8} gap={4} flexWrap="wrap">
                    <Input
                        placeholder="Buscar cursos..."
                        bg={inputBg}
                        color={textPrimary}
                        size="lg"
                        flex="1"
                        minW="250px"
                        borderColor={borderColor}
                        _placeholder={{ color: textSecondary }}
                        _hover={{ borderColor: UniversityColors.wine }}
                        _focus={{ 
                            borderColor: UniversityColors.wine,
                            boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                        }}
                    />
                    <Button
                        bg={UniversityColors.wine}
                        color="white"
                        size="lg"
                        _hover={{ bg: UniversityColors.darkWine }}
                    >
                        Buscar
                    </Button>
                </HStack>

                {/* Grid de Cursos */}
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                    {cursos.map((curso) => (
                        <Box
                            key={curso.id}
                            bg={cardBg}
                            p={6}
                            borderRadius="xl"
                            boxShadow="0 4px 6px rgba(0,0,0,0.07)"
                            border="1px solid"
                            borderColor={borderColor}
                            transition="all 0.3s"
                            _hover={{
                                transform: "translateY(-4px)",
                                boxShadow: "0 8px 12px rgba(0,0,0,0.15)",
                                borderColor: hoverBorderColor
                            }}
                        >
                            <VStack align="stretch" gap={4}>
                                <Box>
                                    <HStack mb={3}>
                                        <Tag.Root
                                            size="sm"
                                            bg={UniversityColors.lightWine}
                                            color={UniversityColors.wine}
                                        >
                                            <Tag.Label fontWeight="600">
                                                {curso.categoria}
                                            </Tag.Label>
                                        </Tag.Root>
                                        <Tag.Root
                                            size="sm"
                                            colorPalette={
                                                curso.nivel === "Básico" ? "green" :
                                                curso.nivel === "Intermedio" ? "blue" : "red"
                                            }
                                        >
                                            <Tag.Label fontWeight="600">
                                                {curso.nivel}
                                            </Tag.Label>
                                        </Tag.Root>
                                    </HStack>

                                    <Heading 
                                        size="md" 
                                        mb={2}
                                        color={textPrimary}
                                    >
                                        {curso.titulo}
                                    </Heading>
                                    
                                    <Text 
                                        fontSize="sm" 
                                        color={textSecondary}
                                        mb={4}
                                    >
                                        {curso.descripcion}
                                    </Text>
                                </Box>

                                <Box>
                                    <HStack justify="space-between" mb={3} fontSize="sm">
                                        <Text color={textSecondary}>
                                            <Box as="span" fontWeight="bold" color={textPrimary}>Duración:</Box> {curso.duracion}
                                        </Text>
                                        <Text color={textSecondary} fontWeight="bold">
                                            {curso.modalidad}
                                        </Text>
                                    </HStack>

                                    <Button
                                        w="full"
                                        bg={UniversityColors.wine}
                                        color="white"
                                        _hover={{ bg: UniversityColors.darkWine }}
                                        onClick={() => navigate("/login")}
                                        fontWeight="600"
                                    >
                                        Ver Detalles
                                    </Button>
                                </Box>
                            </VStack>
                        </Box>
                    ))}
                </SimpleGrid>
            </Box>

            <Footer />
        </Box>
    );
}