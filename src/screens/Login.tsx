import ClientAxios from '@/config/axios';
import { VStack } from "@chakra-ui/react";
import {
  Box, Button, Field, Fieldset, Flex, Heading, Image, Input, InputGroup,
  Text, Link as ChakraLink, Alert
} from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { AxiosError } from 'axios';

const PRIMARY_UTA_RED = "#800000"; 
const ACCENT_UTA_RED = "#cc0000"; 
const UTA_DARK_BLUE = "#0C2B5B"; 
const CARD_BG_COLOR = "#FFFFFF"; 
const LABEL_COLOR = 'gray.700';  

const BACKGROUND_IMAGE_URL = '/src/img/fondoLogin.jpg'; 
const OVERLAY_GRADIENT = "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6))";

interface Rol {
  id_rol: string;
  nombre_rol: string;
}

// Define la estructura de la respuesta del Usuario según tu backend
interface UserResponse {
  id_usuario: string;
  email: string;
  isActive: boolean;
  rol: Rol;
}

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await ClientAxios.post<UserResponse>("/usuario/login", {
        email,  
        password, 
      });
      
      const data = response.data;

      if (data.isActive === false) {
        setError("Tu cuenta está inactiva. Contacta al administrador.");
        return;
      }

      const fetchedRole = data.rol;
      if (!fetchedRole || !fetchedRole.nombre_rol) {
        setError("No se encontró un rol válido para este usuario.");
        return;
      }

      proceedWithRole(
        data.id_usuario,
        fetchedRole.id_rol,
        fetchedRole.nombre_rol,
        data.email
      );

    } catch (err: unknown) {
      let message = "Error al iniciar sesión. Verifica tus credenciales.";
      if (err instanceof AxiosError) {
          message = err.response?.data?.message || message;
      }
      setError(message);
    }
  };

  const proceedWithRole = (
    userId: string,
    roleId: string,
    roleName: string,
    userName: string
  ) => {
    localStorage.setItem("userId", userId);
    localStorage.setItem("roleId", roleId);
    localStorage.setItem("roleName", roleName);
    localStorage.setItem("userName", userName);

    switch (roleName) {
      case "Administrador":
      case "Usuario":
        navigate("/home");
        break;
      case "Desarrollador":
        navigate("/desarrollo");
        break;
      default:
        setError("Rol no reconocido. Acceso denegado.");
        localStorage.clear();
        navigate("/login");
        break;
    }
  };

  return (
    <Flex 
      w="100%" 
      minH="100vh" 
      align="center" 
      justify="center" 
      px={4}
      backgroundImage={`${OVERLAY_GRADIENT}, url(${BACKGROUND_IMAGE_URL})`}
      backgroundSize="cover"
      backgroundPosition="center"
    >
      <Box 
        p={12} 
        borderRadius="2xl" 
        boxShadow="dark-lg" // Usamos una sombra más fuerte para el contraste
        bg={CARD_BG_COLOR} 
        w={{ base: "90%", md: "450px" }}
        maxW="90%"
      >
        <Heading as="h2" size="xl" mb={4} textAlign="center" color={UTA_DARK_BLUE}>
          GESTOR DE EVENTOS
        </Heading>
        <Image 
          src="/src/img/logoUta.png" // Asegúrate de usar la ruta correcta a tu logo de la UTA
           boxSize="100px" objectFit="cover" mx="auto" mb={4}
        />
        <Heading as="h3" size="lg" mb={8} textAlign="center" color={UTA_DARK_BLUE}>
          Inicio de Sesión
        </Heading>
        
        <form onSubmit={handleSubmit}>
          <Fieldset.Root>
            <VStack gap={4} align="stretch">
              
              {/* Campo Correo */}
              <Field.Root>
                <Field.Label color={LABEL_COLOR}>Usuario (Correo)</Field.Label>
                <Input
                  type="email"
                  placeholder="Tu correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  borderRadius="md"
                  backgroundColor="white"
                  borderColor="gray.300"
                  _focus={{ borderColor: ACCENT_UTA_RED, boxShadow: `0 0 0 1px ${ACCENT_UTA_RED}` }}
                />
              </Field.Root>
              
              {/* Campo Contraseña */}
              <Field.Root>
                <Field.Label color={LABEL_COLOR}>Contraseña</Field.Label>
                <InputGroup>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    borderRadius="md"
                    backgroundColor="white"
                    borderColor="gray.300"
                    _focus={{ borderColor: ACCENT_UTA_RED, boxShadow: `0 0 0 1px ${ACCENT_UTA_RED}` }}
                  />
                </InputGroup>
              </Field.Root>
              
              {/* Alerta */}
              {error && (
                <Alert.Root status="error" borderRadius="md">
                  {error}
                </Alert.Root>
              )}

              <Button 
                type="submit" 
                bg={PRIMARY_UTA_RED} 
                color="white" 
                _hover={{ bg: ACCENT_UTA_RED }} 
                size="lg" 
                mt={4} // Aumento el margen para separar del campo
              >
                Iniciar Sesión
              </Button>
              
              {/* Link de Registro */}
              <Text textAlign={'center'} color={LABEL_COLOR} mt={2}>
                ¿No tienes cuenta?{' '}
                <ChakraLink asChild>
                  <RouterLink to="/registro" style={{ color: PRIMARY_UTA_RED, fontWeight: "bold" }}>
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