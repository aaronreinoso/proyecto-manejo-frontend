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
    Button
} from "@chakra-ui/react"; 
import { 
    FaGraduationCap, 
    FaChalkboardTeacher, 
    FaLightbulb, 
    FaBookOpen, 
    FaAward, 
    FaGlobe, 
    FaSearch 
} from 'react-icons/fa'; 
import { useNavigate } from "react-router-dom"; 
import {
    useColorModeValue
} from "@/components/ui/color-mode"

// 🔴 COLORES Y FONDO UTA
const PRIMARY_UTA_RED = "#800000"; 
const ACCENT_UTA_RED = "#cc0000"; 
const DARK_TEXT_UTA = "#555555"; 
//const UTA_DARK_BLUE = "#0C2B5B"; // Color azul marino para el fondo del portal

// 🖼️ Configuración de la imagen de fondo (Asegúrate de que esta ruta exista)
const BACKGROUND_IMAGE_URL = '/src/img/FISEI.jpg'; 
const OVERLAY_GRADIENT = "linear-gradient(to bottom, rgba(77, 8, 8, 0.8), rgba(52, 6, 6, 0.95))"; // Degradado azul oscuro

interface Evento {
    id: number;
    titulo: string;
    descripcion: string;
    icon: React.ElementType; 
}

const eventos: Evento[] = [
    { id: 1, titulo: "Curso de React Avanzado", descripcion: "Aprende el estado global con Redux y Context API.", icon: FaLightbulb },
    { id: 2, titulo: "Taller de Node.js", descripcion: "Construye APIs RESTful y microservicios escalables.", icon: FaChalkboardTeacher },
    { id: 3, titulo: "Seminario de UX/UI", descripcion: "Diseña interfaces centradas en el usuario con Figma.", icon: FaBookOpen }
];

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

    return (
        <Box bg={bodyBg} minH="100vh"> 
            <Navbar /> 

            {/* 🖼️ SECCIÓN PRINCIPAL CON IMAGEN DE FONDO */}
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
                            onClick={() => navigate("/cursos")} 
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

            <Box maxW="1100px" mx="auto" p={8} mb={10}>
                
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
                
                <SimpleGrid 
                    columns={{ base: 1, md: 2, lg: 3 }} 
                    gap={10} 
                    p={4}
                >
                    {eventos.map(ev => (
                        <Box 
                            key={ev.id} 
                            p={6} 
                            bg={cardBg} 
                            borderRadius="lg" 
                            borderLeft="4px solid" 
                            borderColor={ACCENT_UTA_RED} 
                            transition="all 0.3s ease-in-out" 
                            _hover={{ 
                                transform: "translateY(-4px)",
                                cursor: "pointer",
                                borderColor: PRIMARY_UTA_RED 
                            }}
                        >
                            <VStack align="flex-start" gap={3}> 
                                <Icon as={ev.icon} w={6} h={6} color={ACCENT_UTA_RED} /> 
                                <Text 
                                    fontWeight="extrabold" 
                                    fontSize="lg" 
                                    color={textColor} 
                                >
                                    {ev.titulo}
                                </Text>
                                <Text 
                                    color={textColor} 
                                    opacity={0.8}
                                    fontSize="sm" 
                                    lineHeight="tall" 
                                >
                                    {ev.descripcion}
                                </Text>
                            </VStack>
                        </Box>
                    ))}
                </SimpleGrid>
            </Box>
            
            <Footer /> 

        </Box>
    );
}