import {
  Box,
  Button,
  Table,
  NativeSelect,
  Stack,
  Text,
  Heading,
  Flex,
} from '@chakra-ui/react';
import { useEffect, useState, useCallback, type ChangeEvent } from 'react';
import ClientAxios from '@/config/axios';
import { useConfig } from '@/context/ConfigContext';

// Interfaces
interface Usuario {
  id_usuario: string;
  nombres: string;
  apellidos: string;
  email: string;
}

interface PersonalAsignado {
  id_evento_personal: number;
  tipo_participacion: string;
  usuario: Usuario;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}

const rolesLabels: Record<string, string> = {
  PROFESOR: "Profesor",
  PONENTE: "Ponente",
  ENCARGADO: "Encargado"
};

const rolesColors: Record<string, string> = {
  PROFESOR: "#2563EB",
  PONENTE: "#7C3AED",
  ENCARGADO: "#059669"
};

export default function PersonalTab({ id }: { id: string }) {
  const { config } = useConfig();
  const [personalAsignado, setPersonalAsignado] = useState<PersonalAsignado[]>([]);
  const [catalogoUsuarios, setCatalogoUsuarios] = useState<Usuario[]>([]);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [tipoParticipacion, setTipoParticipacion] = useState('PROFESOR');

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const loadData = useCallback(async () => {
    try {
      const resUsuarios = await ClientAxios.get('/usuario');
      setCatalogoUsuarios(resUsuarios.data);

      const resPersonal = await ClientAxios.get(`/evento-personal?evento=${id}`);
      setPersonalAsignado(resPersonal.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  }, [id]);

  const agregarPersonal = async () => {
    if (!selectedUserId) {
      alert('Por favor, seleccione un usuario.');
      return;
    }

    try {
      await ClientAxios.post('/evento-personal', {
        id_evento: id,
        id_usuario: selectedUserId,
        tipo_participacion: tipoParticipacion,
      });

      loadData();
      setSelectedUserId('');
    } catch (error) {
      const apiError = error as ApiError;
      alert(`Error al agregar: ${apiError.response?.data?.message || apiError.message}`);
    }
  };

  const eliminarPersonal = async (id_evento_personal: number) => {
    try {
      await ClientAxios.delete(`/evento-personal/${id_evento_personal}`);
      loadData();
    } catch (error) {
      const apiError = error as ApiError;
      alert(`Error al eliminar: ${apiError.response?.data?.message || apiError.message}`);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <Box
      bg="gray.50"
      p={10}
      borderRadius="2xl"
      minH="100vh"
      boxShadow="inset 0 0 25px rgba(0,0,0,0.05)"
    >
      {/* HEADER */}
      <Box mb={10}>
        <Heading
          size="2xl"
          color={primaryColor}
          fontWeight="800"
          letterSpacing="tight"
        >
          Gestión de Personal
        </Heading>
        <Text mt={2} color="gray.600" fontSize="lg">
          Asigna profesores, ponentes y encargados al evento
        </Text>
      </Box>

      {/* CARD DE FORMULARIO */}
      <Box
        bg="white"
        p={8}
        borderRadius="2xl"
        boxShadow="0 8px 24px rgba(0,0,0,0.08)"
        border="1px solid"
        borderColor="gray.200"
        mb={8}
      >
        <Stack
          direction={{ base: "column", md: "row" }}
          gap={6}
          align="end"
        >
          {/* Select Usuario */}
          <Box flex={1}>
            <Text
              mb={2}
              fontWeight="700"
              fontSize="sm"
              color="gray.700"
            >
              Seleccione Usuario
            </Text>
            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={selectedUserId}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedUserId(e.target.value)
                }
                bg="white"
                color="gray.900"
                borderColor="gray.300"
                borderWidth="2px"
                borderRadius="lg"
                _hover={{ borderColor: primaryColor }}
                _focus={{
                  borderColor: primaryColor,
                  boxShadow: `0 0 0 2px ${primaryColor}50`
                }}
              >
                <option value="">Seleccione un usuario...</option>
                {catalogoUsuarios.map((u) => (
                  <option key={u.id_usuario} value={u.id_usuario}>
                    {u.nombres} {u.apellidos} ({u.email})
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {/* Select Rol */}
          <Box flex={1}>
            <Text
              mb={2}
              fontWeight="700"
              fontSize="sm"
              color="gray.700"
            >
              Rol a Asignar
            </Text>
            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={tipoParticipacion}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setTipoParticipacion(e.target.value)
                }
                bg="white"
                color="gray.900"
                borderColor="gray.300"
                borderWidth="2px"
                borderRadius="lg"
                _hover={{ borderColor: primaryColor }}
                _focus={{
                  borderColor: primaryColor,
                  boxShadow: `0 0 0 2px ${primaryColor}50`
                }}
              >
                <option value="PROFESOR">Profesor</option>
                <option value="PONENTE">Ponente</option>
                <option value="ENCARGADO">Encargado</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {/* Botón Asignar */}
          <Button
            bg={primaryColor}
            color="white"
            size="lg"
            px={10}
            borderRadius="lg"
            fontWeight="700"
            onClick={agregarPersonal}
            disabled={!selectedUserId}
            opacity={!selectedUserId ? 0.5 : 1}
            cursor={!selectedUserId ? "not-allowed" : "pointer"}
            transition="all .2s"
            _hover={{
              bg: accentColor,
              transform: "translateY(-2px)",
              boxShadow: "0 6px 18px rgba(0,0,0,0.20)"
            }}
            _active={{ transform: "translateY(0)" }}
          >
            Asignar Personal
          </Button>
        </Stack>
      </Box>

      {/* CONTADOR */}
      <Flex justify="space-between" mb={4}>
        <Text color="gray.600" fontWeight="700">
          {personalAsignado.length} {personalAsignado.length === 1 ? "persona asignada" : "personas asignadas"}
        </Text>
      </Flex>

      {/* TABLA */}
      <Box
        bg="white"
        borderRadius="2xl"
        overflow="hidden"
        border="1px solid"
        borderColor="gray.200"
        boxShadow="0 8px 24px rgba(0,0,0,0.08)"
      >
        {personalAsignado.length === 0 ? (
          <Box py={20} textAlign="center">
            <Text color="gray.600" fontSize="lg" fontWeight="700">
              No hay personal asignado a este evento
            </Text>
            <Text mt={1} color="gray.500">
              Selecciona un usuario y asigna un rol para comenzar
            </Text>
          </Box>
        ) : (
          <Table.Root size="md" variant="outline">
            {/* HEADER */}
            <Table.Header>
              <Table.Row bg="gray.50">
                {["Nombre Completo", "Correo Electrónico", "Rol Asignado", "Acciones"].map((t) => (
                  <Table.ColumnHeader
                    key={t}
                    color="gray.700"
                    fontWeight="800"
                    fontSize="xs"
                    textTransform="uppercase"
                    letterSpacing="wide"
                    py={5}
                    px={6}
                    borderBottom="2px solid"
                    borderColor="gray.200"
                  >
                    {t}
                  </Table.ColumnHeader>
                ))}
              </Table.Row>
            </Table.Header>

            {/* BODY */}
            <Table.Body>
              {personalAsignado.map((p, idx) => (
                <Table.Row
                  key={p.id_evento_personal}
                  bg={idx % 2 === 0 ? "white" : "gray.50"}
                  _hover={{
                    bg: "gray.100",
                    transition: "all .2s"
                  }}
                >
                  <Table.Cell py={4} px={6}>
                    <Text fontWeight="600" color="gray.900">
                      {p.usuario.nombres} {p.usuario.apellidos}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Text fontSize="sm" color="gray.600">
                      {p.usuario.email}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Box
                      px={4}
                      py={1.5}
                      bg={rolesColors[p.tipo_participacion]}
                      color="white"
                      borderRadius="full"
                      fontSize="xs"
                      fontWeight="800"
                      textTransform="uppercase"
                      letterSpacing="wide"
                      display="inline-block"
                    >
                      {rolesLabels[p.tipo_participacion]}
                    </Box>
                  </Table.Cell>

                  <Table.Cell py={4} px={6} textAlign="right">
                    <Button
                      size="sm"
                      bg="red.600"
                      color="white"
                      fontWeight="700"
                      borderRadius="lg"
                      onClick={() => eliminarPersonal(p.id_evento_personal)}
                      transition="all .2s"
                      _hover={{
                        bg: "red.700",
                        transform: "scale(1.05)"
                      }}
                      _active={{ transform: "scale(0.97)" }}
                    >
                      Eliminar
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        )}
      </Box>
    </Box>
  );
}