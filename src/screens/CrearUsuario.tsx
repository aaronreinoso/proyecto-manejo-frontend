import ClientAxios from '@/config/axios';
import {
  Box,
  Button,
  Field,
  Flex,
  Heading,
  Input,
  AlertRoot,
  Stack,
  useBreakpointValue,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericSelect from '@/components/ui/select';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useColorModeValue } from '@/components/ui/color-mode';

interface Rol {
  id_rol: string;
  nombre_rol: string;
}

const CrearUsuario = () => {
  const navigate = useNavigate();
  const colors = useThemeColors();
  const isMobile = useBreakpointValue({ base: true, md: false });

  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [cedula, setCedula] = useState('');
  const [email, setEmail] = useState('');
  const [fecha_nacimiento, setFechaNacimiento] = useState('');
  const [id_rol, setIdRol] = useState('');
  const [roles, setRoles] = useState<Rol[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Colores adaptativos
  const cardBg = useColorModeValue('white', 'gray.800');
  const labelColor = useColorModeValue('gray.700', 'gray.200');
  const inputBorder = useColorModeValue('gray.300', 'gray.600');
  const inputText = useColorModeValue('gray.800', 'white');

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const { data } = await ClientAxios.get<Rol[]>('/rol');
        const rolesFiltrados = data.filter(
          (r) =>
            r.nombre_rol === 'Usuario' || r.nombre_rol === 'Administrador',
        );
        setRoles(rolesFiltrados);
        if (rolesFiltrados.length > 0) {
          setIdRol(rolesFiltrados[0].id_rol);
        } else {
          setError(
            "Error de configuración: No se encontraron roles 'Usuario' o 'Administrador'.",
          );
        }
      } catch {
        setError('No se lograron cargar los roles.');
      }
    };
    fetchRoles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (
      !nombres ||
      !apellidos ||
      !cedula ||
      !email ||
      !fecha_nacimiento ||
      !id_rol
    ) {
      setError('Todos los campos se deben llenar de forma obligatoria.');
      return;
    }
    try {
      await ClientAxios.post('/usuario', {
        nombres,
        apellidos,
        cedula,
        email,
        password: cedula,
        fecha_nacimiento,
        id_rol: id_rol,
        perfil_completo: false,
      });
      setSuccess('¡Usuario creado exitosamente!');
      setTimeout(() => {
        navigate('/GestionUsuarios');
      }, 2000);
    } catch (err: unknown) {
      const message =
        err instanceof Error && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message ?? 'Error al crear el usuario.'
          : 'Error al crear el usuario.';
      setError(message);
    }
  };

  const isDarkMode =
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return (
    <Box
      p={8}
      borderRadius="2xl"
      boxShadow="xl"
      bg={cardBg}
      w={{ base: '100%', md: '800px' }}
      mx="auto"
    >
      <Heading as="h2" size="xl" mb={8} textAlign="center" color={colors.primary}>
        Crear Nuevo Usuario
      </Heading>

      <form onSubmit={handleSubmit}>
        <Flex direction={isMobile ? 'column' : 'row'} gap={6}>
          {/* --- Columna Izquierda --- */}
          <Box flex={1}>
            <Stack gap={4}>
              <Field.Root>
                <Field.Label color={labelColor}>Nombres</Field.Label>
                <Input
                  type="text"
                  placeholder="Nombres"
                  value={nombres}
                  onChange={(e) => setNombres(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={inputBorder}
                  color={inputText}
                  _focus={{
                    borderColor: colors.accent,
                    boxShadow: `0 0 0 1px ${colors.accent}`,
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label color={labelColor}>Cédula</Field.Label>
                <Input
                  type="text"
                  placeholder="Número de cédula"
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value)}
                  maxLength={10}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={inputBorder}
                  color={inputText}
                  _focus={{
                    borderColor: colors.accent,
                    boxShadow: `0 0 0 1px ${colors.accent}`,
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label color={labelColor}>Correo</Field.Label>
                <Input
                  type="email"
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={inputBorder}
                  color={inputText}
                  _focus={{
                    borderColor: colors.accent,
                    boxShadow: `0 0 0 1px ${colors.accent}`,
                  }}
                />
              </Field.Root>
            </Stack>
          </Box>

          {/* --- Columna Derecha --- */}
          <Box flex={1}>
            <Stack gap={4}>
              <Field.Root>
                <Field.Label color={labelColor}>Apellidos</Field.Label>
                <Input
                  type="text"
                  placeholder="Apellidos"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={inputBorder}
                  color={inputText}
                  _focus={{
                    borderColor: colors.accent,
                    boxShadow: `0 0 0 1px ${colors.accent}`,
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label color={labelColor}>Fecha de Nacimiento</Field.Label>
                <Input
                  type="date"
                  value={fecha_nacimiento}
                  onChange={(e) => setFechaNacimiento(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={inputBorder}
                  color={isDarkMode ? 'white' : 'gray.800'}
                  _focus={{
                    borderColor: colors.accent,
                    boxShadow: `0 0 0 1px ${colors.accent}`,
                  }}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label color={labelColor}>Rol</Field.Label>
                <GenericSelect
                  items={roles.map((rol) => ({
                    label: rol.nombre_rol,
                    value: rol.id_rol,
                  }))}
                  value={id_rol}
                  onChange={(value) => setIdRol(value)}
                  placeholder="Selecciona un rol"
                />
              </Field.Root>
            </Stack>
          </Box>
        </Flex>

        {/* --- Botones y Alertas --- */}
        <Stack gap={4} align="stretch" mt={6}>
          {error && (
            <AlertRoot status="error" borderRadius="md">
              {error}
            </AlertRoot>
          )}
          {success && (
            <AlertRoot status="success" borderRadius="md">
              {success}
            </AlertRoot>
          )}
        </Stack>

        <Flex mt={8} justify="center" gap={4}>
          <Button
            type="submit"
            bg={colors.primary}
            color={colors.secondary}
            _hover={{ bg: colors.accent }}
            size="lg"
            width="200px"
            disabled={!!success}
          >
            Guardar
          </Button>
          <Button
            type="button"
            bg="gray.500"
            color="white"
            _hover={{ bg: 'gray.600' }}
            size="lg"
            width="200px"
            onClick={() => navigate('/GestionUsuarios')}
            disabled={!!success}
          >
            Cancelar
          </Button>
        </Flex>
      </form>
    </Box>
  );
};

export default CrearUsuario;