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

// Colores fijos (siempre en modo claro)
const Colors = {
  wine: "#800000",
  darkWine: "#600000",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  dangerRed: "#DC2626",
  dangerRedHover: "#B91C1C",
  profesorBlue: "#2563EB",
  ponentePurple: "#7C3AED",
  encargadoGreen: "#059669",
};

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
  PROFESOR: Colors.profesorBlue,
  PONENTE: Colors.ponentePurple,
  ENCARGADO: Colors.encargadoGreen
};

export default function PersonalTab({ id }: { id: string }) {
  const [personalAsignado, setPersonalAsignado] = useState<PersonalAsignado[]>([]);
  const [catalogoUsuarios, setCatalogoUsuarios] = useState<Usuario[]>([]);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [tipoParticipacion, setTipoParticipacion] = useState('PROFESOR');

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
      bg={Colors.lightGray}
      p={10}
      borderRadius="2xl"
      minH="100vh"
      boxShadow="inset 0 0 25px rgba(0,0,0,0.05)"
    >
      {/* HEADER */}
      <Box mb={10}>
        <Heading
          size="2xl"
          color={Colors.wine}
          fontWeight="800"
          letterSpacing="tight"
        >
          Gestión de Personal
        </Heading>
        <Text mt={2} color={Colors.textSecondary} fontSize="lg">
          Asigna profesores, ponentes y encargados al evento
        </Text>
      </Box>

      {/* CARD DE FORMULARIO */}
      <Box
        bg={Colors.white}
        p={8}
        borderRadius="2xl"
        boxShadow="0 8px 24px rgba(0,0,0,0.08)"
        border="1px solid"
        borderColor={Colors.borderColor}
        mb={8}
        _dark={{ bg: Colors.white, borderColor: Colors.borderColor }}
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
              color={Colors.black}
              _dark={{ color: Colors.black }}
            >
              Seleccione Usuario
            </Text>
            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={selectedUserId}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedUserId(e.target.value)
                }
                bg={Colors.white}
                color={Colors.black}
                borderColor={Colors.borderColor}
                borderWidth="2px"
                borderRadius="lg"
                _hover={{ borderColor: Colors.wine }}
                _focus={{
                  borderColor: Colors.wine,
                  boxShadow: `0 0 0 2px ${Colors.wine}50`
                }}
                _dark={{
                  bg: Colors.white,
                  color: Colors.black,
                  borderColor: Colors.borderColor
                }}
              >
                <option value="" style={{ color: Colors.black, backgroundColor: Colors.white }}>Seleccione un usuario...</option>
                {catalogoUsuarios.map((u) => (
                  <option key={u.id_usuario} value={u.id_usuario} style={{ color: Colors.black, backgroundColor: Colors.white }}>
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
              color={Colors.black}
              _dark={{ color: Colors.black }}
            >
              Rol a Asignar
            </Text>
            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={tipoParticipacion}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setTipoParticipacion(e.target.value)
                }
                bg={Colors.white}
                color={Colors.black}
                borderColor={Colors.borderColor}
                borderWidth="2px"
                borderRadius="lg"
                _hover={{ borderColor: Colors.wine }}
                _focus={{
                  borderColor: Colors.wine,
                  boxShadow: `0 0 0 2px ${Colors.wine}50`
                }}
                _dark={{
                  bg: Colors.white,
                  color: Colors.black,
                  borderColor: Colors.borderColor
                }}
              >
                <option value="PROFESOR" style={{ color: Colors.black, backgroundColor: Colors.white }}>Profesor</option>
                <option value="PONENTE" style={{ color: Colors.black, backgroundColor: Colors.white }}>Ponente</option>
                <option value="ENCARGADO" style={{ color: Colors.black, backgroundColor: Colors.white }}>Encargado</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {/* Botón Asignar */}
          <Button
            bg={Colors.wine}
            color={Colors.white}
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
              bg: Colors.darkWine,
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
        <Text color={Colors.textSecondary} fontWeight="700">
          {personalAsignado.length} {personalAsignado.length === 1 ? "persona asignada" : "personas asignadas"}
        </Text>
      </Flex>

      {/* TABLA */}
      <Box
        bg={Colors.white}
        borderRadius="2xl"
        overflow="hidden"
        border="1px solid"
        borderColor={Colors.borderColor}
        boxShadow="0 8px 24px rgba(0,0,0,0.08)"
      >
        {personalAsignado.length === 0 ? (
          <Box py={20} textAlign="center">
            <Text color={Colors.textSecondary} fontSize="lg" fontWeight="700">
              No hay personal asignado a este evento
            </Text>
            <Text mt={1} color={Colors.textSecondary}>
              Selecciona un usuario y asigna un rol para comenzar
            </Text>
          </Box>
        ) : (
          <Table.Root size="md" variant="outline">
            {/* HEADER */}
            <Table.Header>
              <Table.Row bg={Colors.lightGray}>
                {["Nombre Completo", "Correo Electrónico", "Rol Asignado", "Acciones"].map((t) => (
                  <Table.ColumnHeader
                    key={t}
                    color={Colors.black}
                    fontWeight="800"
                    fontSize="xs"
                    textTransform="uppercase"
                    letterSpacing="wide"
                    py={5}
                    px={6}
                    borderBottom="2px solid"
                    borderColor={Colors.mediumGray}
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
                  bg={idx % 2 === 0 ? Colors.white : "#FAFAFA"}
                  _hover={{
                    bg: "#F1F5F9",
                    transition: "all .2s"
                  }}
                >
                  <Table.Cell py={4} px={6}>
                    <Text fontWeight="600" color={Colors.black}>
                      {p.usuario.nombres} {p.usuario.apellidos}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Text fontSize="sm" color={Colors.textSecondary}>
                      {p.usuario.email}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Box
                      px={4}
                      py={1.5}
                      bg={rolesColors[p.tipo_participacion]}
                      color={Colors.white}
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
                      bg={Colors.dangerRed}
                      color={Colors.white}
                      fontWeight="700"
                      borderRadius="lg"
                      onClick={() => eliminarPersonal(p.id_evento_personal)}
                      transition="all .2s"
                      _hover={{
                        bg: Colors.dangerRedHover,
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
