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

  Container,
  Text,
  Grid,
  GridItem,
  Badge,
  Separator,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericSelect from '@/components/ui/select';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useColorModeValue } from '@/components/ui/color-mode';
import NavBar from '@/components/ui/NavBar';

// -------------------- VALIDACIÓN CÉDULA ECUATORIANA --------------------
const validarCedula = (cedula: string): boolean => {
  if (!/^\d{10}$/.test(cedula)) return false;

  const provincia = parseInt(cedula.substring(0, 2));
  if (provincia < 1 || provincia > 24) return false;

  const digitos = cedula.split('').map(Number);
  const verificador = digitos.pop()!;

  let suma = 0;
  digitos.forEach((d, i) => {
    if (i % 2 === 0) {
      let mult = d * 2;
      if (mult > 9) mult -= 9;
      suma += mult;
    } else {
      suma += d;
    }
  });

  const decena = Math.ceil(suma / 10) * 10;
  const digitoCalculado = decena - suma;

  return digitoCalculado === verificador;
};

interface Rol {
  id_rol: string;
  nombre_rol: string;
}

const CrearUsuario = () => {
  const navigate = useNavigate();
  const colors = useThemeColors();

  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [cedula, setCedula] = useState('');
  const [email, setEmail] = useState('');
  const [fecha_nacimiento, setFechaNacimiento] = useState('');
  const [id_rol, setIdRol] = useState('');
  const [roles, setRoles] = useState<Rol[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cedulaError, setCedulaError] = useState<string | null>(null);
  const [fechaError, setFechaError] = useState<string | null>(null);

  // Colores adaptativos
  const cardBg = useColorModeValue('white', 'gray.800');
  const labelColor = useColorModeValue('gray.700', 'gray.300');
  const inputBorder = useColorModeValue('gray.300', 'gray.600');
  const inputText = useColorModeValue('gray.900', 'white');
  const inputBg = useColorModeValue('gray.50', 'gray.700');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');
  const infoBg = useColorModeValue('blue.50', 'blue.900');
  const infoText = useColorModeValue('blue.900', 'blue.100');
  const sectionBg = useColorModeValue('gray.50', 'gray.750');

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
        setError('No se pudieron cargar los roles.');
      }
    };
    fetchRoles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Validar que no haya errores de campos específicos
    if (cedulaError || fechaError) {
      setError('Por favor corrija los errores en el formulario.');
      return;
    }
    
    if (
      !nombres ||
      !apellidos ||
      !cedula ||
      !email ||
      !fecha_nacimiento ||
      !id_rol
    ) {
      setError('Todos los campos son obligatorios.');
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

  // -------------------- VALIDACIÓN FECHA DE NACIMIENTO --------------------
  const validarFechaNacimiento = (fecha: string): boolean => {
    const nacimiento = new Date(fecha);
    const hoy = new Date();

    // No puede ser fecha futura
    if (nacimiento > hoy) return false;

    // Debe tener al menos 18 años
    const edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    const dia = hoy.getDate() - nacimiento.getDate();

    const esMayor = (edad > 18) ||
                    (edad === 18 && mes > 0) ||
                    (edad === 18 && mes === 0 && dia >= 0);

    return esMayor;
  };

  return (
    <Box bg={colors.background} minH="100vh" pb={10}>
      <NavBar />
      
      <Container maxW="container.lg" py={{ base: 6, md: 10 }}>
        {/* Header con Badge */}
        <Stack gap={3} mb={8}>
          <Flex align="center" gap={3}>
            <Heading 
              as="h1" 
              size={{ base: 'lg', md: 'xl' }}
              color={colors.primary}
            >
              Crear Nuevo Usuario
            </Heading>
            <Badge colorScheme="blue" fontSize="sm" px={3} py={1}>
              Nuevo
            </Badge>
          </Flex>
          <Text color={subtitleColor} fontSize={{ base: 'sm', md: 'md' }}>
            Complete el formulario para registrar un nuevo usuario en el sistema
          </Text>
        </Stack>

        {/* Card del Formulario con más elevación */}
        <Box
          bg={cardBg}
          borderRadius="xl"
          boxShadow="xl"
          overflow="hidden"
        >
          <form onSubmit={handleSubmit}>
            {/* Sección de Información Personal */}
            <Box bg={sectionBg} px={{ base: 6, md: 8 }} py={4} borderBottom="1px solid" borderColor={inputBorder}>
              <Flex align="center" gap={2}>
                <Box w="4px" h="20px" bg={colors.primary} borderRadius="full" />
                <Heading as="h3" size="md" color={colors.primary}>
                  Información Personal
                </Heading>
              </Flex>
            </Box>

            <Box px={{ base: 6, md: 8 }} py={6}>
              <Stack gap={6}>
                {/* Grid de 2 columnas para Nombres y Apellidos */}
                <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
                  <GridItem>
                    <Field.Root>
                      <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                        Nombres *
                      </Field.Label>
                      <Input
                        type="text"
                        placeholder="Ej: Juan Carlos"
                        value={nombres}
                        onChange={(e) => setNombres(e.target.value)}
                        borderRadius="lg"
                        backgroundColor={inputBg}
                        borderColor={inputBorder}
                        color={inputText}
                        size="lg"
                        transition="all 0.2s"
                        _hover={{
                          borderColor: colors.accent,
                        }}
                        _focus={{
                          borderColor: colors.accent,
                          boxShadow: `0 0 0 3px ${colors.accent}20`,
                          bg: cardBg,
                        }}
                      />
                    </Field.Root>
                  </GridItem>

                  <GridItem>
                    <Field.Root>
                      <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                        Apellidos *
                      </Field.Label>
                      <Input
                        type="text"
                        placeholder="Ej: Pérez García"
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        borderRadius="lg"
                        backgroundColor={inputBg}
                        borderColor={inputBorder}
                        color={inputText}
                        size="lg"
                        transition="all 0.2s"
                        _hover={{
                          borderColor: colors.accent,
                        }}
                        _focus={{
                          borderColor: colors.accent,
                          boxShadow: `0 0 0 3px ${colors.accent}20`,
                          bg: cardBg,
                        }}
                      />
                    </Field.Root>
                  </GridItem>
                </Grid>

                {/* Grid de 2 columnas para Cédula y Fecha */}
                <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
                  <GridItem>
                    <Field.Root invalid={!!cedulaError}>
                      <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                        Cédula *
                      </Field.Label>
                      <Input
                        type="text"
                        placeholder="Ej: 1234567890"
                        value={cedula}
                        onChange={(e) => {
                          const value = e.target.value;
                          setCedula(value);

                          if (value.length === 10 && !validarCedula(value)) {
                            setCedulaError("Cédula ecuatoriana inválida");
                          } else {
                            setCedulaError(null);
                          }
                        }}
                        maxLength={10}
                        borderRadius="lg"
                        backgroundColor={inputBg}
                        borderColor={cedulaError ? 'red.500' : inputBorder}
                        color={inputText}
                        size="lg"
                        transition="all 0.2s"
                        _hover={{
                          borderColor: cedulaError ? 'red.500' : colors.accent,
                        }}
                        _focus={{
                          borderColor: cedulaError ? 'red.500' : colors.accent,
                          boxShadow: cedulaError ? '0 0 0 3px rgba(245, 101, 101, 0.2)' : `0 0 0 3px ${colors.accent}20`,
                          bg: cardBg,
                        }}
                      />
                      {cedulaError && (
                        <Field.ErrorText color="red.500" fontSize="sm" mt={1}>
                          {cedulaError}
                        </Field.ErrorText>
                      )}
                      <Field.HelperText fontSize="xs" color={subtitleColor} mt={1}>
                        Ingrese los 10 dígitos de la cédula ecuatoriana
                      </Field.HelperText>
                    </Field.Root>
                  </GridItem>

                  <GridItem>
                    <Field.Root invalid={!!fechaError}>
                      <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                        Fecha de Nacimiento *
                      </Field.Label>
                      <Input
                        type="date"
                        value={fecha_nacimiento}
                        onChange={(e) => {
                          const value = e.target.value;
                          setFechaNacimiento(value);

                          if (value && !validarFechaNacimiento(value)) {
                            setFechaError("Debe ser mayor de 18 años");
                          } else {
                            setFechaError(null);
                          }
                        }}
                        borderRadius="lg"
                        backgroundColor={inputBg}
                        borderColor={fechaError ? 'red.500' : inputBorder}
                        color={inputText}
                        size="lg"
                        transition="all 0.2s"
                        _hover={{
                          borderColor: fechaError ? 'red.500' : colors.accent,
                        }}
                        _focus={{
                          borderColor: fechaError ? 'red.500' : colors.accent,
                          boxShadow: fechaError ? '0 0 0 3px rgba(245, 101, 101, 0.2)' : `0 0 0 3px ${colors.accent}20`,
                          bg: cardBg,
                        }}
                      />
                      {fechaError && (
                        <Field.ErrorText color="red.500" fontSize="sm" mt={1}>
                          {fechaError}
                        </Field.ErrorText>
                      )}
                    </Field.Root>
                  </GridItem>
                </Grid>

                <Separator />

                {/* Correo Electrónico */}
                <Field.Root>
                  <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                    Correo Electrónico *
                  </Field.Label>
                  <Input
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    borderRadius="lg"
                    backgroundColor={inputBg}
                    borderColor={inputBorder}
                    color={inputText}
                    size="lg"
                    transition="all 0.2s"
                    _hover={{
                      borderColor: colors.accent,
                    }}
                    _focus={{
                      borderColor: colors.accent,
                      boxShadow: `0 0 0 3px ${colors.accent}20`,
                      bg: cardBg,
                    }}
                  />
                  <Field.HelperText fontSize="xs" color={subtitleColor} mt={1}>
                    Se enviará un correo de bienvenida a esta dirección
                  </Field.HelperText>
                </Field.Root>

                {/* Rol */}
                <Field.Root>
                  <Field.Label color={labelColor} mb={2} fontWeight="600" fontSize="sm">
                    Rol del Sistema *
                  </Field.Label>
                  <GenericSelect
                    items={roles.map((rol) => ({
                      label: rol.nombre_rol,
                      value: rol.id_rol,
                    }))}
                    value={id_rol}
                    onChange={(value) => setIdRol(value)}
                    placeholder="Selecciona un rol"
                  />
                  <Field.HelperText fontSize="xs" color={subtitleColor} mt={1}>
                    Define los permisos y accesos del usuario
                  </Field.HelperText>
                </Field.Root>

                {/* Info Box de Seguridad */}
                <Box
                  bg={infoBg}
                  p={4}
                  borderRadius="lg"
                  borderLeft="4px solid"
                  borderColor={colors.accent}
                >
                  <Flex gap={3} align="start">
                    <Box 
                      mt={0.5}
                      fontSize="xl"
                    >
                      🔒
                    </Box>
                    <Box>
                      <Text fontSize="sm" fontWeight="600" color={infoText} mb={1}>
                        Contraseña Inicial
                      </Text>
                      <Text fontSize="sm" color={infoText}>
                        La contraseña temporal será el número de cédula. El usuario deberá cambiarla en su primer inicio de sesión.
                      </Text>
                    </Box>
                  </Flex>
                </Box>

                {/* Alertas */}
                {error && (
                  <AlertRoot status="error" borderRadius="lg">
                    <Flex align="center" gap={2}>
                      <Box fontSize="xl">⚠️</Box>
                      <Text>{error}</Text>
                    </Flex>
                  </AlertRoot>
                )}
                {success && (
                  <AlertRoot status="success" borderRadius="lg">
                    <Flex align="center" gap={2}>
                      <Box fontSize="xl">✓</Box>
                      <Text>{success}</Text>
                    </Flex>
                  </AlertRoot>
                )}
              </Stack>
            </Box>

            {/* Footer con botones */}
            <Box 
              bg={sectionBg} 
              px={{ base: 6, md: 8 }} 
              py={5}
              borderTop="1px solid"
              borderColor={inputBorder}
            >
              <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap={4}>
                <GridItem order={{ base: 2, sm: 1 }}>
                  <Button
                    type="button"
                    variant="outline"
                    borderColor={inputBorder}
                    color={inputText}
                    _hover={{ 
                      bg: useColorModeValue('gray.100', 'gray.700'),
                      borderColor: colors.primary,
                    }}
                    width="100%"
                    size="lg"
                    onClick={() => navigate('/GestionUsuarios')}
                    disabled={!!success}
                    transition="all 0.2s"
                  >
                    Cancelar
                  </Button>
                </GridItem>
                <GridItem order={{ base: 1, sm: 2 }}>
                  <Button
                    type="submit"
                    bg={colors.primary}
                    color={colors.secondary}
                    _hover={{ 
                      bg: colors.accent,
                      transform: 'translateY(-1px)',
                      boxShadow: 'lg',
                    }}
                    width="100%"
                    size="lg"
                    disabled={!!success || !!cedulaError || !!fechaError}
                    transition="all 0.2s"
                  >
                    {success ? '✓ Usuario Creado' : 'Crear Usuario'}
                  </Button>
                </GridItem>
              </Grid>
            </Box>
          </form>
        </Box>

        {/* Breadcrumb o info adicional */}
        <Flex justify="center" mt={6}>
          <Text fontSize="sm" color={subtitleColor}>
            ← <Text as="span" color={colors.primary} cursor="pointer" onClick={() => navigate('/GestionUsuarios')} _hover={{ textDecoration: 'underline' }}>
              Volver a Gestión de Usuarios
            </Text>
          </Text>
        </Flex>
      </Container>
    </Box>
  );
};

export default CrearUsuario;