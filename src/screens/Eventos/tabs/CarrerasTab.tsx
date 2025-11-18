<<<<<<< HEAD
import { Box, Button, NativeSelect, Table, Flex, Text } from '@chakra-ui/react';
import { useEffect, useState, type ChangeEvent } from 'react';
import ClientAxios from '@/config/axios';
import { Colors } from '@/theme/Colors';
=======
import { Box, Button, Table, NativeSelect, Heading, Text, Flex } from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import type { ChangeEvent } from "react";
import ClientAxios from "@/config/axios";
>>>>>>> develop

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
<<<<<<< HEAD
  const [facultades, setFacultades] = useState<any[]>([]);
  const [carrerasAsignadas, setCarrerasAsignadas] = useState<any[]>([]);
  const [catalogoCarreras, setCatalogoCarreras] = useState<any[]>([]);
  const [evento, setEvento] = useState<any>(null);

  const [idFacultad, setIdFacultad] = useState('');
  const [idCarrera, setIdCarrera] = useState('');

  const load = async () => {
    try {
      const [resFacultades, resAsignadas, resEvento] = await Promise.all([
        ClientAxios.get(`/facultades`),
        ClientAxios.get(`/evento-carrera?evento=${id}`),
        ClientAxios.get(`/eventos/${id}`),
      ]);

      setFacultades(resFacultades.data);
      setCarrerasAsignadas(resAsignadas.data);
      setEvento(resEvento.data);
    } catch (e) {
      console.error('Error en load:', e);
    }
  };

  const cargarCarreras = async (fid: string) => {
    if (!fid) {
      setCatalogoCarreras([]);
      setIdCarrera('');
      return;
    }

    const res = await ClientAxios.get(`/carrera?facultad=${fid}`);
    setCatalogoCarreras(res.data);
  };

  const asignarFacultad = async () => {
    if (!idFacultad) {
      alert('Seleccione una facultad');
      return;
    }

    // SI YA EXISTEN CARRERAS → CONFIRMACIÓN
    if (carrerasAsignadas.length > 0) {
      const ok = confirm(
        'Este evento ya tiene carreras asignadas.\n\nSi asigna una facultad completa, TODAS las carreras serán eliminadas.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    // eliminar todas las carreras del evento
    await ClientAxios.delete(`/evento-carrera?evento=${id}`).catch(() => {});

    // asignar facultad al evento
    await ClientAxios.patch(`/eventos/${id}/facultad`, {
      id_facultad: idFacultad
    });
=======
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
>>>>>>> develop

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

<<<<<<< HEAD
  const agregar = async () => {
    if (!idCarrera) {
      alert('Seleccione una carrera');
      return;
    }

    // SI EL EVENTO TIENE FACULTAD → CONFIRMACIÓN
    if (evento?.facultad) {
      const ok = confirm(
        'Este evento actualmente está asignado a una facultad completa.\n\nSi agrega carreras específicas, la facultad será removida.\n\n¿Desea continuar?'
      );
      if (!ok) return;
    }

    // remover facultad si existe
    await ClientAxios.delete(`/eventos/${id}/facultad`).catch(() => {});

    // agregar carrera
    await ClientAxios.post(`/evento-carrera`, {
      id_evento: id,
      id_carrera: idCarrera,
    });

    load();
  };

  const eliminar = async (id_evento_carrera: string) => {
    await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
    load();
=======
  const eliminar = async (id_evento_carrera: number) => {
    try {
      await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
      load();
    } catch (error) {
      console.error("Error al eliminar carrera:", error);
    }
>>>>>>> develop
  };

  useEffect(() => {
    load();
<<<<<<< HEAD
  }, [id]);

  return (
    <Box>
      <Flex direction={{ base: 'column', md: 'row' }} gap={4}>
        {/* SELECT FACULTAD */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Facultad
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idFacultad}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                const fid = e.target.value;
                setIdFacultad(fid);
                cargarCarreras(fid);
              }}
            >
              <option value="">Seleccione facultad</option>
              {facultades.map((f) => (
                <option key={f.id_facultad} value={f.id_facultad}>
                  {f.nombre_facultad}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            onClick={asignarFacultad}
            disabled={!idFacultad}
          >
            Asignar Facultad Completa
          </Button>
        </Box>

        {/* SELECT CARRERA */}
        <Box flex={1}>
          <Text mb={2} fontWeight="medium" color={Colors.labelColor}>
            Carrera
          </Text>
          <NativeSelect.Root size="lg">
            <NativeSelect.Field
              value={idCarrera}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setIdCarrera(e.target.value)
              }
            >
              <option value="">Seleccione carrera</option>
              {catalogoCarreras.map((c) => (
                <option key={c.id_carrera} value={c.id_carrera}>
                  {c.nombre_carrera}
                </option>
              ))}
            </NativeSelect.Field>
          </NativeSelect.Root>

          <Button
            mt={2}
            w="100%"
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            onClick={agregar}
            disabled={!idCarrera}
          >
            Agregar Carrera
          </Button>
        </Box>
      </Flex>

      {/* TABLA */}
      <Table.Root mt={6} variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Carrera Asignada</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>

        <Table.Body>
          {carrerasAsignadas.map((c) => (
            <Table.Row key={c.id_evento_carrera}>
              <Table.Cell>{c.carrera?.nombre_carrera}</Table.Cell>
              <Table.Cell>
                <Button
                  size="sm"
                  colorScheme="red"
                  onClick={() => eliminar(c.id_evento_carrera)}
=======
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
>>>>>>> develop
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
