import { Box, Button, Flex, Heading, Text } from '@chakra-ui/react';
import { ProfileIcon } from '@/components/ui/icons';
import { useNavigate } from 'react-router-dom';
import { useColorModeValue } from '@/components/ui/color-mode';
import TopActionButton from '@/components/ui/TopActionButton';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useConfig } from "@/context/ConfigContext";

const NavBarResponsable = () => {
  const userEmail = localStorage.getItem('userName') || 'Responsable';
  const userNameOnly =
    userEmail.split('@')[0].charAt(0).toUpperCase() +
    userEmail.split('@')[0].slice(1);
    
  const navigate = useNavigate();
  const colors = useThemeColors();
  const { config } = useConfig();

  const navBg = useColorModeValue('white', 'gray.800');
  const currentPath = window.location.pathname;

  const handleCerrarSesion = () => {
    localStorage.clear();
    navigate('/');
  };

  // 🟢 MENÚ ESPECÍFICO PARA RESPONSABLE
  const menuItems = [
    {
      path: '/Home',
      label: 'Inicio',
    },
    {
      path: '/GestionEventos', // 🔹 Agregado exclusivo para Responsable
      label: 'Gestión Eventos',
    },
    {
      path: '/EventosUsuario',
      label: 'Mis Eventos',
    },
    {
      path: '/Sugerencias',
      label: 'Sugerencias',
    },
  ];

  // Función auxiliar para iniciales
  const getInitials = (name: string) => {
    return name
      .split(/\s+/)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Box
      bg={navBg}
      borderBottom="2px solid"
      borderColor="gray.200"
      boxShadow="0 6px 20px rgba(225, 217, 217, 0.1)"
      position="sticky"
      top={0}
      zIndex={1000}
    >
      {/* ===================== ENCABEZADO PRINCIPAL ===================== */}
      <Box
        bg={`linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`}
        py={5}
        px={{ base: 4, md: 6 }}
      >
        <Flex maxW="1400px" mx="auto" justify="space-between" align="center" gap={4}>
          <Flex align="center" gap={{ base: 3, md: 6 }}>
            <Box
              bg={colors.secondary}
              color={colors.primary}
              borderRadius="full"
              w={{ base: '45px', md: '55px' }}
              h={{ base: '45px', md: '55px' }}
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontWeight="bold"
              fontSize={{ base: 'lg', md: 'xl' }}
              boxShadow="0 4px 12px rgba(0, 0, 0, 0.2)"
              border="3px solid"
              borderColor={colors.primaryLight}
            >
              {getInitials(userNameOnly)}
            </Box>

            <Flex direction="column" gap={0}>
              <Text
                fontSize={{ base: 'xs', md: 'sm' }}
                color={colors.secondary}
                opacity={0.85}
                fontWeight="medium"
                letterSpacing="widest"
                textTransform="uppercase"
              >
                {config?.texto_bienvenida || 'Panel de Responsable'}
              </Text>
              <Heading
                size={{ base: 'lg', md: 'xl' }}
                color={colors.secondary}
                letterSpacing="-0.5px"
                fontWeight="700"
                lineHeight="short"
              >
                {userNameOnly}
              </Heading>
            </Flex>
          </Flex>

          <Flex align="center" gap={3}>
            <TopActionButton
              ariaLabel="Ver perfil"
              onClick={() => navigate('/perfil')}
              size="lg"
              fontSize="2xl"
            >
              <ProfileIcon />
            </TopActionButton>

            <Button
              bg={colors.secondary}
              color={colors.primary}
              onClick={handleCerrarSesion}
              size="lg"
              px={6}
              borderRadius="full"
              fontWeight="bold"
              fontSize={{ base: 'sm', md: 'md' }}
              boxShadow="0 4px 12px rgba(0, 0, 0, 0.1)"
              transition="all 0.2s"
              border="2px solid transparent"
              _hover={{
                bg: colors.background,
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
                borderColor: colors.primary,
              }}
              _active={{ transform: 'translateY(0px)' }}
              display={{ base: 'none', md: 'flex' }}
            >
              Cerrar sesión
            </Button>
          </Flex>
        </Flex>
      </Box>

      {/* ===================== MENÚ DE NAVEGACIÓN ===================== */}
      <Flex
        mx="auto"
        py={3}
        px={{ base: 4, md: 6 }}
        gap={4}
        justify="flex-start"
        align="center"
        bg={colors.primary}
        _dark={{ bg: colors.secondary }}
      >
        {menuItems.map((item) => {
          const isActive = currentPath === item.path;

          return (
            <Button
              key={item.path}
              onClick={() => navigate(item.path)}
              px={{ base: 4, md: 6 }}
              py={{ base: 5, md: 6 }}
              borderRadius="lg"
              fontSize={{ base: 'sm', md: 'md' }}
              fontWeight={isActive ? 'extrabold' : 'semibold'}
              bg={isActive ? colors.primary : colors.secondary}
              color={isActive ? colors.secondary : 'gray.700'}
              border="2px solid"
              borderColor={isActive ? colors.primary : 'gray.200'}
              transition="all 0.3s"
              boxShadow={isActive ? `0 4px 12px ${colors.primary}40` : 'none'}
              _hover={{
                bg: isActive ? colors.primaryDark : colors.background,
                color: isActive ? colors.secondary : colors.primary,
                transform: 'translateY(-2px)',
                borderColor: colors.primary,
              }}
            >
              <Flex align="center" gap={2}>
                <Text>{item.label}</Text>
              </Flex>
            </Button>
          );
        })}
      </Flex>
      
      <Box h="1px" bg={`linear-gradient(90deg, ${colors.background} 0%, ${colors.primaryLight} 50%, ${colors.background} 100%)`} opacity={0.7} />
    </Box>
  );
};

export default NavBarResponsable;