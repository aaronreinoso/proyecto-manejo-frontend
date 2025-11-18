import { Box, Button, Input, Table, NativeSelect, Text, Flex } from "@chakra-ui/react";
import { useEffect, useState, type ChangeEvent } from "react";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";

export default function TarifasTab({ id }: { id: string }) {
  const [tarifas, setTarifas] = useState<any[]>([]);
  const [rolesPermitidos, setRolesPermitidos] = useState<any[]>([]);
  const [idRol, setIdRol] = useState("");
  const [valor, setValor] = useState("");

  const nombresPermitidos = ["ESTUDIANTE", "DOCENTE", "EXTERNO"];

  const load = async () => {
  const [resTarifas, resRoles] = await Promise.all([
  ClientAxios.get(`/eventos/${id}/tarifas`),
  ClientAxios.get(`/rol`)
]);

setTarifas(resTarifas.data);

    // Filtrar solo roles permitidos
setRolesPermitidos(
  resRoles.data.filter((r: any) =>
    nombresPermitidos.map(x => x.toUpperCase()).includes(r.nombre_rol.toUpperCase())
  )
);

  };

  const agregar = async () => {
    if (!idRol || !valor) {
      alert("Seleccione un rol y un valor.");
      return;
    }

    const rolSel = rolesPermitidos.find(r => r.id_rol === idRol);

    // Verificar si ya existe tarifa del mismo rol
    if (tarifas.some(t => t.rol?.id_rol === idRol)) {
      const ok = confirm(
        `Ya existe una tarifa para ${rolSel.nombre_rol}.\n¿Desea reemplazarla?`
      );
      if (!ok) return;
    }

    await ClientAxios.post(`/eventos/${id}/tarifas`, {
      id_rol: idRol,
      valor: Number(valor),
    });

    setValor("");
    setIdRol("");
    load();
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

        {/* Selección de Rol */}
        <Box flex={1}>
          <Text mb={1} fontWeight="medium" color={Colors.labelColor}>
            Tipo de participante (Rol)
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idRol}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setIdRol(e.target.value)
              }
            >
              <option value="">Seleccione rol</option>
              {rolesPermitidos.map((r) => (
                <option key={r.id_rol} value={r.id_rol}>
                  {r.nombre_rol}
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
            <Table.ColumnHeader>Rol</Table.ColumnHeader>
            <Table.ColumnHeader>Valor</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {tarifas.map((t) => (
            <Table.Row key={t.id}>
              <Table.Cell>{t.rol?.nombre_rol}</Table.Cell>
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
