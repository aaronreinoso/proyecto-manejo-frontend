import Navbar from '../components/ui/navLanding';
import Footer from '../components/ui/Footer';
import {
  Box,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  Container,
  Flex,
} from '@chakra-ui/react';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useConfig } from '../context/ConfigContext';

// Iconos SVG personalizados
const CalendarIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <rect
      x="3"
      y="6"
      width="18"
      height="15"
      rx="2"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path d="M3 10H21" stroke="currentColor" strokeWidth="2" />
    <path
      d="M7 3V6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M17 3V6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const UsersIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
    <path
      d="M2 21C2 17.134 5.134 14 9 14C12.866 14 16 17.134 16 21"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M17 10C18.657 10 20 8.657 20 7C20 5.343 18.657 4 17 4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M22 21C22 18.239 19.761 16 17 16C16.5 16 16 16.1 15.5 16.2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const CertificateIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="2"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M8 11H16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M8 15H13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="16" cy="18" r="3" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const ChartIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <path
      d="M3 3V21H21"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M7 14V17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M12 10V17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M17 7V17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const SettingsIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 1V4M12 20V23M4 12H1M23 12H20M18.36 5.64L16.24 7.76M7.76 16.24L5.64 18.36M18.36 18.36L16.24 16.24M7.76 7.76L5.64 5.64"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const SecurityIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L4 6V12C4 16.418 7.163 20.418 12 22C16.837 20.418 20 16.418 20 12V6L12 2Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M9 12L11 14L15 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Nosotros() {
  const colors = useThemeColors();
  const { config } = useConfig();

  const features = [
    {
      icon: <CalendarIcon />,
      title: 'Gestión de Eventos',
      description:
        'Crea y configura cursos, talleres, seminarios, conferencias y congresos con facilidad. Control completo sobre horarios, modalidades y requisitos.',
    },
    {
      icon: <UsersIcon />,
      title: 'Administración de Usuarios',
      description:
        'Sistema de roles y permisos que permite gestionar administradores, coordinadores y participantes de forma segura y organizada.',
    },
    {
      icon: <CertificateIcon />,
      title: 'Emisión de Certificados',
      description:
        'Generación automática de certificados digitales personalizados para los participantes que completen exitosamente los eventos.',
    },
    {
      icon: <ChartIcon />,
      title: 'Reportes y Estadísticas',
      description:
        'Visualiza métricas detalladas sobre inscripciones, asistencia, completitud y desempeño de los eventos académicos.',
    },
    {
      icon: <SettingsIcon />,
      title: 'Configuración Flexible',
      description:
        'Personaliza cada aspecto del sistema: tipos de eventos, campos personalizados, notificaciones y flujos de trabajo.',
    },
    {
      icon: <SecurityIcon />,
      title: 'Seguridad y Privacidad',
      description:
        'Autenticación robusta, encriptación de datos y cumplimiento de normativas de protección de información personal.',
    },
  ];

  return (
    <Box bg={colors.background} minH="100vh">
      <Navbar />

      {/* Hero Section */}
      <Box bg={colors.primary} color={colors.secondary} py={16} px={4} textAlign="center">
        <Container maxW="900px">
          <Heading fontSize={{ base: '3xl', md: '5xl' }} fontWeight="bold" mb={4}>
            {config?.titulo_principal || 'Sistema de Gestión Académica'}
          </Heading>
          <Text fontSize={{ base: 'md', md: 'xl' }} opacity={0.95}>
            {config?.subtitulo ||
              'Plataforma integral para la administración de eventos de formación continua'}
          </Text>
        </Container>
      </Box>

      {/* Descripción del Proyecto */}
      <Container maxW="1200px" py={16} px={4}>
        <Box
          bg="white"
          p={{ base: 8, md: 10 }}
          borderRadius="xl"
          boxShadow="0 4px 6px rgba(0,0,0,0.07)"
          mb={16}
          borderTop="4px solid"
          borderTopColor={colors.primary}
        >
          <Heading size="xl" mb={6} color={colors.primary}>
            ¿Qué es este sistema?
          </Heading>
          <VStack align="stretch" gap={4}>
            <Text color="gray.600" lineHeight="tall" fontSize="lg">
              Este es un{' '}
              <Box as="span" fontWeight="bold" color="gray.800">
                software de gestión académica
              </Box>{' '}
              diseñado específicamente para instituciones educativas que ofrecen
              programas de formación continua. La plataforma permite administrar
              de forma eficiente cursos, talleres, seminarios, conferencias y
              congresos.
            </Text>
            <Text color="gray.600" lineHeight="tall" fontSize="lg">
              El sistema facilita todo el proceso desde la creación del evento
              hasta la emisión de certificados, incluyendo inscripciones,
              control de asistencia, gestión de participantes y generación de
              reportes detallados en tiempo real.
            </Text>
            <Text color="gray.600" lineHeight="tall" fontSize="lg">
              Desarrollado con tecnologías modernas como{' '}
              <Box as="span" fontWeight="bold" color="gray.800">
                React, TypeScript, Chakra UI y Node.js
              </Box>
              , garantiza una experiencia fluida, segura y escalable tanto para
              administradores como para usuarios finales.
            </Text>

            {/* Misión y Visión configurables */}
            {(config?.mision || config?.vision) && (
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} mt={8}>
                {config?.mision && (
                  <Box
                    p={6}
                    bg={`${colors.primary}10`}
                    borderRadius="lg"
                    borderLeft="4px solid"
                    borderColor={colors.primary}
                  >
                    <Heading size="md" color={colors.primary} mb={3}>
                      📜 Misión
                    </Heading>
                    <Text color="gray.700" lineHeight="tall">
                      {config.mision}
                    </Text>
                  </Box>
                )}

                {config?.vision && (
                  <Box
                    p={6}
                    bg={`${colors.accent}10`}
                    borderRadius="lg"
                    borderLeft="4px solid"
                    borderColor={colors.accent}
                  >
                    <Heading size="md" color={colors.accent} mb={3}>
                      🎯 Visión
                    </Heading>
                    <Text color="gray.700" lineHeight="tall">
                      {config.vision}
                    </Text>
                  </Box>
                )}
              </SimpleGrid>
            )}
          </VStack>
        </Box>

        {/* Características Principales */}
        <Box mb={16}>
          <Heading size="xl" mb={10} textAlign="center" color={colors.primary}>
            Características Principales
          </Heading>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={8}>
            {features.map((feature, index) => (
              <Box
                key={index}
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="0 2px 8px rgba(0,0,0,0.06)"
                transition="all 0.3s"
                _hover={{
                  boxShadow: `0 8px 16px ${colors.primary}26`,
                  transform: 'translateY(-4px)',
                }}
                borderTop="3px solid"
                borderTopColor={colors.primary}
              >
                <Flex
                  w="60px"
                  h="60px"
                  bg={`${colors.primary}15`}
                  borderRadius="lg"
                  align="center"
                  justify="center"
                  color={colors.primary}
                  mb={4}
                >
                  {feature.icon}
                </Flex>
                <Heading size="md" mb={3} color="gray.800">
                  {feature.title}
                </Heading>
                <Text color="gray.600" lineHeight="tall">
                  {feature.description}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}