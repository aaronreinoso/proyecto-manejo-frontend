import { Box, Button, NativeSelect, Table, Flex, Text } from '@chakra-ui/react';
import { useEffect, useState, type ChangeEvent } from 'react';
import ClientAxios from '@/config/axios';
import { useConfig } from '@/context/ConfigContext';

interface Facultad {
  id_facultad: string;
  nombre_facultad: string;
}

interface Carrera {
  id_carrera: string;
  nombre_carrera: string;
}

interface EventoCarrera {
  id_evento_carrera: string;
  carrera?: Carrera;
}

interface Evento {
  facultad?: {
    id_facultad: string;
  };
}

export default function CarrerasTab({ id }: { id: string }) {
  const { config } = useConfig();
  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [carrerasAsignadas, setCarrerasAsignadas] = useState<EventoCarrera[]>([]);
  const [catalogoCarreras, setCatalogoCarreras] = useState<Carrera[]>([]);
  const [evento, setEvento] = useState<Evento | null>(null);

  const [idFacultad, setIdFacultad] = useState('');
  const [idCarrera, setIdCarrera] = useState('');

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const load = async () => {
    try {
      const [resFacultades, resAsignadas, resEvento] = await Promise.all([
        ClientAxios.get(`/facultades`).catch(() => ({ data: [] })),
        ClientAxios.get(`/evento-carrera?evento=${id}`).catch(() => ({ data: [] })),
        ClientAxios.get(`/eventos/${id}`).catch(() => ({ data: null })),
      ]);

      setFacultades(resFacultades.data || []);
      setCarrerasAsignadas(resAsignadas.data || []);
      setEvento(resEvento.data || null);
    } catch (e) {
      console.error('Error en load:', e);
      alert("Error cargando datos. Verifique el backend.");
    }
  };

  const cargarCarreras = async (fid: string) => {
    if (!fid) {
      setCatalogoCarreras([]);
      setIdCarrera('');
      return;
    }

    try {
      const res = await ClientAxios.get(`/carrera?facultad=${fid}`);
      setCatalogoCarreras(res.data || []);
    } catch {
      setCatalogoCarreras([]);
    }
  };

  const asignarFacultad = async () => {
    if (!idFacultad) {
      alert('Seleccione una facultad');
      return;
    }

    if ((carrerasAsignadas || []).length > 0) {
      const ok = confirm(
        'Este evento ya tiene carreras asignadas.\n\nSi asigna una facultad completa, TODAS las carreras serán eliminadas.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    try {
      await ClientAxios.delete(`/evento-carrera/evento/${id}`).catch(() => {});
      await ClientAxios.patch(`/eventos/${id}/facultad`, { id_facultad: idFacultad });
      load();
    } catch (e) {
      console.error(e);
      alert("No se pudo asignar la facultad.");
    }
  };

  const agregar = async () => {
    if (!idCarrera) {
      alert('Seleccione una carrera');
      return;
    }

    if (evento?.facultad) {
      const ok = confirm(
        'Este evento está asignado a una facultad completa.\n\nSi agrega carreras específicas, la facultad será removida.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    try {
      await ClientAxios.delete(`/eventos/${id}/facultad`).catch(() => {});

      await ClientAxios.post(`/evento-carrera`, {
        id_evento: id,
        id_carrera: idCarrera,
      });

      load();
    } catch (err: unknown) {
      console.error(err);
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || "Error al agregar carrera");
    }
  };

  const eliminar = async (id_evento_carrera: string) => {
    try {
      await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
      load();
    } catch {
      alert("No se pudo eliminar la carrera.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <Box>
      <Flex direction={{ base: 'column', md: 'row' }} gap={4}>
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color="gray.700">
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
              {(facultades || []).map((f) => (
                <option key={f.id_facultad} value={f.id_facultad}>
                  {f.nombre_facultad}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={primaryColor}
            color="white"
            _hover={{ bg: accentColor }}
            onClick={asignarFacultad}
            disabled={!idFacultad}
          >
            Asignar Facultad Completa
          </Button>
        </Box>

        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color="gray.700">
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
              {(catalogoCarreras || []).map((c) => (
                <option key={c.id_carrera} value={c.id_carrera}>
                  {c.nombre_carrera}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={primaryColor}
            color="white"
            _hover={{ bg: accentColor }}
            onClick={agregar}
            disabled={!idCarrera}
          >
            Agregar Carrera
          </Button>
        </Box>
      </Flex>

      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Carrera Asignada</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {(carrerasAsignadas || []).map((c) => (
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