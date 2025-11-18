import { Box, Button, NativeSelect, Table, Flex, Text } from '@chakra-ui/react';
import { useEffect, useState, type ChangeEvent } from 'react';
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';

export default function CarrerasTab({ id }: { id: string }) {
  const [facultades, setFacultades] = useState<any[]>([]);
  const [carrerasAsignadas, setCarrerasAsignadas] = useState<any[]>([]);
  const [catalogoCarreras, setCatalogoCarreras] = useState<any[]>([]);
  const [evento, setEvento] = useState<any>(null);

  const [idFacultad, setIdFacultad] = useState('');
  const [idCarrera, setIdCarrera] = useState('');

  const load = async () => {
    try {
      const [resFacultades, resAsignadas, resEvento] = await Promise.all([
        ClientAxios.get(`/facultades`),
        ClientAxios.get(`/evento-carrera?evento=${id}`),
        ClientAxios.get(`/eventos/${id}`),
      ]);

      setFacultades(resFacultades.data);
      setCarrerasAsignadas(resAsignadas.data);
      setEvento(resEvento.data);
    } catch (e) {
      console.error('Error en load:', e);
    }
  };

  const cargarCarreras = async (fid: string) => {
    if (!fid) {
      setCatalogoCarreras([]);
      setIdCarrera('');
      return;
    }

    const res = await ClientAxios.get(`/carrera?facultad=${fid}`);
    setCatalogoCarreras(res.data);
  };

  const asignarFacultad = async () => {
    if (!idFacultad) {
      alert('Seleccione una facultad');
      return;
    }

    // SI YA EXISTEN CARRERAS → CONFIRMACIÓN
    if (carrerasAsignadas.length > 0) {
      const ok = confirm(
        'Este evento ya tiene carreras asignadas.\n\nSi asigna una facultad completa, TODAS las carreras serán eliminadas.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    // eliminar todas las carreras del evento
    await ClientAxios.delete(`/evento-carrera?evento=${id}`).catch(() => {});

    // asignar facultad al evento
    await ClientAxios.patch(`/eventos/${id}/facultad`, {
      id_facultad: idFacultad
    });

    load();
  };

  const agregar = async () => {
    if (!idCarrera) {
      alert('Seleccione una carrera');
      return;
    }

    // SI EL EVENTO TIENE FACULTAD → CONFIRMACIÓN
    if (evento?.facultad) {
      const ok = confirm(
        'Este evento actualmente está asignado a una facultad completa.\n\nSi agrega carreras específicas, la facultad será removida.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    // remover facultad si existe
    await ClientAxios.delete(`/eventos/${id}/facultad`).catch(() => {});

    // agregar carrera
    await ClientAxios.post(`/evento-carrera`, {
      id_evento: id,
      id_carrera: idCarrera,
    });

    load();
  };

  const eliminar = async (id_evento_carrera: string) => {
    await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
    load();
  };

  useEffect(() => {
    load();
  }, [id]);

  return (
    <Box>
      <Flex direction={{ base: 'column', md: 'row' }} gap={4}>
        {/* SELECT FACULTAD */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Facultad
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idFacultad}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                const fid = e.target.value;
                setIdFacultad(fid);
                cargarCarreras(fid);
              }}
            >
              <option value="">Seleccione facultad</option>
              {facultades.map((f) => (
                <option key={f.id_facultad} value={f.id_facultad}>
                  {f.nombre_facultad}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            onClick={asignarFacultad}
            disabled={!idFacultad}
          >
            Asignar Facultad Completa
          </Button>
        </Box>

        {/* SELECT CARRERA */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Carrera
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idCarrera}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setIdCarrera(e.target.value)
              }
            >
              <option value="">Seleccione carrera</option>
              {catalogoCarreras.map((c) => (
                <option key={c.id_carrera} value={c.id_carrera}>
                  {c.nombre_carrera}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            onClick={agregar}
            disabled={!idCarrera}
          >
            Agregar Carrera
          </Button>
        </Box>
      </Flex>

      {/* TABLA */}
      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Carrera Asignada</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {carrerasAsignadas.map((c) => (
            <Table.Row key={c.id_evento_carrera}>
              <Table.Cell>{c.carrera?.nombre_carrera}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  colorScheme="red"
                  onClick={() => eliminar(c.id_evento_carrera)}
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
