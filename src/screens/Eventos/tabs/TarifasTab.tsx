import { Box, Button, Input, Table, NativeSelect, Flex, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { useConfig } from "@/context/ConfigContext";

interface Tarifa {
  id_tarifa: string;
  tipo_participante: string;
  valor: number;
}

export default function TarifasTab({ id }: { id: string }) {
  const { config } = useConfig();
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("ESTUDIANTE");

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const load = async () => {
    try {
      const { data } = await ClientAxios.get(`/eventos/${id}/tarifas`);
      setTarifas(data);
    } catch (error) {
      console.error("Error cargando tarifas", error);
    }
  };

  const agregar = async () => {
    if (!monto) return;
    try {
      await ClientAxios.post(`/eventos/${id}/tarifas`, {
        tipo_participante: tipo,
        valor: Number(monto),
      });
      load();
      setMonto("");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      alert("Error: " + (err.response?.data?.message || "No se pudo agregar"));
    }
  };

  const eliminar = async (tid: string) => {
    try {
      await ClientAxios.delete(`/eventos/${id}/tarifas/${tid}`);
      load();
    } catch (error) {
      console.error("Error eliminando tarifa", error);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <Box>
      <Flex gap={4} align="flex-end" mb={4}>
        <Box>
          <Text mb={1} fontSize="sm" fontWeight="bold" color="gray.700">
            Tipo Participante
          </Text>
          <NativeSelect.Root size="md">
            <NativeSelect.Field 
              value={tipo} 
              onChange={(e) => setTipo(e.target.value)}
              borderColor="gray.300"
              _hover={{ borderColor: primaryColor }}
              _focus={{ borderColor: primaryColor }}
            >
              <option value="ESTUDIANTE">Estudiante</option>
              <option value="DOCENTE">Docente</option>
              <option value="EXTERNO">Externo</option>
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Box>
        
        <Box>
          <Text mb={1} fontSize="sm" fontWeight="bold" color="gray.700">
            Monto ($)
          </Text>
          <Input 
            placeholder="0.00" 
            value={monto} 
            type="number"
            onChange={e => setMonto(e.target.value)} 
            w="120px"
            borderColor="gray.300"
            _hover={{ borderColor: primaryColor }}
            _focus={{ borderColor: primaryColor }}
          />
        </Box>

        <Button 
          bg={primaryColor} 
          color="white" 
          onClick={agregar}
          _hover={{ bg: accentColor }}
        >
          Agregar
        </Button>
      </Flex>

      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Tipo</Table.ColumnHeader>
            <Table.ColumnHeader>Valor</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {tarifas.map(t => (
            <Table.Row key={t.id_tarifa}>
              <Table.Cell>{t.tipo_participante}</Table.Cell>
              <Table.Cell>${t.valor}</Table.Cell>
              <Table.Cell>
                <Button 
                  size="sm" 
                  colorScheme="red" 
                  onClick={() => eliminar(t.id_tarifa)}
                >
                  Eliminar
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
          {tarifas.length === 0 && (
            <Table.Row>
              <Table.Cell colSpan={3} textAlign="center" color="gray.500">
                No hay tarifas configuradas
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}