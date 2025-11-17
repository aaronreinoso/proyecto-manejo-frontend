import { Box, Flex, Heading, Text, VStack, useBreakpointValue } from "@chakra-ui/react";
import NavBar from "@/components/ui/NavBar";

// 🔴 COLORES INSTITUCIONALES UTA
const UTA_WINE_RED = "#800000";      // Color vino institucional (Principal)
const ACCENT_WHITE = "white";        // Blanco para texto en fondos oscuros
const TEXT_DARK_COLOR = "gray.700";  // Color de texto para fondos claros

export default function Home() {
    // --- LÓGICA DE DATOS ---
    const roleName = localStorage.getItem("roleName");
    const userEmail = localStorage.getItem("userName") || "Usuario";
    const userNameOnly = userEmail.includes("@")
        ? userEmail.split("@")[0]
        : userEmail;
    
    // Contenido dinámico
    const isAdministrator = roleName === "Administrador";
    const pageTitle = isAdministrator
        ? "Panel de Administración del Sistema"
        : "Portal de Gestión de Eventos";
    
    const welcomeMessage = isAdministrator
        ? "Puedes gestionar usuarios, eventos y sugerencias accediendo a los módulos del menú superior."
        : "Explora la oferta académica continua y envía tus sugerencias a la universidad desde el menú superior.";

    // --- RESPONSIVIDAD CHAKRA UI ---
    const heroPadding = useBreakpointValue({ base: 12, md: 20 });
    const heroTitleSize = useBreakpointValue({ base: "2xl", md: "4xl", lg: "5xl" });
    const welcomeTextSize = useBreakpointValue({ base: "md", md: "xl" });
    const instructionBoxSize = useBreakpointValue({ base: "sm", md: "md" });

    return (
        <Box minH="100vh" bg="gray.50">
            
            <NavBar />

            {/* 1. SECCIÓN PRINCIPAL (HERO) - COLOR VINO INSTITUCIONAL */}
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
                        {pageTitle}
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
                        !
                    </Text>
                </VStack>
            </Box>

            {/* 2. CONTENIDO CENTRAL (CAJA DE INSTRUCCIONES) */}
            <Flex 
                align="center" 
                justify="center" 
                mt={{ base: 8, md: 10 }}
                mb={{ base: 8, md: 10 }}
                px={4}
            >
                <Box
                    bg="white"
                    p={{ base: 6, md: 8 }}
                    borderRadius="xl"
                    boxShadow="2xl" 
                    textAlign="center"
                    maxW="650px"
                    w="100%"
                    borderTop="4px solid" 
                    borderColor={UTA_WINE_RED}
                >
                    <Heading 
                        size="lg"
                        mb={4} 
                        color={UTA_WINE_RED}
                        fontWeight="bold"
                    >
                        Instrucciones Rápidas
                    </Heading>

                    <Text 
                        fontSize={instructionBoxSize}
                        color={TEXT_DARK_COLOR}
                        lineHeight="tall"
                    >
                        {welcomeMessage}
                    </Text>
                </Box>
            </Flex>

        </Box>
    );
}