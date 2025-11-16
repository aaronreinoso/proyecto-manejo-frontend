import { Box, Button, NativeSelect, Table } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";

export default function RequisitosTab({ id }: { id: string }) {
  const [requisitos, setRequisitos] = useState<any[]>([]);
  const [catalogo, setCatalogo] = useState<any[]>([]);
  const [idReq, setIdReq] = useState("");

  const load = async () => {
    const r1 = await ClientAxios.get(`/eventos/${id}/requisitos`);
    const r2 = await ClientAxios.get(`/requerimiento`);
    setRequisitos(r1.data);
    console.log("RESPUESTA /requerimiento =", r2.data);
    setCatalogo(r2.data);
  };

  const agregar = async () => {
    await ClientAxios.post(`/eventos/${id}/requisitos`, { id_requerimiento: idReq });
    load();
  };

  const eliminar = async (rid: number) => {
    await ClientAxios.delete(`/eventos/${id}/requisitos/${rid}`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Box>
      <NativeSelect.Root size="lg">
                <NativeSelect.Field 
                 onChange={e => setIdReq(e.target.value)}>
        <option>Seleccione requisito</option>
        {catalogo.map(r => (
          <option value={r.id_requerimiento}>{r.nombre}</option>
        ))}
      </NativeSelect.Field>
      </NativeSelect.Root>

      <Button mt={2} onClick={agregar}>Agregar</Button>

      <Table.Root mt={4}>
        <Table.Body>
          {requisitos.map(r => (
            <Table.Row key={r.id_requerimiento_evento}>
              <Table.Cell>{r.nombre}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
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
