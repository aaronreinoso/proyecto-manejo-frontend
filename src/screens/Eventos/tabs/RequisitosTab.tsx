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
import { useThemeColors } from "../../../hooks/useThemeColors";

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
  const colors = useThemeColors();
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
    } catch (error: unknown) {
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
        bg="white"
        border="1px solid"
        borderColor="gray.200"
        borderRadius="xl"
        p={6}
        boxShadow="sm"
      >
        <Heading
          size="xl"
          mb={4}
          color={colors.primary}
          fontWeight="bold"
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
              color="gray.600"
            >
              Seleccionar requisito del catálogo
            </Text>

            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setIdReq(e.target.value)
                }
                value={idReq}
                bg="white"
                color="gray.800"
                border="2px solid"
                borderColor="gray.200"
                borderRadius="md"
                _hover={{ borderColor: colors.primary }}
                _focus={{
                  borderColor: colors.primary,
                  boxShadow: `0 0 0 1px ${colors.primary}`,
                }}
              >
                <option value="">Seleccione un requisito</option>
                {catalogo.map((r) => (
                  <option key={r.id_requerimiento} value={r.id_requerimiento}>
                    {r.nombre_requerimiento}
                  </option>
                ))}
              </NativeSelect.Field>
            </NativeSelect.Root>
          </Box>

          {/* Botón agregar */}
          <Button
            bg={colors.primary}
            color="white"
            px={8}
            py={6}
            fontWeight="semibold"
            borderRadius="md"
            transition="all 0.2s"
            boxShadow="sm"
            _hover={{
              bg: colors.primaryDark,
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
          color={colors.primary}
          fontWeight="bold"
        >
          Requisitos Asignados
        </Heading>

        <Box
          bg="white"
          border="1px solid"
          borderColor="gray.200"
          borderRadius="xl"
          overflow="hidden"
          boxShadow="sm"
        >
          <Table.Root variant="line">
            <Table.Header bg="gray.50">
              <Table.Row>
                <Table.ColumnHeader
                  color={colors.primary}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  letterSpacing="wide"
                  py={4}
                >
                  Requisito
                </Table.ColumnHeader>

                <Table.ColumnHeader
                  color={colors.primary}
                  fontWeight="bold"
                  fontSize="sm"
                  textTransform="uppercase"
                  textAlign="center"
                  py={4}
                  w="200px"
                >
                  Acciones
                </Table.ColumnHeader>
              </Table.Row>
            </Table.Header>

            <Table.Body bg="white">
              {requisitos.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={2} textAlign="center" py={8}>
                    <Text color="gray.600">
                      No hay requisitos asignados
                    </Text>
                  </Table.Cell>
                </Table.Row>
              ) : (
                requisitos.map((r) => (
                  <Table.Row
                    key={r.id_requerimiento_evento}
                    _hover={{ bg: "gray.50" }}
                    transition="background 0.2s"
                  >
                    <Table.Cell py={4} color="gray.800">
                      {r.requerimiento?.nombre_requerimiento}
                    </Table.Cell>

                    <Table.Cell textAlign="center" py={4}>
                      <Button
                        size="sm"
                        bg="red.600"
                        color="white"
                        px={6}
                        borderRadius="md"
                        fontWeight="semibold"
                        transition="all 0.15s"
                        _hover={{
                          bg: "red.700",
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