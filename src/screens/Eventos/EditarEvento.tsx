import {
  Box,
  Flex,
  Grid,
  GridItem,
  Heading,
  Field,
  Input,
  Textarea,
  NativeSelect,
  Button,
  Table,
  IconButton,
  HStack,
  Tag,
  Alert,
  Checkbox,
  Spinner,
  Center,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import { Colors } from "@/theme/Colors";
import ClientAxios from "@/config/axios";

type TipoParticipante = "ESTUDIANTE" | "DOCENTE" | "EXTERNO";

type Tarifa = {
  id_tarifa_evento: number;
  tipo_participante: TipoParticipante;
  monto: number;
};

type Carrera = {
  id_carrera: number;
  nombre_carrera: string;
};

type CarreraEvento = {
  id_evento_carrera: number;
  carrera: Carrera;
};

type RequisitoCatalogo = {
  id_requerimiento: number;
  nombre: string;
};

type RequisitoEvento = {
  id_requerimiento_evento: number;
  nombre: string;
};

type EventoForm = {
  nombre_evento: string;
  descripcion: string;
  contenidos: string;
  modalidad: "PRESENCIAL" | "VIRTUAL" | "HIBRIDO";
  lugar: string;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripcion: string;
  fecha_fin_inscripcion: string;
  es_gratuito: boolean;
  permite_externos: boolean;
};

export default function EditarEvento() {
  const { id } = useParams<{ id: string }>();

  const [evento, setEvento] = useState<EventoForm | null>(null);

  // imagen solo de ejemplo (no backend todavía)
  const [imagenPreview] = useState<string | null>(null);

  // catálogos
  const [carrerasCatalogo, setCarrerasCatalogo] = useState<Carrera[]>([]);
  const [requisitosCatalogo, setRequisitosCatalogo] = useState<RequisitoCatalogo[]>([]);

  // tarifas del evento
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [tipoParticipante, setTipoParticipante] =
    useState<TipoParticipante>("ESTUDIANTE");
  const [valorTarifa, setValorTarifa] = useState<string>("");

  // carreras asociadas al evento
  const [carrerasEvento, setCarrerasEvento] = useState<CarreraEvento[]>([]);
  const [idCarreraSeleccionada, setIdCarreraSeleccionada] = useState<string>("");

  // requisitos asociados al evento
  const [requisitosEvento, setRequisitosEvento] = useState<RequisitoEvento[]>([]);
  const [idReqSeleccionado, setIdReqSeleccionado] = useState<string>("");

  // estados de carga / guardado
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // alertas
  const [alerta, setAlerta] = useState<{
    status: "success" | "error" | "info";
    title: string;
    description?: string;
  } | null>(null);

  const showAlert = (
    status: "success" | "error" | "info",
    title: string,
    description?: string
  ) => {
    setAlerta({ status, title, description });
    setTimeout(() => setAlerta(null), 3500);
  };

  // Helpers para recargar partes específicas
  const loadTarifas = async () => {
    if (!id) return;
    const { data } = await ClientAxios.get(`/eventos/${id}/tarifas`);
    setTarifas(data || []);
  };

  const loadCarrerasEvento = async () => {
    if (!id) return;
    const { data } = await ClientAxios.get(`/evento-carrera?evento=${id}`);
    setCarrerasEvento(data || []);
  };

  const loadRequisitosEvento = async () => {
    if (!id) return;
    const { data } = await ClientAxios.get(`/eventos/${id}/requisitos`);
    setRequisitosEvento(data || []);
  };

  const loadCatalogos = async () => {
    const [carrerasRes, requisitosRes] = await Promise.all([
      ClientAxios.get("/carrera"),
      ClientAxios.get("/requerimiento"),
    ]);
    setCarrerasCatalogo(carrerasRes.data || []);
    setRequisitosCatalogo(requisitosRes.data || []);
  };

  const loadEvento = async () => {
    if (!id) return;
    const { data } = await ClientAxios.get(`/eventos/${id}`);

    // Normalización de fechas: nos quedamos con YYYY-MM-DD
    const toDateInput = (value?: string | null) =>
      value ? value.toString().slice(0, 10) : "";

    const form: EventoForm = {
      nombre_evento: data.nombre_evento ?? "",
      descripcion: data.descripcion ?? "",
      contenidos: data.contenidos ?? "",
      modalidad: (data.modalidad as EventoForm["modalidad"]) || "PRESENCIAL",
      lugar: data.lugar ?? "",
      fecha_inicio: toDateInput(data.fecha_inicio),
      fecha_fin: toDateInput(data.fecha_fin),
      fecha_inicio_inscripcion: toDateInput(data.fecha_inicio_inscripcion),
      fecha_fin_inscripcion: toDateInput(data.fecha_fin_inscripcion),
      // si todavía no existen en BD, se manejarán solo en frontend
      es_gratuito: !!data.es_gratuito,
      permite_externos: !!data.permite_externos,
    };

    setEvento(form);
  };

  const loadTodo = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadEvento(),
        loadTarifas(),
        loadCarrerasEvento(),
        loadRequisitosEvento(),
        loadCatalogos(),
      ]);
    } catch (error) {
      console.error("Error al cargar datos del evento:", error);
      showAlert(
        "error",
        "Error al cargar el evento",
        "Verifica que el backend esté ejecutándose y que el ID del evento sea válido."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTodo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // handlers de cambios en campos del evento
  const handleChange =
    (field: keyof EventoForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!evento) return;
      const value =
        e.target.type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : e.target.value;
      setEvento((prev) =>
        prev ? { ...prev, [field]: value } : prev
      );
    };

  // TARIFAS
  const handleAgregarTarifa = async () => {
    if (!id) return;
    if (!valorTarifa) {
      showAlert("error", "Ingresa un valor para la tarifa.");
      return;
    }

    const yaExiste = tarifas.some(
      (t) => t.tipo_participante === tipoParticipante
    );
    if (yaExiste) {
      showAlert(
        "error",
        "Ya existe una tarifa para ese tipo de participante."
      );
      return;
    }

    try {
      await ClientAxios.post(`/eventos/${id}/tarifas`, {
        tipo_participante: tipoParticipante,
        monto: Number(valorTarifa),
      });
      setValorTarifa("");
      await loadTarifas();
      showAlert("success", "Tarifa agregada correctamente.");
    } catch (error) {
      console.error("Error al agregar tarifa:", error);
      showAlert("error", "No se pudo agregar la tarifa.");
    }
  };

  const handleEliminarTarifa = async (id_tarifa_evento: number) => {
    if (!id) return;
    try {
      await ClientAxios.delete(
        `/eventos/${id}/tarifas/${id_tarifa_evento}`
      );
      await loadTarifas();
      showAlert("success", "Tarifa eliminada correctamente.");
    } catch (error) {
      console.error("Error al eliminar tarifa:", error);
      showAlert("error", "No se pudo eliminar la tarifa.");
    }
  };

  // CARRERAS
  const handleAgregarCarrera = async () => {
    if (!id) return;
    if (!idCarreraSeleccionada) {
      showAlert("error", "Selecciona una carrera para agregar.");
      return;
    }

    const idCarreraNum = Number(idCarreraSeleccionada);

    const yaExiste = carrerasEvento.some(
      (c) => c.carrera?.id_carrera === idCarreraNum
    );
    if (yaExiste) {
      showAlert("error", "Esa carrera ya está asignada al evento.");
      return;
    }

    try {
      await ClientAxios.post(`/evento-carrera`, {
        id_evento: id, // en tu frontend anterior usabas Number(id), aquí enviamos el uuid
        id_carrera: idCarreraNum,
      });
      setIdCarreraSeleccionada("");
      await loadCarrerasEvento();
      showAlert("success", "Carrera agregada correctamente.");
    } catch (error) {
      console.error("Error al agregar carrera:", error);
      showAlert("error", "No se pudo agregar la carrera.");
    }
  };

  const handleEliminarCarrera = async (id_evento_carrera: number) => {
    try {
      await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
      await loadCarrerasEvento();
      showAlert("success", "Carrera eliminada correctamente.");
    } catch (error) {
      console.error("Error al eliminar carrera:", error);
      showAlert("error", "No se pudo eliminar la carrera.");
    }
  };

  // REQUISITOS
  const handleAgregarRequisito = async () => {
    if (!id) return;
    if (!idReqSeleccionado) {
      showAlert("error", "Selecciona un requisito para agregar.");
      return;
    }

    const idReqNum = Number(idReqSeleccionado);

    const yaExiste = requisitosEvento.some(
      (r) => r.id_requerimiento_evento === idReqNum
    );
    // OJO: aquí depende de cómo devuelva el backend; si no coincide el ID, igual el backend controla duplicados.
    // Lo dejamos simple para no chocar.

    try {
      await ClientAxios.post(`/eventos/${id}/requisitos`, {
        id_requerimiento: idReqNum,
      });
      setIdReqSeleccionado("");
      await loadRequisitosEvento();
      showAlert("success", "Requisito agregado correctamente.");
    } catch (error) {
      console.error("Error al agregar requisito:", error);
      showAlert("error", "No se pudo agregar el requisito.");
    }
  };

  const handleEliminarRequisito = async (id_requerimiento_evento: number) => {
    if (!id) return;
    try {
      await ClientAxios.delete(
        `/eventos/${id}/requisitos/${id_requerimiento_evento}`
      );
      await loadRequisitosEvento();
      showAlert("success", "Requisito eliminado correctamente.");
    } catch (error) {
      console.error("Error al eliminar requisito:", error);
      showAlert("error", "No se pudo eliminar el requisito.");
    }
  };

  // GUARDAR EVENTO
  const handleGuardarEvento = async () => {
    if (!id || !evento) return;
    try {
      setSaving(true);
      await ClientAxios.patch(`/eventos/${id}`, {
        ...evento,
      });
      showAlert("success", "Datos del evento actualizados correctamente.");
    } catch (error) {
      console.error("Error al guardar evento:", error);
      showAlert(
        "error",
        "Error al guardar el evento",
        "Revisa la consola para más detalles."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !evento) {
    return (
      <Box bg={Colors.pageBgColor} minH="100vh">
        <NavBar />
        <Center h="70vh">
          <Spinner size="xl" color={Colors.primaryColor} />
        </Center>
      </Box>
    );
  }

  return (
    <Box bg={Colors.pageBgColor} minH="100vh">
      <NavBar />

      <Box maxW="1100px" mx="auto" px={{ base: 4, md: 6 }} py={8}>
        <Heading size="2xl" mb={6} textAlign="center" color={Colors.labelColor}>
          Configuración completa del evento
        </Heading>

        {alerta && (
          <Alert.Root
            status={alerta.status}
            mb={4}
            borderRadius="lg"
            variant="subtle"
          >
            <Alert.Indicator />
            <Alert.Title>{alerta.title}</Alert.Title>
            {alerta.description && (
              <Alert.Description>{alerta.description}</Alert.Description>
            )}
          </Alert.Root>
        )}

        {/* PARTE SUPERIOR: imagen + datos generales */}
        <Grid
          templateColumns={{ base: "1fr", md: "260px 1fr" }}
          gap={6}
          mb={8}
          alignItems="flex-start"
        >
          {/* Imagen del evento */}
          <Box
            bg="gray.100"
            borderRadius="xl"
            h="260px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            border="1px dashed"
            borderColor="gray.300"
          >
            {imagenPreview ? (
              <img
                src={imagenPreview}
                alt="Imagen del evento"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "16px",
                }}
              />
            ) : (
              <Box textAlign="center" color="gray.500">
                <Heading size="sm" mb={2}>
                  Imagen del evento
                </Heading>
                <Box fontSize="xs">
                  Solo de ejemplo (no guarda ni sube archivo)
                </Box>
              </Box>
            )}
          </Box>

          {/* Nombre + descripción + lugar */}
          <Box
            bg={Colors.cardBgColor || "white"}
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Field.Root mb={4}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Nombre del evento
              </Field.Label>
              <Input
                value={evento.nombre_evento}
                onChange={handleChange("nombre_evento")}
                color="black"
              />
            </Field.Root>

            <Field.Root mb={4}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Descripción
              </Field.Label>
              <Textarea
                value={evento.descripcion}
                onChange={handleChange("descripcion")}
                minH="90px"
                color="black"
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color={Colors.labelColor} mb={1}>
                Lugar
              </Field.Label>
              <Input
                value={evento.lugar}
                onChange={handleChange("lugar")}
                color="black"
              />
            </Field.Root>
          </Box>
        </Grid>

        {/* CONTENIDOS + REQUISITOS */}
        <Grid
          templateColumns={{ base: "1fr", md: "1.2fr 1fr" }}
          gap={6}
          mb={8}
          alignItems="stretch"
        >
          {/* Contenidos */}
          <Box
            bg={Colors.cardBgColor || "white"}
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Flex justify="space-between" align="center" mb={3}>
              <Heading size="md" color={Colors.labelColor}>
                Contenidos
              </Heading>
            </Flex>

            <Textarea
              value={evento.contenidos}
              onChange={handleChange("contenidos")}
              minH="140px"
              color="black"
            />
          </Box>

          {/* Requisitos (catálogo + seleccionados) */}
          <Box
            bg={Colors.cardBgColor || "white"}
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Flex justify="space-between" align="center" mb={3}>
              <Heading size="md" color={Colors.labelColor}>
                Requisitos para inscribirse
              </Heading>
            </Flex>

            <Field.Root mb={3}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Añadir requisito
              </Field.Label>
              <HStack>
                <NativeSelect.Root flex="1">
                  <NativeSelect.Field
                    value={idReqSeleccionado}
                    onChange={(e) => setIdReqSeleccionado(e.target.value)}
                  >
                    <option value="">Seleccione requisito</option>
                    {requisitosCatalogo.map((r) => (
                      <option
                        key={r.id_requerimiento}
                        value={r.id_requerimiento}
                      >
                        {r.nombre}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button onClick={handleAgregarRequisito}>Agregar</Button>
              </HStack>
            </Field.Root>

            <Table.Root mt={3} size="sm">
              <Table.Body>
                {requisitosEvento.map((r) => (
                  <Table.Row key={r.id_requerimiento_evento}>
                    <Table.Cell>{r.nombre}</Table.Cell>
                    <Table.Cell textAlign="right">
                      <IconButton
                        aria-label="Eliminar requisito"
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          handleEliminarRequisito(r.id_requerimiento_evento)
                        }
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
                {requisitosEvento.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={2} color="gray.500">
                      Sin requisitos agregados todavía.
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Root>
          </Box>
        </Grid>

        {/* MODALIDAD + FECHAS */}
        <Box
          bg={Colors.cardBgColor || "white"}
          borderRadius="2xl"
          boxShadow="md"
          p={5}
          mb={8}
        >
          <Heading size="md" mb={4} color={Colors.labelColor}>
            Modalidad y fechas
          </Heading>

          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4}>
            <GridItem>
              <Field.Root>
                <Field.Label color={Colors.labelColor} mb={1}>
                  Modalidad
                </Field.Label>
                <NativeSelect.Root size="lg">
                  <NativeSelect.Field
                    value={evento.modalidad}
                    onChange={(e) =>
                      setEvento((prev) =>
                        prev
                          ? {
                              ...prev,
                              modalidad: e.target
                                .value as EventoForm["modalidad"],
                            }
                          : prev
                      )
                    }
                  >
                    <option value="PRESENCIAL">Presencial</option>
                    <option value="VIRTUAL">Virtual</option>
                    <option value="HIBRIDO">Híbrido</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>
            </GridItem>

            <GridItem>
              <Field.Root>
                <Field.Label color={Colors.labelColor} mb={1}>
                  Configuración adicional
                </Field.Label>
                <HStack mt={1}>
                  <Checkbox.Root
                    checked={evento.es_gratuito}
                    onCheckedChange={(checked) =>
                      setEvento((prev) =>
                        prev
                          ? { ...prev, es_gratuito: !!checked }
                          : prev
                      )
                    }
                    colorPalette="blue"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>Gratuito</Checkbox.Label>
                  </Checkbox.Root>
                  <Checkbox.Root
                    checked={evento.permite_externos}
                    onCheckedChange={(checked) =>
                      setEvento((prev) =>
                        prev
                          ? { ...prev, permite_externos: !!checked }
                          : prev
                      )
                    }
                    colorPalette="blue"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>Permite externos</Checkbox.Label>
                  </Checkbox.Root>
                </HStack>
              </Field.Root>
            </GridItem>
          </Grid>

          <Box borderBottom="1px" borderColor="gray.200" my={4} />

          <Grid templateColumns={{ base: "1fr", md: "repeat(4, 1fr)" }} gap={4}>
            <Field.Root>
              <Field.Label color={Colors.labelColor} mb={1}>
                Fecha inicio evento
              </Field.Label>
              <Input
                type="date"
                value={evento.fecha_inicio}
                onChange={handleChange("fecha_inicio")}
                color="black"
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color={Colors.labelColor} mb={1}>
                Fecha fin evento
              </Field.Label>
              <Input
                type="date"
                value={evento.fecha_fin}
                onChange={handleChange("fecha_fin")}
                color="black"
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color={Colors.labelColor} mb={1}>
                Inicio inscripciones
              </Field.Label>
              <Input
                type="date"
                value={evento.fecha_inicio_inscripcion}
                onChange={handleChange("fecha_inicio_inscripcion")}
                color="black"
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color={Colors.labelColor} mb={1}>
                Fin inscripciones
              </Field.Label>
              <Input
                type="date"
                value={evento.fecha_fin_inscripcion}
                onChange={handleChange("fecha_fin_inscripcion")}
                color="black"
              />
            </Field.Root>
          </Grid>
        </Box>

        {/* CARRERAS + TARIFAS */}
        <Grid
          templateColumns={{ base: "1fr", md: "1fr 1fr" }}
          gap={6}
          mb={10}
        >
          {/* Carreras */}
          <Box
            bg={Colors.cardBgColor || "white"}
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" mb={4} color={Colors.labelColor}>
              Carreras permitidas
            </Heading>

            <Field.Root mb={3}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Añadir carrera
              </Field.Label>
              <HStack>
                <NativeSelect.Root flex="1">
                  <NativeSelect.Field
                    value={idCarreraSeleccionada}
                    onChange={(e) =>
                      setIdCarreraSeleccionada(e.target.value)
                    }
                  >
                    <option value="">Seleccione carrera</option>
                    {carrerasCatalogo.map((c) => (
                      <option key={c.id_carrera} value={c.id_carrera}>
                        {c.nombre_carrera}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Button onClick={handleAgregarCarrera}>Agregar</Button>
              </HStack>
            </Field.Root>

            <Table.Root mt={3} size="sm">
              <Table.Body>
                {carrerasEvento.map((c) => (
                  <Table.Row key={c.id_evento_carrera}>
                    <Table.Cell>{c.carrera?.nombre_carrera}</Table.Cell>
                    <Table.Cell textAlign="right">
                      <IconButton
                        aria-label="Eliminar carrera"
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          handleEliminarCarrera(c.id_evento_carrera)
                        }
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
                {carrerasEvento.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={2} color="gray.500">
                      Ninguna carrera asignada aún.
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Root>
          </Box>

          {/* Tarifas */}
          <Box
            bg={Colors.cardBgColor || "white"}
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" mb={4} color={Colors.labelColor}>
              Tarifas por tipo de participante
            </Heading>

            <Field.Root mb={3}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Tipo de participante
              </Field.Label>
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={tipoParticipante}
                  onChange={(e) =>
                    setTipoParticipante(e.target.value as TipoParticipante)
                  }
                >
                  <option value="ESTUDIANTE">Estudiante</option>
                  <option value="DOCENTE">Docente</option>
                  <option value="EXTERNO">Externo</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Field.Root>

            <Field.Root mb={3}>
              <Field.Label color={Colors.labelColor} mb={1}>
                Valor de la tarifa (USD)
              </Field.Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={valorTarifa}
                onChange={(e) => setValorTarifa(e.target.value)}
                color="black"
              />
            </Field.Root>

            <Button onClick={handleAgregarTarifa}>Agregar tarifa</Button>

            <Table.Root mt={4} size="sm">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>Tipo</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="right">
                    Valor
                  </Table.ColumnHeader>
                  <Table.ColumnHeader />
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {tarifas.map((t) => (
                  <Table.Row key={t.id_tarifa_evento}>
                    <Table.Cell>
                      <Tag.Root>{t.tipo_participante}</Tag.Root>
                    </Table.Cell>
                    <Table.Cell textAlign="right">
                      ${t.monto.toFixed(2)}
                    </Table.Cell>
                    <Table.Cell textAlign="right">
                      <IconButton
                        aria-label="Eliminar tarifa"
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          handleEliminarTarifa(t.id_tarifa_evento)
                        }
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
                {tarifas.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={3} color="gray.500">
                      No hay tarifas configuradas aún.
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Root>
          </Box>
        </Grid>

        {/* BOTONES FINALES */}
        <Flex justify="flex-end" gap={3}>
          <Button
            variant="outline"
            colorScheme="gray"
            onClick={() => {
              void loadTodo();
              showAlert(
                "info",
                "Datos recargados desde el backend",
                "Se restauró la información real del evento."
              );
            }}
          >
            Restaurar desde backend
          </Button>
          <Button
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor || Colors.primaryColor }}
            onClick={handleGuardarEvento}
            loading={saving}
          >
            Guardar cambios
          </Button>
        </Flex>
      </Box>
    </Box>
  );
}
