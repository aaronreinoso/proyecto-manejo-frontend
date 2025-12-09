import { Flex, Button, Text, Box, HStack, Link, Icon } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { FaGraduationCap } from 'react-icons/fa';
import { useThemeColors } from '@/hooks/useThemeColors';

const NavLink: React.FC<{ to: string; children: React.ReactNode }> = ({
  to,
  children,
}) => {
  const colors = useThemeColors();

  return (
    <Link
      href={to}
      px={3}
      py={2}
      borderRadius="md"
      color="gray.700"
      fontWeight="medium"
      _hover={{
        bg: 'gray.100',
        color: colors.primary,
      }}
      transition="all 0.2s"
    >
      {children}
    </Link>
  );
};

export default function Navbar() {
  const navigate = useNavigate();
  const colors = useThemeColors();

  return (
    <Box bg={colors.secondary} boxShadow="sm" borderBottom="1px solid" borderColor="gray.200">
      <Flex
        as="nav"
        w="100%"
        maxW="1100px"
        mx="auto"
        py={3}
        px={{ base: 4, md: 8 }}
        align="center"
        justifyContent="space-between"
      >
        {/* 🎓 Logo y Título */}
        <HStack align="center">
          <Icon as={FaGraduationCap} w={6} h={6} color={colors.primary} />
          <Text
            fontWeight="extrabold"
            fontSize={{ base: 'lg', md: 'xl' }}
            color={colors.primary}
          >
            Portal Académico
          </Text>
        </HStack>

        {/* 🔗 Enlaces de Navegación */}
        <HStack display={{ base: 'none', md: 'flex' }}>
          <NavLink to="/">Inicio</NavLink>
          <NavLink to="/nosotros">Nosotros</NavLink>
          
        </HStack>

        <Button
          bg={colors.primary}
          color={colors.secondary}
          fontWeight="bold"
          _hover={{
            bg: colors.accent,
          }}
          size="md"
          onClick={() => navigate('/login')}
        >
          Iniciar Sesión
        </Button>
      </Flex>
    </Box>
  );
}