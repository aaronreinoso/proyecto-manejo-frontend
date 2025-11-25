import { Box, Button, Input, Table, NativeSelect, Text, Flex } from "@chakra-ui/react";
import { useEffect, useState, type ChangeEvent } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";

export default function TarifasTab({ id }: { id: string }) {
  const [tarifas, setTarifas] = useState<any[]>([]);
  const [tiposParticipante, setTiposParticipante] = useState<any[]>([]);
  const [idTipoParticipante, setIdTipoParticipante] = useState("");
  const [valor, setValor] = useState("");

  const load = async () => {
    const [resTarifas, resTipos] = await Promise.all([
      ClientAxios.get(`/eventos/${id}/tarifas`),
      ClientAxios.get(`/tipo-participante`)
    ]);

    setTarifas(resTarifas.data);
    setTiposParticipante(resTipos.data);
  };

  const agregar = async () => {
    if (!idTipoParticipante || !valor) {
      alert("Seleccione un tipo de participante y un valor.");
      return;
    }

    try {
      // Buscar si ya existe una tarifa para este tipo de participante
      const tarifaExistente = tarifas.find(
        (t) => t.tipo_participante?.id_tipo_participante === idTipoParticipante
      );

      if (tarifaExistente) {
        const tipoSel = tiposParticipante.find(
          (tp) => tp.id_tipo_participante === idTipoParticipante
        );

        const ok = confirm(
          `Ya existe una tarifa para ${tipoSel?.nombre_tipo}.\n¿Desea reemplazarla?`
        );
        if (!ok) return;

        // 🔁 Si ya existe, ACTUALIZAMOS (PATCH) en lugar de crear
        await ClientAxios.patch(
          `/eventos/${id}/tarifas/${tarifaExistente.id}`,
          {
            valor: Number(valor),
          }
        );
      } else {
        // 🆕 Si no existe, CREAMOS (POST)
        await ClientAxios.post(`/eventos/${id}/tarifas`, {
          id_tipo_participante: idTipoParticipante,
          valor: Number(valor),
        });
      }

      setValor("");
      setIdTipoParticipante("");
      load();
    } catch (error) {
      console.error("Error al guardar tarifa:", error);
      alert("No se pudo guardar la tarifa. Revisa el servidor.");
    }
  };

  const eliminar = async (tid: string) => {
    await ClientAxios.delete(`/eventos/${id}/tarifas/${tid}`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Box>
      {/* FORMULARIO */}
      <Flex direction={{ base: "column", md: "row" }} gap={4} align="flex-end">

        {/* Selección de Tipo Participante */}
        <Box flex={1}>
          <Text mb={1} fontWeight="medium" color={Colors.labelColor}>
            Tipo de participante
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idTipoParticipante}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setIdTipoParticipante(e.target.value)
              }
            >
              <option value="">Seleccione tipo</option>
              {tiposParticipante.map((tp) => (
                <option key={tp.id_tipo_participante} value={tp.id_tipo_participante}>
                  {tp.nombre_tipo}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>
        </Box>

        {/* Valor */}
        <Box flex={1}>
          <Text mb={1} fontWeight="medium" color={Colors.labelColor}>
            Valor ($)
          </Text>
          <Input
            placeholder="0.00"
            value={valor}
            type="number"
            onChange={(e) => setValor(e.target.value)}
          />
        </Box>

        {/* Botón agregar */}
        <Button
          bg={Colors.primaryColor}
          color="white"
          _hover={{ bg: Colors.hoverColor }}
          onClick={agregar}
        >
          Agregar tarifa
        </Button>
      </Flex>

      {/* TABLA DE TARIFAS */}
      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Tipo Participante</Table.ColumnHeader>
            <Table.ColumnHeader>Valor</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {tarifas.map((t) => (
            <Table.Row key={t.id}>
              <Table.Cell>{t.tipo_participante?.nombre_tipo}</Table.Cell>
              <Table.Cell>$ {t.valor}</Table.Cell>
              <Table.Cell>
                <Button size="sm" colorScheme="red" onClick={() => eliminar(t.id)}>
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
