import {
  Box,
  Button,
  NativeSelect,
  Table,
  Flex,
  Text,
  Heading,
} from "@chakra-ui/react";
import { useEffect, useState, type ChangeEvent } from "react";
import ClientAxios from "@/config/axios";

// 🎨 Paleta institucional
const UniversityColors = {
  wine: "#800000",
  darkWine: "#600000",
  lightWine: "#F5E6E8",
  white: "#FFFFFF",
  black: "#1A1A1A",
  gray: "#666666",
  lightGray: "#F7FAFC",
  border: "#E2E8F0",
  red: "#DC2626",
  darkRed: "#B91C1C",
};

// Interfaces
interface Requerimiento {
  id_requerimiento: string;
  nombre_requerimiento: string;
}

interface RequerimientoAsignado {
  id_requerimiento_evento: string;
  requerimiento: Requerimiento;
}

export default function RequisitosTab({ id }: { id: string }) {
  const [requisitos, setRequisitos] = useState<RequerimientoAsignado[]>([]);
  const [catalogo, setCatalogo] = useState<Requerimiento[]>([]);
  const [idReq, setIdReq] = useState("");

  // 🔄 Cargar datos
  const load = async () => {
    try {
      const [resAsignados, resCatalogo] = await Promise.all([
        ClientAxios.get(`/eventos/${id}/requisitos`),
        ClientAxios.get(`/requerimiento`),
      ]);

      setRequisitos(resAsignados.data);
      setCatalogo(resCatalogo.data);

      if (resCatalogo.data.length > 0 && !idReq) {
        setIdReq(resCatalogo.data[0].id_requerimiento);
      }
    } catch (error) {
      console.error("Error al cargar requisitos:", error);
    }
  };

  // ➕ Agregar requisito
  const agregar = async () => {
    if (!idReq) {
      alert("Por favor seleccione un requisito");
      return;
    }

    try {
      await ClientAxios.post(`/eventos/${id}/requisitos`, {
        id_requerimiento: idReq,
      });
      load();
    }  catch (error: unknown) {
      const err = error as { message?: string };
      alert(`Error al agregar: ${err?.message || "Error desconocido"}`);
    }
  };

  // ❌ Eliminar requisito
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
      {/* ======================================================
          🔹 SECCIÓN: Agregar requisito
      ======================================================= */}
      <Box
        bg={UniversityColors.white}
        border="1px solid"
        borderColor={UniversityColors.border}
        borderRadius="xl"
        p={6}
        boxShadow="sm"
        _dark={{ bg: UniversityColors.white, borderColor: UniversityColors.border }}
      >
        <Heading
          size="xl"
          mb={4}
          color={UniversityColors.wine}
          fontWeight="bold"
          _dark={{ color: UniversityColors.wine }}
        >
          Agregar Requisito
        </Heading>

        <Flex
          direction={{ base: "column", md: "row" }}
          gap={4}
          align="flex-end"
        >
          {/* Selector */}
          <Box flex={1}>
            <Text
              mb={2}
              fontWeight="semibold"
              fontSize="sm"
              color={UniversityColors.gray}
              _dark={{ color: UniversityColors.gray }}
            >
              Seleccionar requisito del catálogo
            </Text>

            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setIdReq(e.target.value)
                }
                value={idReq}
                bg={UniversityColors.white}
                color={UniversityColors.black}
                border="2px solid"
                borderColor={UniversityColors.border}
                borderRadius="md"
                _hover={{ borderColor: UniversityColors.wine }}
                _focus={{
                  borderColor: UniversityColors.wine,
                  boxShadow: `0 0 0 1px ${UniversityColors.wine}`,
                }}
                _dark={{
                  bg: UniversityColors.white,
                  color: UniversityColors.black,
                  borderColor: UniversityColors.border
                }}
              >
                <option value="" style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>Seleccione un requisito</option>
                {catalogo.map((r) => (
                  <option key={r.id_requerimiento} value={r.id_requerimiento} style={{ color: UniversityColors.black, backgroundColor: UniversityColors.white }}>
                    {r.nombre_requerimiento}
                  </option>
                ))}
              </NativeSelect.Field>
            </NativeSelect.Root>
          </Box>

          {/* Botón agregar */}
          <Button
            bg={UniversityColors.wine}
            color={UniversityColors.white}
            px={8}
            py={6}
            fontWeight="semibold"
            borderRadius="md"
            transition="all 0.2s"
            boxShadow="sm"
            _hover={{
              bg: UniversityColors.darkWine,
              transform: "translateY(-2px)",
              boxShadow: "lg",
            }}
            _active={{
              transform: "translateY(0px)",
            }}
            onClick={agregar}
          >
            Agregar Requisito +
          </Button>
        </Flex>
      </Box>

      {/* ======================================================
          🔹 TABLA: Requisitos asignados
      ======================================================= */}
      <Box mt={8}>
        <Heading
          size="md"
          mb={4}
          color={UniversityColors.black}
          fontWeight="bold"
          _dark={{ color: UniversityColors.black }}
        >
          Requisitos Asignados
        </Heading>

        <Box
          bg={UniversityColors.white}
          border="1px solid"
          borderColor={UniversityColors.border}
          borderRadius="xl"
          overflow="hidden"
          boxShadow="sm"
          _dark={{ bg: UniversityColors.white, borderColor: UniversityColors.border }}
        >
          <Table.Root variant="line">
            <Table.Header bg={UniversityColors.lightGray} _dark={{ bg: UniversityColors.lightGray }}>
              <Table.Row _dark={{ bg: UniversityColors.lightGray }}>
                <Table.ColumnHeader
                  color={UniversityColors.black}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  letterSpacing="wide"
                  py={4}
                  _dark={{ color: UniversityColors.black, bg: UniversityColors.lightGray }}
                >
                  Requisito
                </Table.ColumnHeader>

                <Table.ColumnHeader
                  color={UniversityColors.black}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  textAlign="center"
                  py={4}
                  w="200px"
                  _dark={{ color: UniversityColors.black, bg: UniversityColors.lightGray }}
                >
                  Acciones
                </Table.ColumnHeader>
              </Table.Row>
            </Table.Header>

            <Table.Body bg={UniversityColors.white} _dark={{ bg: UniversityColors.white }}>
              {requisitos.length === 0 ? (
                <Table.Row _dark={{ bg: UniversityColors.white }}>
                  <Table.Cell colSpan={2} textAlign="center" py={8} _dark={{ bg: UniversityColors.white }}>
                    <Text color={UniversityColors.gray} _dark={{ color: UniversityColors.gray }}>
                      No hay requisitos asignados
                    </Text>
                  </Table.Cell>
                </Table.Row>
              ) : (
                requisitos.map((r) => (
                  <Table.Row
                    key={r.id_requerimiento_evento}
                    _hover={{ bg: UniversityColors.lightGray }}
                    _dark={{
                      bg: UniversityColors.white,
                      _hover: {
                        bg: UniversityColors.lightGray
                      }
                    }}
                    transition="background 0.2s"
                  >
                    <Table.Cell py={4} color={UniversityColors.black} _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}>
                      {r.requerimiento?.nombre_requerimiento}
                    </Table.Cell>

                    <Table.Cell textAlign="center" py={4} _dark={{ bg: UniversityColors.white }}>
                      <Button
                        size="sm"
                        bg={UniversityColors.red}
                        color={UniversityColors.white}
                        px={6}
                        borderRadius="md"
                        fontWeight="semibold"
                        transition="all 0.15s"
                        _hover={{
                          bg: UniversityColors.darkRed,
                          transform: "translateY(-2px)",
                        }}
                        _active={{
                          transform: "translateY(0px)",
                        }}
                        onClick={() =>
                          eliminar(r.id_requerimiento_evento)
                        }
                      >
                        Eliminar
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table.Root>
        </Box>
      </Box>
    </Box>
  );
}
