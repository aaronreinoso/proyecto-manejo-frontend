import { Box, Button, Input, Table } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";

export default function TarifasTab({ id }: { id: string }) {
  const [tarifas, setTarifas] = useState<any[]>([]);
  const [monto, setMonto] = useState("");

  const load = async () => {
    const { data } = await ClientAxios.get(`/eventos/${id}/tarifas`);
    setTarifas(data);
  };

  const agregar = async () => {
    await ClientAxios.post(`/eventos/${id}/tarifas`, {
      tipo_participante: "GENERAL",
      monto: Number(monto),
    });
    load();
  };

  const eliminar = async (tid: number) => {
    await ClientAxios.delete(`/eventos/${id}/tarifas/${tid}`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Box>
      <Input placeholder="Monto" onChange={e => setMonto(e.target.value)} />
      <Button mt={2} onClick={agregar}>Agregar tarifa</Button>

      <Table.Root mt={4}>
        <Table.Body>
          {tarifas.map(t => (
            <Table.Row key={t.id_tarifa_evento}>
              <Table.Cell>{t.tipo_participante}</Table.Cell>
              <Table.Cell>${t.monto}</Table.Cell>
              <Table.Cell>
                <Button size="sm" onClick={() => eliminar(t.id_tarifa_evento)}>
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
