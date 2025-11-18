import { Box, Button, Table, NativeSelect, Heading, Text, Flex } from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import type { ChangeEvent } from "react";
import ClientAxios from "@/config/axios";

// Colores fijos (sin cambios)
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
};

interface Carrera {
  id_carrera: number;
  nombre_carrera: string;
}

interface EventoCarrera {
  id_evento_carrera: number;
  carrera?: Carrera;
}

export default function CarrerasTab({ id }: { id: string }) {
  const [carreras, setCarreras] = useState<EventoCarrera[]>([]);
  const [catalogo, setCatalogo] = useState<Carrera[]>([]);
  const [idCarrera, setIdCarrera] = useState("");

  const load = useCallback(async () => {
    try {
      const c2 = await ClientAxios.get<Carrera[]>(`/carrera`);
      setCatalogo(c2.data);

      const c1 = await ClientAxios.get<EventoCarrera[]>(`/evento-carrera?evento=${id}`);
      setCarreras(c1.data);
    } catch (error) {
      console.error("Error al cargar carreras:", error);
    }
  }, [id]);

  const agregar = async () => {
    if (!idCarrera) return;

    try {
      await ClientAxios.post(`/evento-carrera`, {
        id_evento: Number(id),
        id_carrera: Number(idCarrera),
      });

      setIdCarrera("");
      load();
    } catch (error) {
      console.error("Error al agregar carrera:", error);
    }
  };

  const eliminar = async (id_evento_carrera: number) => {
    try {
      await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
      load();
    } catch (error) {
      console.error("Error al eliminar carrera:", error);
    }
  };

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Box bg={Colors.lightGray} p={10} borderRadius="2xl">

      {/* Header */}
      <Box mb={8} _dark={{ color: Colors.black }}>
        <Heading
          size="xl"
          color={Colors.wine}
          fontWeight="800"
          mb={2}
          letterSpacing="tight"
          _dark={{ color: Colors.wine }}
        >
          Gestión de Carreras
        </Heading>
        <Text fontSize="md" color={Colors.textSecondary} _dark={{ color: Colors.textSecondary }}>
          Asigna las carreras que podrán inscribirse al evento
        </Text>
      </Box>

      {/* CARD FORMULARIO */}
      <Box
        bg={Colors.white}
        p={8}
        borderRadius="2xl"
        border="1px solid"
        borderColor={Colors.borderColor}
        boxShadow="0px 6px 14px rgba(0,0,0,0.08)"
        mb={8}
        _dark={{ bg: Colors.white, borderColor: Colors.borderColor }}
      >
        <Flex gap={6} direction={{ base: "column", md: "row" }} align="end">
          
          {/* Select Carrera */}
          <Box flex={1}>
            <Text
              fontSize="sm"
              fontWeight="700"
              color={Colors.black}
              mb={2}
              _dark={{ color: Colors.black }}
            >
              Seleccionar Carrera
            </Text>

            <NativeSelect.Root size="lg">
              <NativeSelect.Field
                value={idCarrera}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setIdCarrera(e.target.value)
                }
                bg={Colors.white}
                borderColor={Colors.borderColor}
                color={Colors.black}
                borderRadius="lg"
                fontWeight="500"
                _focus={{
                  borderColor: Colors.wine,
                  boxShadow: `0 0 0 1px ${Colors.wine}`,
                }}
                _dark={{
                  bg: Colors.white,
                  borderColor: Colors.borderColor,
                  color: Colors.black
                }}
              >
                <option value="" style={{ color: Colors.black, backgroundColor: Colors.white }}>Seleccione una carrera</option>
                {catalogo.map((c) => (
                  <option key={c.id_carrera} value={c.id_carrera} style={{ color: Colors.black, backgroundColor: Colors.white }}>
                    {c.nombre_carrera}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {/* Botón Agregar */}
          <Button
            bg={Colors.wine}
            color={Colors.white}
            size="lg"
            px={10}
            fontWeight="700"
            borderRadius="lg"
            onClick={agregar}
            disabled={!idCarrera}
            transition="all .2s"
            _hover={{
              bg: Colors.darkWine,
              transform: "translateY(-2px)",
              boxShadow: "lg",
            }}
            _active={{
              transform: "translateY(0)",
            }}
          >
            Agregar Carrera
          </Button>
        </Flex>
      </Box>

      {/* Contador */}
      <Flex justify="space-between" align="center" mb={4}>
        <Text fontSize="sm" color={Colors.textSecondary} fontWeight="600" _dark={{ color: Colors.textSecondary }}>
          {carreras.length} {carreras.length === 1 ? "carrera asignada" : "carreras asignadas"}
        </Text>
      </Flex>

      {/* TABLA */}
      <Box
        bg={Colors.white}
        borderRadius="2xl"
        border="1px solid"
        borderColor={Colors.borderColor}
        boxShadow="0px 6px 14px rgba(0,0,0,0.08)"
        overflow="hidden"
        _dark={{ bg: Colors.white, borderColor: Colors.borderColor }}
      >
        {carreras.length === 0 ? (
          <Box textAlign="center" py={16} bg={Colors.white} _dark={{ bg: Colors.white }}>
            <Text fontSize="lg" color={Colors.textSecondary} fontWeight="600" _dark={{ color: Colors.textSecondary }}>
              No hay carreras asignadas
            </Text>
            <Text fontSize="sm" color={Colors.textSecondary} mt={2} _dark={{ color: Colors.textSecondary }}>
              Selecciona una carrera para agregarla
            </Text>
          </Box>
        ) : (
          <Table.Root size="md">
            <Table.Header>
              <Table.Row bg={Colors.lightGray} _dark={{ bg: Colors.lightGray }}>
                <Table.ColumnHeader
                  color={Colors.black}
                  fontWeight="800"
                  py={4}
                  px={6}
                  fontSize="sm"
                  textTransform="uppercase"
                  letterSpacing="wider"
                  _dark={{ color: Colors.black, bg: Colors.lightGray }}
                >
                  Nombre de la Carrera
                </Table.ColumnHeader>
                <Table.ColumnHeader
                  color={Colors.black}
                  fontWeight="800"
                  py={4}
                  px={6}
                  fontSize="sm"
                  textAlign="right"
                  textTransform="uppercase"
                  letterSpacing="wider"
                  _dark={{ color: Colors.black, bg: Colors.lightGray }}
                >
                  Acciones
                </Table.ColumnHeader>
              </Table.Row>
            </Table.Header>

            <Table.Body bg={Colors.white} _dark={{ bg: Colors.white }}>
              {carreras.map((c, idx) => (
                <Table.Row
                  key={c.id_evento_carrera}
                  transition="0.2s"
                  _hover={{ bg: Colors.lightGray }}
                  _dark={{
                    bg: Colors.white,
                    _hover: {
                      bg: Colors.lightGray
                    }
                  }}
                  borderBottom={
                    idx !== carreras.length - 1
                      ? "1px solid " + Colors.mediumGray
                      : "none"
                  }
                >
                  <Table.Cell py={4} px={6} _dark={{ bg: Colors.white }}>
                    <Text
                      fontWeight="600"
                      color={Colors.black}
                      fontSize="md"
                      _dark={{ color: Colors.black }}
                    >
                      {c.carrera?.nombre_carrera}
                    </Text>
                  </Table.Cell>

                  <Table.Cell py={4} px={6} textAlign="right" _dark={{ bg: Colors.white }}>
                    <Button
                      size="sm"
                      bg={Colors.dangerRed}
                      color={Colors.white}
                      borderRadius="lg"
                      fontWeight="700"
                      transition=".2s"
                      _hover={{
                        bg: Colors.dangerRedHover,
                        transform: "scale(1.06)",
                      }}
                      _active={{
                        transform: "scale(0.97)",
                      }}
                      onClick={() => eliminar(c.id_evento_carrera)}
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
    </Box>
  );
}
