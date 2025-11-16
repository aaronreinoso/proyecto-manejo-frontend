import { 
    Box, 
    Flex, 
    Text, 
    VStack, 
    Stack, 
    Link, 
    Icon, 
    HStack
} from "@chakra-ui/react";
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaUniversity } from 'react-icons/fa';
import {
useColorModeValue
} from "@/components/ui/color-mode"

// 🔴 COLORES CORPORATIVOS UTA
const PRIMARY_UTA_RED = "#800000"; 
const CLEAN_WHITE = "#FFFFFF";

// ----------------------------------------------------
// 🧩 COMPONENTE FOOTER
// ----------------------------------------------------

export default function Footer() {
    const footerBg = PRIMARY_UTA_RED;
    const footerTextColor = CLEAN_WHITE;
    const linkHoverColor = useColorModeValue('gray.300', 'whiteAlpha.700'); 

    // Componente auxiliar para las columnas de enlaces
    const FooterLink: React.FC<{ to: string, children: React.ReactNode }> = ({ to, children }) => (
        <Link 
            href={to} 
            fontSize="sm" 
            fontWeight="normal" 
            color={footerTextColor}
            _hover={{ textDecoration: 'underline', color: linkHoverColor }}
        >
            {children}
        </Link>
    );

    return (
        <Box 
            bg={footerBg} 
            color={footerTextColor} 
            mt={16} 
            py={{ base: 8, md: 10 }} 
        >
            {/* CORRECCIÓN: Usamos 'gap' en lugar de 'spacing' */}
            <Stack 
                direction="column" 
                maxW="1100px" 
                mx="auto" 
                px={8} 
                gap={10} // Reemplazado 'spacing' por 'gap'
                align="stretch"
            >

                {/* 1. SECCIÓN PRINCIPAL DE ENLACES E INFORMACIÓN */}
                <Flex 
                    direction={{ base: 'column', md: 'row' }} 
                    justifyContent="space-between" 
                    gap={{ base: 8, md: 12 }} // Usamos 'gap' aquí también
                >
                    {/* COLUMNA 1: Información de Contacto */}
                    {/* CORRECCIÓN: Usamos 'gap' en lugar de 'spacing' */}
                    <VStack align="flex-start" gap={4} maxW={{ base: '100%', md: '30%' }}>
                        <HStack gap={2}> {/* Reemplazado 'spacing' por 'gap' */}
                            <Icon as={FaUniversity} w={6} h={6} />
                            <Text fontWeight="bold" fontSize="lg">
                                Universidad Técnica de Ambato
                            </Text>
                        </HStack>
                        <Text fontSize="sm">
                            Av. de los Chasquis y Río Guayllabamba, Ambato, Ecuador.
                        </Text>
                        <Text fontSize="sm">
                            Teléfono: (03) 241-8900
                        </Text>
                    </VStack>

                    {/* COLUMNA 2: Enlaces Rápidos */}
                    <Stack align="flex-start" gap={2} minW="150px"> {/* Reemplazado 'spacing' por 'gap' */}
                        <Text fontWeight="bold" mb={2}>Enlaces Rápidos</Text>
                        <FooterLink to="/">Inicio</FooterLink>
                        <FooterLink to="/cursos">Cursos</FooterLink>
                    </Stack>

                    {/* COLUMNA 3: Institucional */}
                    <Stack align="flex-start" gap={2} minW="150px"> {/* Reemplazado 'spacing' por 'gap' */}
                        <Text fontWeight="bold" mb={2}>Institucional</Text>
                        <FooterLink to="/sobrenosotros">Sobre Nosotros</FooterLink>
                        <FooterLink to="/">Portal Estudiantil</FooterLink>
                    </Stack>

                    {/* COLUMNA 4: Síguenos */}
                    <Stack align="flex-start" gap={2} minW="150px"> {/* Reemplazado 'spacing' por 'gap' */}
                        <Text fontWeight="bold" mb={2}>Síguenos</Text>
                        <HStack gap={4}> {/* Reemplazado 'spacing' por 'gap' */}
                            <Link href="https://www.facebook.com/UniversidadTecnicadeAmbatoOficial" _hover={{ color: linkHoverColor }} aria-label="Facebook">
                                <Icon as={FaFacebookF} w={5} h={5} />
                            </Link>
                            <Link href="https://x.com/UTecnicaAmbato" _hover={{ color: linkHoverColor }} aria-label="Twitter">
                                <Icon as={FaTwitter} w={5} h={5} />
                            </Link>
                            <Link href="https://www.linkedin.com/school/universidad-tecnica-de-ambato/" _hover={{ color: linkHoverColor }} aria-label="LinkedIn">
                                <Icon as={FaLinkedinIn} w={5} h={5} />
                            </Link>
                        </HStack>
                    </Stack>
                </Flex>

                {/* 2. DERECHOS DE AUTOR */}
                <Box pt={4} borderTop="1px solid" borderColor="whiteAlpha.400">
                    <Text textAlign="center" fontSize="xs" opacity={0.7}>
                        © 2024 Universidad Técnica de Ambato. Todos los derechos reservados.
                    </Text>
                </Box>
            </Stack>
        </Box>
    );
}