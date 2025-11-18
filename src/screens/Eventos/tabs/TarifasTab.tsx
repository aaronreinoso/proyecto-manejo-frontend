<<<<<<< HEAD
import { Box, Button, Input, Table, NativeSelect, Text, Flex } from "@chakra-ui/react";
import { useEffect, useState, type ChangeEvent } from "react";
=======
import {
  Box,
  Button,
  Input,
  Table,
  Heading,
  Text,
  Flex,
  NativeSelect,
} from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import type { ChangeEvent } from "react";
>>>>>>> develop
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";

<<<<<<< HEAD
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
=======
const Colors = {
  wine: "#800000",
  darkWine: "#600000",
  white: "#FFFFFF",
  black: "#1A1A1A",
  lightGray: "#F8F9FA",
  mediumGray: "#E2E8F0",
  textSecondary: "#64748B",
  borderColor: "#CBD5E0",
  dangerRed: "#DC2626",
  dangerRedHover: "#B91C1C",
  success: "#16A34A",
};

interface Tarifa {
  id_tarifa_evento: number;
  tipo_participante: string;
  monto: number;
}

const tiposParticipante = [
  { value: "GENERAL", label: "General" },
  { value: "ESTUDIANTE", label: "Estudiante" },
  { value: "DOCENTE", label: "Docente" },
  { value: "EXTERNO", label: "Externo" },
];

