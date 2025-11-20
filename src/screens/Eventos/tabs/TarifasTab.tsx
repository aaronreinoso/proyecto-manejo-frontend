import { Box, Button, Input, Table, NativeSelect, Flex, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";

export default function TarifasTab({ id }: { id: string }) {
  const [tarifas, setTarifas] = useState<any[]>([]);
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("ESTUDIANTE"); // Valor inicial válido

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
    } catch (error: any) {
      alert("Error: " + (error.response?.data?.message || "No se pudo agregar"));
    }
  };

  const eliminar = async (tid: string) => {
    await ClientAxios.delete(`/eventos/${id}/tarifas/${tid}`);
    load();
  };

  useEffect(() => {
    load();
  }, [id]);

  return (
    <Box>
      <Flex gap={4} align="flex-end" mb={4}>
        <Box>
            <Text mb={1} fontSize="sm" fontWeight="bold">Tipo Participante</Text>
            <NativeSelect.Root size="md">
                <NativeSelect.Field value={tipo} onChange={(e) => setTipo(e.target.value)}>
                    <option value="ESTUDIANTE">Estudiante</option>
                    <option value="DOCENTE">Docente</option>
                    <option value="EXTERNO">Externo</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
            </NativeSelect.Root>
        </Box>
        
        <Box>
            <Text mb={1} fontSize="sm" fontWeight="bold">Monto ($)</Text>
            <Input 
                placeholder="0.00" 
                value={monto} 
                type="number"
                onChange={e => setMonto(e.target.value)} 
                w="120px"
            />
        </Box>

        <Button bg={Colors.primaryColor} color="white" onClick={agregar}>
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
                <Button size="sm" colorScheme="red" onClick={() => eliminar(t.id_tarifa)}>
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