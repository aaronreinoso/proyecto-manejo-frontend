import { Box, Button, Table, NativeSelect } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import ClientAxios from "@/config/axios";

export default function CarrerasTab({ id }: { id: string }) {
  const [carreras, setCarreras] = useState<any[]>([]);
  const [catalogo, setCatalogo] = useState<any[]>([]);
  const [idCarrera, setIdCarrera] = useState("");

  const load = async () => {

    // catálogo de carreras
    const c2 = await ClientAxios.get(`/carrera`);
    console.log("RESPUESTA /carrera =", c2.data);

    setCatalogo(c2.data);

    // carreras asignadas al evento
    const c1 = await ClientAxios.get(`/evento-carrera?evento=${id}`);
    setCarreras(c1.data);
  };

  const agregar = async () => {
    await ClientAxios.post(`/evento-carrera`, {
      id_evento: Number(id),
      id_carrera: Number(idCarrera),
    });

    load();
  };

  const eliminar = async (id_evento_carrera: number) => {
    await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Box>
      {/* Select de catálogo */}
      <NativeSelect.Root size="lg">
        <NativeSelect.Field
          onChange={(e: ChangeEvent<HTMLSelectElement>) =>
            setIdCarrera(e.target.value)
          }
        >
          <option value="">Seleccione carrera</option>
          {catalogo.map((c) => (
            <option key={c.id_carrera} value={c.id_carrera}>
              {c.nombre_carrera}
            </option>
          ))}
        </NativeSelect.Field>
      </NativeSelect.Root>

      <Button mt={2} onClick={agregar}>
        Agregar
      </Button>

      {/* Tabla */}
      <Table.Root mt={4}>
        <Table.Body>
          {carreras.map((c) => (
            <Table.Row key={c.id_evento_carrera}>
              <Table.Cell>{c.carrera?.nombre_carrera}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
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