export default function TarifasTab({ id }: { id: string }) {
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [monto, setMonto] = useState("");
  const [tipoParticipante, setTipoParticipante] = useState("GENERAL");

  const load = useCallback(async () => {
    try {
      const { data } = await ClientAxios.get<Tarifa[]>(`/eventos/${id}/tarifas`);
      setTarifas(data);
    } catch (error) {
      console.error("Error al cargar tarifas:", error);
    }
  }, [id]);

  const agregar = async () => {
    if (!monto || Number(monto) <= 0) return;

    try {
      await ClientAxios.post(`/eventos/${id}/tarifas`, {
        tipo_participante: tipoParticipante,
        monto: Number(monto),
      });
      setMonto("");
      setTipoParticipante("GENERAL");
      load();
    } catch (error) {
      console.error("Error al agregar tarifa:", error);
    }
  };

  const eliminar = async (tid: number) => {
    try {
      await ClientAxios.delete(`/eventos/${id}/tarifas/${tid}`);
      load();
    } catch (error) {
      console.error("Error al eliminar tarifa:", error);
    }
>>>>>>> develop
  };

  useEffect(() => {
    load();
  }, [load]);

  return (
<<<<<<< HEAD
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
=======
    <Box
      bg={Colors.lightGray}
      p={10}
      borderRadius="2xl"
      boxShadow="inset 0 0 20px rgba(0,0,0,0.04)"
      _dark={{ bg: Colors.white }}
    >
      {/* HEADER */}
      <Box mb={10}>
        <Heading
          size="xl"
          color={Colors.wine}
          fontWeight="800"
          letterSpacing="-0.5px"
          _dark={{ color: Colors.wine }}
        >
          Gestión de Tarifas
        </Heading>

        <Text
          mt={1}
          color={Colors.textSecondary}
          fontSize="lg"
          _dark={{ color: Colors.textSecondary }}
        >
          Define los montos según el tipo de participante
        </Text>
      </Box>

      {/* FORM CARD */}
      <Box
        bg={Colors.white}
        p={8}
        borderRadius="2xl"
        border="1px solid"
        borderColor={Colors.borderColor}
        mb={8}
        boxShadow="0 6px 20px rgba(0,0,0,0.08)"
        _dark={{ bg: Colors.white, borderColor: Colors.borderColor }}
      >
        <Flex
          gap={6}
          direction={{ base: "column", md: "row" }}
          align={{ base: "stretch", md: "end" }}
        >
          {/* SELECT */}
          <Box flex={1}>
            <Text
              fontWeight="700"
              fontSize="sm"
              mb={2}
              color={Colors.black}
              _dark={{ color: Colors.black }}
            >
              Tipo de Participante
            </Text>

            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={tipoParticipante}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setTipoParticipante(e.target.value)
                }
                bg={Colors.white}
                borderColor={Colors.borderColor}
                borderWidth="2px"
                borderRadius="lg"
                color={Colors.black}
                _hover={{ borderColor: Colors.wine }}
                _focus={{
                  borderColor: Colors.wine,
                  boxShadow: `0 0 0 2px ${Colors.wine}50`,
                }}
                _dark={{
                  bg: Colors.white,
                  borderColor: Colors.borderColor,
                  color: Colors.black,
                }}
              >
                {tiposParticipante.map((tipo) => (
                  <option
                    key={tipo.value}
                    value={tipo.value}
                    style={{
                      color: Colors.black,
                      backgroundColor: Colors.white,
                    }}
                  >
                    {tipo.label}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {/* INPUT MONTO */}
          <Box flex={1}>
            <Text
              fontWeight="700"
              fontSize="sm"
              mb={2}
              color={Colors.black}
              _dark={{ color: Colors.black }}
            >
              Monto (USD)
            </Text>

            <Input
              placeholder="Ej: 50.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              bg={Colors.white}
              borderColor={Colors.borderColor}
              borderWidth="2px"
              borderRadius="lg"
              color={Colors.black}
              size="lg"
              inputMode="decimal"
              _hover={{ borderColor: Colors.wine }}
              _focus={{
                borderColor: Colors.wine,
                boxShadow: `0 0 0 2px ${Colors.wine}50`,
              }}
              _dark={{
                bg: Colors.white,
                borderColor: Colors.borderColor,
                color: Colors.black,
              }}
            />
          </Box>

          {/* BOTÓN AGREGAR */}
          <Button
            bg={Colors.wine}
            color={Colors.white}
            px={10}
            size="lg"
            fontWeight="700"
            borderRadius="lg"
            onClick={agregar}
            disabled={!monto || Number(monto) <= 0}
            opacity={!monto || Number(monto) <= 0 ? 0.6 : 1}
            cursor={!monto || Number(monto) <= 0 ? "not-allowed" : "pointer"}
            transition="all .2s"
            _hover={{
              bg: Colors.darkWine,
              transform: "translateY(-2px)",
              boxShadow: "0 8px 18px rgba(0,0,0,0.18)",
            }}
            _active={{
              transform: "translateY(0)",
            }}
          >
            Agregar Tarifa
          </Button>
        </Flex>
      </Box>

      {/* CONTADOR */}
      <Text
        mb={3}
        color={Colors.textSecondary}
        fontWeight="700"
        fontSize="sm"
        _dark={{ color: Colors.textSecondary }}
      >
        {tarifas.length} {tarifas.length === 1 ? "tarifa configurada" : "tarifas configuradas"}
      </Text>

      {/* TABLA */}
      <Box
        bg={Colors.white}
        borderRadius="2xl"
        border="1px solid"
        borderColor={Colors.borderColor}
        overflow="hidden"
        boxShadow="0 6px 18px rgba(0,0,0,0.08)"
        _dark={{ bg: Colors.white, borderColor: Colors.borderColor }}
      >
        {tarifas.length === 0 ? (
          <Box py={20} textAlign="center">
            <Text
              color={Colors.textSecondary}
              fontSize="lg"
              fontWeight="700"
            >
              No hay tarifas configuradas
            </Text>
            <Text
              color={Colors.textSecondary}
              fontSize="sm"
              mt={1}
            >
              Agrega una tarifa para empezar
            </Text>
          </Box>
        ) : (
          <Table.Root size="lg">
            <Table.Header>
              <Table.Row bg={Colors.lightGray}>
                {["Tipo de Participante", "Monto", "Acciones"].map((col) => (
                  <Table.ColumnHeader
                    key={col}
                    color={Colors.black}
                    fontWeight="800"
                    fontSize="xs"
                    textTransform="uppercase"
                    letterSpacing="wide"
                    py={4}
                    px={6}
                  >
                    {col}
                  </Table.ColumnHeader>
                ))}
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {tarifas.map((t, idx) => (
                <Table.Row
                  key={t.id_tarifa_evento}
                  bg={idx % 2 === 0 ? Colors.white : "#FAFAFA"}
                  _hover={{ bg: "#F1F5F9" }}
                  transition="all .2s"
                  borderBottom="1px solid"
                  borderColor={Colors.mediumGray}
                >
                  <Table.Cell py={4} px={6}>
                    <Text fontWeight="600" fontSize="md" color={Colors.black}>
                      {tiposParticipante.find((tp) => tp.value === t.tipo_participante)?.label}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6}>
                    <Text fontWeight="800" fontSize="lg" color={Colors.success}>
                      ${t.monto.toFixed(2)}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6} textAlign="right">
                    <Button
                      size="sm"
                      bg={Colors.dangerRed}
                      color={Colors.white}
                      borderRadius="lg"
                      fontWeight="700"
                      transition="all .2s"
                      _hover={{
                        bg: Colors.dangerRedHover,
                        transform: "scale(1.05)",
                      }}
                      _active={{
                        transform: "scale(0.95)",
                      }}
                      onClick={() => eliminar(t.id_tarifa_evento)}
                    >
                      Eliminar
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        )}
      </Box>
>>>>>>> develop
    </Box>
  );
}
