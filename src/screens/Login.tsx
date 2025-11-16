import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';
import { VStack } from "@chakra-ui/react";
import {
  Box, Button, Field, Fieldset, Flex, Heading, Image, Input, InputGroup,
  Text, Link as ChakraLink, Alert
} from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";

// Define la estructura de la respuesta del Rol según tu backend
interface Rol {
  id_rol: string;
  nombre_rol: string;
}

// Define la estructura de la respuesta del Usuario según tu backend
interface UserResponse {
  id_usuario: string;
  email: string;
  isActive: boolean;
  rol: Rol; // Tu backend usa 'rol' (singular)
}

const Login = () => {
  const navigate = useNavigate();

  // Estados usan 'email' y 'password' como solicitaste
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      // 1. Llama al endpoint /usuario/login
      // 2. Envía el DTO { email, password }
      const response = await ClientAxios.post<UserResponse>("/usuario/login", {
        email,       // Coincide con login-usuario.dto.ts
        password,    // Coincide con login-usuario.dto.ts
      });
      
      const data = response.data;

    if (data.isActive === false) {
        setError("Tu cuenta está inactiva. Contacta al administrador.");
        return;
      }

      // 4. Procesa el ROL (singular, no plural)
      const fetchedRole = data.rol;
      if (!fetchedRole) {
        setError("No se encontró un rol para este usuario.");
        return;
      }

      // 5. Procede directamente con el rol (sin modal)
      proceedWithRole(
        data.id_usuario,
        fetchedRole.id_rol,
        fetchedRole.nombre_rol,
        data.email // Guardamos el email como nombre de usuario
      );

    } catch (err: any) {
      const message = err.response?.data?.message ?? "Error al iniciar sesión.";
      setError(message);
    }
  };

  const proceedWithRole = (
    userId: string,
    roleId: string,
    roleName: string,
    userName: string
  ) => {
    // 6. Guarda en localStorage
    localStorage.setItem("userId", userId);
    localStorage.setItem("roleId", roleId);
    localStorage.setItem("roleName", roleName);
    localStorage.setItem("userName", userName); // Guarda el email como userName

    // 7. Redirige según las reglas
    switch (roleName) {
      case "Administrador":
        navigate("/home");
        break;
      case "Usuario":
        navigate("/home");
        break;
      case "Desarrollador":
        navigate("/desarrollo");
        break;
      default:
        setError("Rol no reconocido.");
        localStorage.clear();
        navigate("/login");
        break;
    }
  };

  return (
    <Flex w="100%" minH="100vh" align="center" justify="center" bg={Colors.pageBgColor} px={4}>
      <Box p={12} borderRadius="2xl" boxShadow="xl" bg={Colors.cardBgColor} w={{ base: "90%", md: "450px" }}>
        <Heading as="h2" size="xl" mb={6} textAlign="center" color={Colors.labelColor}>
          GESTOR DE EVENTOS
        </Heading>
        <Image src="/vite.svg" alt="Logo" borderRadius="full" boxSize="100px" objectFit="cover" mx="auto" mb={4} />
        <Heading as="h2" size="xl" mb={6} textAlign="center" color={Colors.labelColor}>
          Inicio de Sesión
        </Heading>
        <form onSubmit={handleSubmit}>
          <Fieldset.Root>
            <VStack gap={4} align="stretch">
              <Field.Root>
                <Field.Label color={Colors.labelColor}>Usuario (Correo)</Field.Label>
                <Input
                  type="email"
                  placeholder="Tu correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor={Colors.inputBorder}
                  _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                />
              </Field.Root>
              <Field.Root>
                <Field.Label color={Colors.labelColor}>Contraseña</Field.Label>
                <InputGroup>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    borderRadius="md"
                    backgroundColor="white"
                    borderColor={Colors.inputBorder}
                    _focus={{ borderColor: Colors.focusBorder, boxShadow: `0 0 0 1px ${Colors.focusBorder}` }}
                  />
                </InputGroup>
              </Field.Root>
              
              {/* Alerta sin AlertIcon */}
              {error && (
                <Alert.Root status="error" borderRadius="md">
                  {error}
                </Alert.Root>
              )}

              <Button type="submit" bg={Colors.primaryColor} color="white" _hover={{ bg: Colors.hoverColor }} size="lg" mt={2}>
                Iniciar Sesión
              </Button>
              <Text textAlign={'center'}>
                ¿No tienes cuenta?{' '}
                <ChakraLink asChild>
                  <RouterLink to="/registro" style={{ color: Colors.primaryColor, fontWeight: "bold" }}>
                    Regístrate
                  </RouterLink>
                </ChakraLink>
              </Text>
            </VStack>
          </Fieldset.Root>
        </form>
      </Box>
    </Flex>
  );
};

export default Login;