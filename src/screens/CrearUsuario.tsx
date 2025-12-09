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
        setError('No se pudieron cargar los roles.');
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
                  onChange={(e) => {
                    const value = e.target.value;
                    setCedula(value);

                    if (value.length === 10 && !validarCedula(value)) {
                      setError("Cédula ecuatoriana inválida");
                    } else {
                      setError(null);
                    }
                  }}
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

                {/* 🔥 MENSAJE ROJO BAJO LA CÉDULA */}
                {error === "Cédula ecuatoriana inválida" && (
                  <span style={{ color: "red", fontSize: "0.9rem" }}>
                    {error}
                  </span>
                )}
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
                  onChange={(e) => {
                    const value = e.target.value;
                    setFechaNacimiento(value);

                    if (!validarFechaNacimiento(value)) {
                      setError("Debe ser mayor de edad y no puede ser una fecha futura.");
                    } else {
                      setError(null);
                    }
                  }}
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