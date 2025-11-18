import {
  Box,
  Flex,
  Grid,
  GridItem,
  Heading,
  Image,
  Field,
  Input,
  Textarea,
  NativeSelect,
  Button,
  Table,
  IconButton,
  HStack,
  Alert,
  Checkbox,
  Spinner,
  Center,
  Tag,
  VStack
} from "@chakra-ui/react";
import ImageUploaderEvento from "@/components/ui/imageUploaderEvento";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import NavBar from "@/components/ui/NavBar";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";

// =========================================================
// TYPES
// =========================================================

type TipoParticipante = "ESTUDIANTE" | "DOCENTE" | "EXTERNO";

type Tarifa = {
  id_tarifa_evento: number;
  tipo_participante: TipoParticipante;
  monto: number;
};

type Facultad = {
  id_facultad: number;
  nombre_facultad: string;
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

// Usuario type added to fix "Cannot find name 'Usuario'" error
type Usuario = {
  id_usuario: number;
  archivo_foto_perfil?: string | null;
};

type EventoForm = {
  nombre_evento: string;
  descripcion: string;
  contenidos: string;
  objetivos: string;
  imagen_url: string;

  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripcion: string;
  fecha_fin_inscripcion: string;

  requiere_nota: boolean;
  nota_aprobacion: number | null;

  requiere_asistencia: boolean;
  asistencia_minima_pct: number | null;

  cupo_maximo: number;

  id_facultad: string | null;
};

// =========================================================
// COMPONENTE PRINCIPAL
// =========================================================

export default function EditarEvento() {
  const { id } = useParams<{ id: string }>();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [evento, setEvento] = useState<EventoForm | null>(null);

  const [facultades, setFacultades] = useState<Facultad[]>([]);
  const [carrerasFiltradas, setCarrerasFiltradas] = useState<Carrera[]>([]);
  const [carrerasEvento, setCarrerasEvento] = useState<CarreraEvento[]>([]);
  const [idCarreraSeleccionada, setIdCarreraSeleccionada] = useState("");

  const [requisitosCatalogo, setRequisitosCatalogo] = useState<
    RequisitoCatalogo[]
  >([]);
  const [requisitosEvento, setRequisitosEvento] = useState<
    RequisitoEvento[]
  >([]);
  const [idReqSeleccionado, setIdReqSeleccionado] = useState("");

  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [tipoParticipante, setTipoParticipante] =
    useState<TipoParticipante>("ESTUDIANTE");
  const [valorTarifa, setValorTarifa] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  // =========================================================
  // LOADERS
  // =========================================================

  const loadFacultades = async () => {
    const { data } = await ClientAxios.get("/facultades");
    setFacultades(data);
  };

  const loadCarrerasFiltradas = async (idFacultad: string) => {
    if (!idFacultad) return setCarrerasFiltradas([]);

    const { data } = await ClientAxios.get(
      `/carrera?facultad=${idFacultad}`
    );
    setCarrerasFiltradas(data);
  };

  const loadCarrerasEvento = async () => {
    const { data } = await ClientAxios.get(`/evento-carrera?evento=${id}`);
    setCarrerasEvento(data);
  };

  const loadTarifas = async () => {
    const { data } = await ClientAxios.get(`/eventos/${id}/tarifas`);
    setTarifas(data || []);
  };

  const loadRequisitosCatalogo = async () => {
    const { data } = await ClientAxios.get("/requerimiento");
    setRequisitosCatalogo(data || []);
  };

  const loadRequisitosEvento = async () => {
    const { data } = await ClientAxios.get(`/eventos/${id}/requisitos`);
    setRequisitosEvento(data || []);
  };

  const loadEvento = async () => {
    const { data } = await ClientAxios.get(`/eventos/${id}`);

    const toDate = (v: any) => (v ? v.toString().slice(0, 10) : "");

    setEvento({
      nombre_evento: data.nombre_evento,
      descripcion: data.descripcion ?? "",
      contenidos: data.contenidos ?? "",
      objetivos: data.objetivos ?? "",
      imagen_url: data.imagen_url ?? "",

      fecha_inicio: toDate(data.fecha_inicio),
      fecha_fin: toDate(data.fecha_fin),
      fecha_inicio_inscripcion: toDate(data.fecha_inicio_inscripcion),
      fecha_fin_inscripcion: toDate(data.fecha_fin_inscripcion),

      requiere_nota: !!data.requiere_nota,
      nota_aprobacion: data.nota_aprobacion ?? null,

      requiere_asistencia: !!data.requiere_asistencia,
      asistencia_minima_pct: data.asistencia_minima_pct ?? null,

      cupo_maximo: data.cupo_maximo,

      id_facultad: data.facultad ? String(data.facultad.id_facultad) : null,
    });

    if (data.facultad) {
      await loadCarrerasFiltradas(data.facultad.id_facultad);
    }
  };

  const loadTodo = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadFacultades(),
        loadEvento(),
        loadCarrerasEvento(),
        loadTarifas(),
        loadRequisitosCatalogo(),
        loadRequisitosEvento(),
      ]);
    } catch (error) {
      showAlert("error", "Error al cargar datos del evento");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTodo();
  }, [id]);

  // =========================================================
  // HANDLERS
  // =========================================================

  const handleChange =
    (field: keyof EventoForm) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!evento) return;
        const value = e.target.type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : e.target.value;

        setEvento({ ...evento, [field]: value });
      };

  const handleChangeFacultad = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    if (!evento) return;

    const idFacultad = e.target.value || null;
    setEvento({ ...evento, id_facultad: idFacultad });

    if (idFacultad) await loadCarrerasFiltradas(idFacultad);
    else setCarrerasFiltradas([]);
  };

  // --------- CARRERAS ---------

  const handleAgregarCarrera = async () => {
    if (!idCarreraSeleccionada) {
      return showAlert("error", "Seleccione una carrera.");
    }

    const idCarrera = Number(idCarreraSeleccionada);

    const yaExiste = carrerasEvento.some(
      (c) => c.carrera.id_carrera === idCarrera
    );
    if (yaExiste) return showAlert("error", "Esa carrera ya está agregada.");

    try {
      await ClientAxios.post(
        "/evento-carrera",
        {
          id_evento: id,
          id_carrera: idCarrera,
        },
        { headers: { "Content-Type": "application/json" } }
      );

      await loadCarrerasEvento();
      setIdCarreraSeleccionada("");

      showAlert("success", "Carrera agregada.");
    } catch (error) {
      console.error("Error carrera:", error);
      showAlert("error", "No se pudo agregar la carrera.");
    }
  };

  const handleEliminarCarrera = async (id_evento_carrera: number) => {
    try {
      await ClientAxios.delete(`/evento-carrera/${id_evento_carrera}`);
      await loadCarrerasEvento();
      showAlert("success", "Carrera eliminada.");
    } catch {
      showAlert("error", "Error al eliminar carrera.");
    }
  };

  // ---------- REQUISITOS ----------

  const handleAgregarRequisito = async () => {
    if (!idReqSeleccionado)
      return showAlert("error", "Seleccione un requisito.");

    try {
      await ClientAxios.post(
        `/eventos/${id}/requisitos`,
        {
          id_requerimiento: Number(idReqSeleccionado),
        },
        { headers: { "Content-Type": "application/json" } }
      );

      await loadRequisitosEvento();
      setIdReqSeleccionado("");

      showAlert("success", "Requisito agregado.");
    } catch (error) {
      console.error("Error requisito:", error);
      showAlert("error", "Error al agregar requisito.");
    }
  };

  const handleEliminarRequisito = async (id_requ: number) => {
    try {
      await ClientAxios.delete(
        `/eventos/${id}/requisitos/${id_requ}`
      );

      await loadRequisitosEvento();
      showAlert("success", "Requisito eliminado.");
    } catch {
      showAlert("error", "Error al eliminar requisito.");
    }
  };

  // ---------- TARIFAS ----------

  const handleAgregarTarifa = async () => {
    if (!valorTarifa || Number(valorTarifa) <= 0) {
      return showAlert("error", "Ingrese un monto válido.");
    }

    const yaExiste = tarifas.some(
      (t) => t.tipo_participante === tipoParticipante
    );
    if (yaExiste) {
      return showAlert("error", "Ya existe tarifa para ese tipo.");
    }

    try {
      await ClientAxios.post(
        `/eventos/${id}/tarifas`,
        {
          tipo_participante: tipoParticipante,
          monto: Number(valorTarifa),
        },
        { headers: { "Content-Type": "application/json" } }
      );

      await loadTarifas();
      setValorTarifa("");

      showAlert("success", "Tarifa agregada.");
    } catch (error) {
      console.error("Error tarifa:", error);
      showAlert("error", "No se pudo agregar la tarifa.");
    }
  };

  const handleEliminarTarifa = async (tarifaId: number) => {
    try {
      await ClientAxios.delete(
        `/eventos/${id}/tarifas/${tarifaId}`
      );
      await loadTarifas();
      showAlert("success", "Tarifa eliminada.");
    } catch {
      showAlert("error", "No se pudo eliminar la tarifa.");
    }
  };

  // ---------- GUARDAR EVENTO ----------

  const handleGuardarEvento = async () => {
    if (!evento) return;

    try {
      setSaving(true);

      await ClientAxios.patch(
        `/eventos/${id}`,
        {
          ...evento,
          nota_aprobacion: evento.requiere_nota
            ? Number(evento.nota_aprobacion)
            : null,
          asistencia_minima_pct: evento.requiere_asistencia
            ? Number(evento.asistencia_minima_pct)
            : null,
          cupo_maximo: Number(evento.cupo_maximo),
        },
        { headers: { "Content-Type": "application/json" } }
      );

      showAlert("success", "Evento actualizado correctamente.");
    } catch (error) {
      console.error("Error guardar:", error);
      showAlert("error", "No se pudo guardar el evento.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // RENDER PRINCIPAL
  // =========================================================

  if (loading || !evento) {
    return (
      <Box bg="white" minH="100vh">
        <NavBar />
        <Center h="70vh">
          <Spinner size="xl" />
        </Center>
      </Box>
    );
  }

  // =========================================================
  // UI FINAL
  // =========================================================

  return (
    <Box bg="white" minH="100vh">
      <NavBar />

      <Box maxW="1100px" mx="auto" px={6} py={8}>
        <Heading size="2xl" mb={6} textAlign="center" color="black">
          Configuración completa del evento
        </Heading>

        {/* ALERTAS */}
        {alerta && (
          <Alert.Root status={alerta.status} variant="subtle" mb={4}>
            <Alert.Indicator />
            <Alert.Title>{alerta.title}</Alert.Title>
            {alerta.description && (
              <Alert.Description>{alerta.description}</Alert.Description>
            )}
          </Alert.Root>
        )}

        {/* ======================================================
            SECCIÓN SUPERIOR: IMAGEN + DATOS GENERALES
        ====================================================== */}
        <Grid
          templateColumns={{ base: "1fr", md: "260px 1fr" }}
          gap={6}
          mb={8}
        >
          {/* Imagen del evento */}
          <Box
            h="260px"
            bg="#f3f3f3"
            borderRadius="2xl"
            border="1px dashed #ccc"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            color="gray.600"
            p={4}
          >
           

            <Image
              borderRadius="lg"
              boxSize="180px"
              objectFit="cover"
              src={evento.imagen_url || "https://via.placeholder.com/180?text=Sin+Imagen"}
              alt="Imagen evento"
              mb={3}
            />

            <ImageUploaderEvento
              eventoId={id!}
              onUpload={(url) => setEvento(prev => prev ? { ...prev, imagen_url: url } : prev)}
            />
          </Box>




          {/* Datos principales */}
          <Box
            bg="white"
            border="1px solid #e5e5e5"
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Field.Root mb={4}>
              <Field.Label color="black">Nombre del evento</Field.Label>
              <Input
                color="black"
                value={evento.nombre_evento}
                onChange={handleChange("nombre_evento")}
              />
            </Field.Root>

            <Field.Root mb={4}>
              <Field.Label color="black">Descripción</Field.Label>
              <Textarea
                color="black"
                value={evento.descripcion}
                onChange={handleChange("descripcion")}
              />
            </Field.Root>

            <Field.Root mb={4}>
              <Field.Label color="black">Objetivos</Field.Label>
              <Textarea
                color="black"
                value={evento.objetivos}
                onChange={handleChange("objetivos")}
              />
            </Field.Root>
          </Box>
        </Grid>

        {/* ======================================================
            CONTENIDOS + REQUISITOS
        ====================================================== */}
        <Grid
          templateColumns={{ base: "1fr", md: "1.2fr 1fr" }}
          gap={6}
          mb={8}
        >
          {/* Contenidos */}
          <Box
            bg="white"
            border="1px solid #e5e5e5"
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" color="black" mb={3}>
              Contenidos
            </Heading>
            <Textarea
              minH="150px"
              color="black"
              value={evento.contenidos}
              onChange={handleChange("contenidos")}
            />
          </Box>

          {/* Requisitos */}
          <Box
            bg="white"
            border="1px solid #e5e5e5"
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" color="black" mb={3}>
              Requisitos para inscribirse
            </Heading>

            <HStack mb={3}>
              <NativeSelect.Root flex="1">
                <NativeSelect.Field
                  value={idReqSeleccionado}
                  onChange={(e) => setIdReqSeleccionado(e.target.value)}
                >
                  <option value="">Seleccione requisito</option>
                  {requisitosCatalogo.map((r) => (
                    <option key={r.id_requerimiento} value={r.id_requerimiento}>
                      {r.nombre}
                    </option>
                  ))}
                </NativeSelect.Field>
              </NativeSelect.Root>

              <Button bg="black" color="white" onClick={handleAgregarRequisito}>
                Agregar
              </Button>
            </HStack>

            <Table.Root size="sm">
              <Table.Body>
                {requisitosEvento.length === 0 && (
                  <Table.Row>
                    <Table.Cell color="gray.500">
                      Sin requisitos agregados.
                    </Table.Cell>
                  </Table.Row>
                )}

                {requisitosEvento.map((r) => (
                  <Table.Row key={r.id_requerimiento_evento}>
                    <Table.Cell>{r.nombre}</Table.Cell>
                    <Table.Cell textAlign="right">
                      <IconButton
                        size="xs"
                        variant="ghost"
                        aria-label="Eliminar"
                        onClick={() =>
                          handleEliminarRequisito(r.id_requerimiento_evento)
                        }
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Box>
        </Grid>

        {/* ======================================================
            FACULTAD + CARRERAS + TARIFAS
        ====================================================== */}
        <Grid
          templateColumns={{ base: "1fr", md: "1fr 1fr" }}
          gap={6}
          mb={10}
        >
          {/* Facultad + Carreras */}
          <Box
            bg="white"
            border="1px solid #e5e5e5"
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" mb={3} color="black">
              Facultad del evento
            </Heading>

            <NativeSelect.Root size="lg" mb={4}>
              <NativeSelect.Field
                value={evento.id_facultad ?? ""}
                onChange={handleChangeFacultad}
              >
                <option value="">Evento general (sin facultad)</option>
                {facultades.map((f) => (
                  <option key={f.id_facultad} value={f.id_facultad}>
                    {f.nombre_facultad}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>

            {/* Carreras */}
            <Heading size="sm" mb={3} color="black">
              Carreras permitidas
            </Heading>

            {!evento.id_facultad && (
              <Box color="gray.500">Seleccione una facultad primero.</Box>
            )}

            {evento.id_facultad && (
              <>
                <HStack mb={3}>
                  <NativeSelect.Root flex="1">
                    <NativeSelect.Field
                      value={idCarreraSeleccionada}
                      onChange={(e) =>
                        setIdCarreraSeleccionada(e.target.value)
                      }
                    >
                      <option value="">Seleccione una carrera</option>
                      {carrerasFiltradas.map((c) => (
                        <option key={c.id_carrera} value={c.id_carrera}>
                          {c.nombre_carrera}
                        </option>
                      ))}
                    </NativeSelect.Field>
                  </NativeSelect.Root>

                  <Button
                    bg="black"
                    color="white"
                    onClick={handleAgregarCarrera}
                  >
                    Agregar
                  </Button>
                </HStack>

                <Table.Root size="sm">
                  <Table.Body>
                    {carrerasEvento.length === 0 && (
                      <Table.Row>
                        <Table.Cell color="gray.500">
                          Ninguna carrera asignada.
                        </Table.Cell>
                      </Table.Row>
                    )}

                    {carrerasEvento.map((c) => (
                      <Table.Row key={c.id_evento_carrera}>
                        <Table.Cell>{c.carrera.nombre_carrera}</Table.Cell>
                        <Table.Cell textAlign="right">
                          <IconButton
                            size="xs"
                            variant="ghost"
                            aria-label="Eliminar"
                            onClick={() =>
                              handleEliminarCarrera(c.id_evento_carrera)
                            }
                          />
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </>
            )}
          </Box>

          {/* Tarifas */}
          <Box
            bg="white"
            border="1px solid #e5e5e5"
            borderRadius="2xl"
            boxShadow="md"
            p={5}
          >
            <Heading size="md" mb={3} color="black">
              Tarifas por tipo de participante
            </Heading>

            <Field.Root mb={3}>
              <Field.Label color="black">Tipo de participante</Field.Label>
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={tipoParticipante}
                  onChange={(e) =>
                    setTipoParticipante(
                      e.target.value as TipoParticipante
                    )
                  }
                >
                  <option value="ESTUDIANTE">Estudiante</option>
                  <option value="DOCENTE">Docente</option>
                  <option value="EXTERNO">Externo</option>
                </NativeSelect.Field>
              </NativeSelect.Root>
            </Field.Root>

            <Field.Root mb={3}>
              <Field.Label color="black">Valor de la tarifa (USD)</Field.Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                color="black"
                value={valorTarifa}
                onChange={(e) => setValorTarifa(e.target.value)}
              />
            </Field.Root>

            <Button bg="black" color="white" onClick={handleAgregarTarifa}>
              Agregar tarifa
            </Button>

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
                {tarifas.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={3} color="gray.500">
                      No hay tarifas configuradas.
                    </Table.Cell>
                  </Table.Row>
                )}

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
                        size="xs"
                        variant="ghost"
                        aria-label="Eliminar tarifa"
                        onClick={() =>
                          handleEliminarTarifa(t.id_tarifa_evento)
                        }
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Box>
        </Grid>

        {/* ======================================================
            CERTIFICACIÓN
        ====================================================== */}
        <Box
          bg="white"
          border="1px solid #e5e5e5"
          borderRadius="2xl"
          boxShadow="md"
          p={5}
          mb={10}
        >
          <Heading size="md" mb={3} color="black">
            Reglas de certificación
          </Heading>

          <HStack mb={4}>
            {/* Requiere nota */}
            <Checkbox.Root
              checked={!!evento.requiere_nota}
              onCheckedChange={(next) => {
                const value =
                  typeof next === "boolean" ? next : (next as any)?.checked ?? false;
                setEvento((prev) =>
                  prev ? { ...prev, requiere_nota: value } : prev
                );
              }}
              colorPalette="blue"
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Requiere nota</Checkbox.Label>
            </Checkbox.Root>

            {/* Requiere asistencia */}
            <Checkbox.Root
              checked={!!evento.requiere_asistencia}
              onCheckedChange={(next) => {
                const value =
                  typeof next === "boolean" ? next : (next as any)?.checked ?? false;
                setEvento((prev) =>
                  prev ? { ...prev, requiere_asistencia: value } : prev
                );
              }}
              colorPalette="blue"
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Requiere asistencia</Checkbox.Label>
            </Checkbox.Root>
          </HStack>


          {evento.requiere_nota && (
            <Field.Root mb={3}>
              <Field.Label color="black">Nota mínima (0–100)</Field.Label>
              <Input
                type="number"
                min={0}
                max={100}
                color="black"
                value={evento.nota_aprobacion ?? ""}
                onChange={handleChange("nota_aprobacion")}
              />
            </Field.Root>
          )}

          {evento.requiere_asistencia && (
            <Field.Root mb={3}>
              <Field.Label color="black">
                Asistencia mínima (%)
              </Field.Label>
              <Input
                type="number"
                min={0}
                max={100}
                color="black"
                value={evento.asistencia_minima_pct ?? ""}
                onChange={handleChange("asistencia_minima_pct")}
              />
            </Field.Root>
          )}

          <Field.Root>
            <Field.Label color="black">Cupo máximo</Field.Label>
            <Input
              type="number"
              min={1}
              color="black"
              value={evento.cupo_maximo}
              onChange={(e) =>
                setEvento({
                  ...evento,
                  cupo_maximo: Number(e.target.value),
                })
              }
            />
          </Field.Root>
        </Box>

        {/* ======================================================
            FECHAS — INSCRIPCIÓN + EVENTO
        ====================================================== */}
        <Box
          bg="white"
          border="1px solid #e5e5e5"
          borderRadius="2xl"
          boxShadow="md"
          p={5}
          mb={10}
        >
          <Heading size="md" mb={3} color="black">
            Fechas de inscripción
          </Heading>

          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={4}>
            <Field.Root>
              <Field.Label color="black">
                Inicio inscripciones
              </Field.Label>
              <Input
                type="date"
                color="black"
                value={evento.fecha_inicio_inscripcion}
                onChange={handleChange("fecha_inicio_inscripcion")}
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color="black">
                Fin inscripciones
              </Field.Label>
              <Input
                type="date"
                color="black"
                value={evento.fecha_fin_inscripcion}
                onChange={handleChange("fecha_fin_inscripcion")}
              />
            </Field.Root>
          </Grid>

          <Box borderBottom="1px solid #ddd" my={4} />

          <Heading size="md" mb={3} mt={3} color="black">
            Fechas del evento
          </Heading>

          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={4}>
            <Field.Root>
              <Field.Label color="black">Fecha inicio</Field.Label>
              <Input
                type="date"
                color="black"
                value={evento.fecha_inicio}
                onChange={handleChange("fecha_inicio")}
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color="black">Fecha fin</Field.Label>
              <Input
                type="date"
                color="black"
                value={evento.fecha_fin}
                onChange={handleChange("fecha_fin")}
              />
            </Field.Root>
          </Grid>
        </Box>

        {/* ======================================================
            BOTONES
        ====================================================== */}
        <Flex justify="flex-end" gap={3}>
          <Button
            variant="outline"
            borderColor="black"
            color="black"
            onClick={loadTodo}
          >
            Restaurar
          </Button>

          <Button
            bg="black"
            color="white"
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
