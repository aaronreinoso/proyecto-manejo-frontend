import { Box, Button, NativeSelect, Table, Flex, Text } from '@chakra-ui/react'; // <-- Añadido Flex y Text
import { useEffect, useState, type ChangeEvent } from 'react'; // <-- Añadido ChangeEvent
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors'; // <-- Añadido Colors

// Interfaces para tipar los datos
interface Requerimiento {
  id_requerimiento: string;
  nombre_requerimiento: string;
  // ... otros campos si los necesitas
}

interface RequerimientoAsignado {
  id_requerimiento_evento: string;
  requerimiento: Requerimiento; // <-- Objeto anidado
}

export default function RequisitosTab({ id }: { id: string }) {
  const [requisitos, setRequisitos] = useState<RequerimientoAsignado[]>([]);
  const [catalogo, setCatalogo] = useState<Requerimiento[]>([]);
  const [idReq, setIdReq] = useState('');

  const load = async () => {
    try {
      const [resAsignados, resCatalogo] = await Promise.all([
        ClientAxios.get(`/eventos/${id}/requisitos`),
        ClientAxios.get(`/requerimiento`),
      ]);
      setRequisitos(resAsignados.data);
      setCatalogo(resCatalogo.data);
      
      // Opcional: pre-seleccionar el primer item del catálogo si no hay nada seleccionado
      if (resCatalogo.data.length > 0 && !idReq) {
        setIdReq(resCatalogo.data[0].id_requerimiento);
      }
    } catch (error) {
      console.error("Error al cargar requisitos:", error);
    }
  };

  const agregar = async () => {
    if (!idReq) {
        alert('Por favor seleccione un requisito');
        return;
    }
    try {
      await ClientAxios.post(`/eventos/${id}/requisitos`, {
        id_requerimiento: idReq,
      });
      load();
    } catch (error: any) {
       alert(
         `Error al agregar: ${error.response?.data?.message || error.message}`,
       );
    }
  };

  const eliminar = async (rid: string) => {
    try {
      await ClientAxios.delete(`/eventos/${id}/requisitos/${rid}`);
      load();
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  return (
    <Box>
      <Flex direction={{base: 'column', md: 'row'}} gap={4} align="flex-end">
        <Box flex={1} w="100%">
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Requisito del Catálogo
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setIdReq(e.target.value)}
              value={idReq}
            >
              <option value="">Seleccione requisito</option>
              {catalogo.map((r) => (
                <option
                  key={r.id_requerimiento}
                  value={r.id_requerimiento}
                >
                  {/* CORRECCIÓN 1: Usar nombre_requerimiento */}
                  {r.nombre_requerimiento}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Box>

        <Button
          bg={Colors.primaryColor}
          color="white"
          _hover={{ bg: Colors.hoverColor }}
          onClick={agregar}
        >
          Agregar Requisito
        </Button>
      </Flex>

      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Requisito Asignado</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {requisitos.map((r) => (
            <Table.Row key={r.id_requerimiento_evento}>
              <Table.Cell>
                {/* CORRECCIÓN 2: Acceder al objeto anidado */}
                {r.requerimiento?.nombre_requerimiento}
              </Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  colorScheme='red'
                  onClick={() => eliminar(r.id_requerimiento_evento)}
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