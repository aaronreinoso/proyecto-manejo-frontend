import { 
    Box, 
    Flex, 
    Text, 
    VStack, 
    Stack, 
    Link, 
    Icon, 
    HStack,
    Image
} from "@chakra-ui/react";
import { FaUniversity } from 'react-icons/fa';
import { useColorModeValue } from "@/components/ui/color-mode";
import { useConfig } from "@/context/ConfigContext";

// ----------------------------------------------------
// 🧩 COMPONENTE FOOTER
// ----------------------------------------------------

export default function Footer() {
    const { config } = useConfig();
    
    // Colores dinámicos desde la configuración
    const footerBg = config?.color_primario || "#800000";
    const footerTextColor = config?.color_secundario || "#FFFFFF";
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
            <Stack 
                direction="column" 
                maxW="1100px" 
                mx="auto" 
                px={8} 
                gap={10}
                align="stretch"
            >

                {/* 1. SECCIÓN PRINCIPAL DE ENLACES E INFORMACIÓN */}
                <Flex 
                    direction={{ base: 'column', md: 'row' }} 
                    justifyContent="space-between" 
                    gap={{ base: 8, md: 12 }}
                >
                    {/* COLUMNA 1: Información de Contacto */}
                    <VStack align="flex-start" gap={4} maxW={{ base: '100%', md: '30%' }}>
                        {/* Logo o ícono */}
                        <HStack gap={2}>
                            {config?.logo ? (
                                <Image 
                                    src={config.logo} 
                                    alt="Logo"
                                    maxH="40px"
                                    objectFit="contain"
                                />
                            ) : (
                                <Icon as={FaUniversity} w={6} h={6} />
                            )}
                            <Text fontWeight="bold" fontSize="lg">
                                {config?.subtitulo || "Universidad Técnica de Ambato"}
                            </Text>
                        </HStack>
                      
                    </VStack>

                    {/* COLUMNA 2: Enlaces Rápidos */}
                    <Stack align="flex-start" gap={2} minW="150px">
                        <Text fontWeight="bold" mb={2}>Enlaces Rápidos</Text>
                        <FooterLink to="/">Inicio</FooterLink>
                        <FooterLink to="/nosotros">Nosotros</FooterLink>
                    </Stack>

                    {/* COLUMNA 3: Institucional */}
                    <Stack align="flex-start" gap={2} minW="150px">
                        <Text fontWeight="bold" mb={2}>Institucional</Text>
                        <FooterLink to="/nosotros">Sobre Nosotros</FooterLink>
                        <FooterLink to="/login">Portal Estudiantil</FooterLink>
                    </Stack>


                </Flex>

                {/* 2. DERECHOS DE AUTOR */}
                <Box pt={4} borderTop="1px solid" borderColor="whiteAlpha.400">
                    <Text textAlign="center" fontSize="xs" opacity={0.7}>
                        © {new Date().getFullYear()} {config?.subtitulo || "Universidad Técnica de Ambato"}. Todos los derechos reservados.
                    </Text>
                </Box>
            </Stack>
        </Box>
    );
}