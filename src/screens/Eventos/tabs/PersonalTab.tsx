import {
  Box,
  Button,
  Table,
  NativeSelect,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState, type ChangeEvent } from 'react';
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';

// Interfaces para tipar los datos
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
  // Agrega más campos si los necesitas
}

export default function PersonalTab({ id }: { id: string }) {
  // Estado para el personal ya asignado al evento
  const [personalAsignado, setPersonalAsignado] = useState<PersonalAsignado[]>(
    [],
  );
  // Estado para la lista completa de usuarios (nuestro "catálogo")
  const [catalogoUsuarios, setCatalogoUsuarios] = useState<Usuario[]>([]);

  // Estados para el formulario de asignación
  const [selectedUserId, setSelectedUserId] = useState('');
  const [tipoParticipacion, setTipoParticipacion] = useState('PROFESOR'); // Valor por defecto

  const loadData = async () => {
    try {
      // 1. Cargar el catálogo de usuarios
      const resUsuarios = await ClientAxios.get('/usuario');
      setCatalogoUsuarios(resUsuarios.data);

      // 2. Cargar el personal ya asignado a este evento
      const resPersonal = await ClientAxios.get(
        `/evento-personal?evento=${id}`,
      );
      setPersonalAsignado(resPersonal.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      // Aquí podrías setear un estado de error
    }
  };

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
      // Recargamos los datos para que la tabla se actualice
      loadData();
      setSelectedUserId(''); // Reseteamos el select
    } catch (error: any) {
      console.error('Error al agregar personal:', error);
      alert(
        `Error al agregar: ${error.response?.data?.message || error.message}`,
      );
    }
  };

  const eliminarPersonal = async (id_evento_personal: number) => {
    try {
      await ClientAxios.delete(`/evento-personal/${id_evento_personal}`);
      // Recargamos los datos para que la tabla se actualice
      loadData();
    } catch (error: any) {
      console.error('Error al eliminar personal:', error);
      alert(
        `Error al eliminar: ${error.response?.data?.message || error.message}`,
      );
    }
  };

  useEffect(() => {
    loadData();
  }, [id]); // El 'id' del evento no debería cambiar, pero es buena práctica

  return (
    <Box>
      <Stack
        direction={{ base: 'column', md: 'row' }}
        gap={4}
        align="flex-end"
      >
        {/* Select de Catálogo de Usuarios */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Seleccione Usuario
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={selectedUserId}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setSelectedUserId(e.target.value)
              }
            >
              <option value="">Seleccione un usuario...</option>
              {catalogoUsuarios.map((u) => (
                <option key={u.id_usuario} value={u.id_usuario}>
                  {u.nombres} {u.apellidos} ({u.email})
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Box>

        {/* Select de Tipo de Participación (Rol) */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Asignar Rol
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={tipoParticipacion}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setTipoParticipacion(e.target.value)
              }
            >
              <option value="PROFESOR">Profesor</option>
              <option value="PONENTE">Ponente</option>
              <option value="ENCARGADO">Encargado</option>
              {/* <option value="COLABORADOR">Colaborador</option> */}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Box>

        <Button
          bg={Colors.primaryColor}
          color="white"
          _hover={{ bg: Colors.hoverColor }}
          onClick={agregarPersonal}
        >
          Asignar
        </Button>
      </Stack>

      {/* Tabla de Personal Asignado */}
      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Nombre</Table.ColumnHeader>
            <Table.ColumnHeader>Email</Table.ColumnHeader>
            <Table.ColumnHeader>Rol Asignado</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {personalAsignado.map((p) => (
            <Table.Row key={p.id_evento_personal}>
              <Table.Cell>
                {p.usuario.nombres} {p.usuario.apellidos}
              </Table.Cell>
              <Table.Cell>{p.usuario.email}</Table.Cell>
              <Table.Cell>{p.tipo_participacion}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  colorScheme="red"
                  onClick={() => eliminarPersonal(p.id_evento_personal)}
                >
                  Eliminar
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}