import { useState, useEffect, useCallback } from "react";
import { 
  Box, Tabs, Heading, Text, Flex, IconButton, Alert, Badge, 
  SimpleGrid, GridItem, Field, Input, Textarea, Checkbox, 
  Center, Spinner, Image, Button, NativeSelect 
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useThemeColors } from '@/hooks/useThemeColors';
import ClientAxios from "@/config/axios";
import { FaLock, FaArrowLeft, FaListUl, FaDollarSign, FaUsers, FaClock, FaCog } from "react-icons/fa";
import ImageUploaderEvento from "@/components/ui/ImageUploaderEvento";

// Imports de Tabs existentes
import CarrerasTab from './tabs/CarrerasTab';
import TarifasTab from './tabs/TarifasTab';
import PersonalTab from './tabs/PersonalTab';
import RequisitosTab from './tabs/RequisitosTab';

// ----------------------------------------------------------------------
// 1. COMPONENTE INTERNO: GeneralTab
// ----------------------------------------------------------------------

interface GeneralTabProps {
  id: string;
  isLocked: boolean;
  onUpdate?: () => void;
}

interface TipoEvento {
    id_tipo_evento: number;
    nombre_tipo: string;
}

interface EventoData {
  nombre_evento: string;
  descripcion: string;
  contenidos: string;
  objetivos: string;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripcion: string;
  fecha_fin_inscripcion: string;
  requiere_nota: boolean;
  nota_aprobacion: number | null;
  requiere_asistencia: boolean;
  asistencia_minima_pct: number | null;
  cupo_maximo: number;
  numero_horas: number; // <--- 1. NUEVO CAMPO
  imagen_url?: string;
  estado: string;
  modalidad: string;
  id_tipo_evento: number | string;
  tipo_evento?: { id_tipo_evento: number };
}

const formatDateForInput = (dateString: string | Date | null | undefined): string => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toISOString().slice(0, 10);
};

const opcionesModalidad = [
  { label: "Presencial", value: "PRESENCIAL" },
  { label: "Virtual", value: "VIRTUAL" },
  { label: "Híbrido", value: "HIBRIDO" },
];

function GeneralTab({ id, isLocked, onUpdate }: GeneralTabProps) {
  const colors = useThemeColors();
  const [evento, setEvento] = useState<EventoData | null>(null);
  const [tiposList, setTiposList] = useState<TipoEvento[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar Tipos de Evento
  useEffect(() => {
    const fetchTipos = async () => {
        try {
            const { data } = await ClientAxios.get('/tipo-evento');
            setTiposList(data);
        } catch (error) {
            console.error("Error cargando tipos:", error);
        }
    };
    fetchTipos();
  }, []);

  const fetchEvento = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/eventos/${id}`);
      setEvento({
        ...data,
        fecha_inicio: formatDateForInput(data.fecha_inicio),
        fecha_fin: formatDateForInput(data.fecha_fin),
        fecha_inicio_inscripcion: formatDateForInput(data.fecha_inicio_inscripcion),
        fecha_fin_inscripcion: formatDateForInput(data.fecha_fin_inscripcion),
        id_tipo_evento: data.tipo_evento?.id_tipo_evento || "",
        modalidad: data.modalidad || "",
        // Aseguramos que venga el número, si es null o undefined ponemos 0 o vacío
        numero_horas: data.numero_horas || 0 
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvento();
  }, [fetchEvento]);

  const handleSave = async () => {
    if (!evento) return;
    try {
      setSaving(true);
      const payload = {
        ...evento,
        estado: evento.estado === "Borrador" ? "Abierto" : evento.estado,
        nota_aprobacion: evento.requiere_nota ? Number(evento.nota_aprobacion) : null,
        asistencia_minima_pct: evento.requiere_asistencia ? Number(evento.asistencia_minima_pct) : null,
        cupo_maximo: Number(evento.cupo_maximo),
        // 2. ENVIAR CAMPO AL BACKEND
        numero_horas: Number(evento.numero_horas),
        id_tipo_evento: Number(evento.id_tipo_evento),
        modalidad: evento.modalidad
      };

      await ClientAxios.patch(`/eventos/${id}`, payload);
      alert(evento.estado === "Borrador" ? "¡Curso abierto exitosamente!" : "Cambios guardados");
      
      fetchEvento();
      if (onUpdate) onUpdate();

    } catch (error: any) {
      alert(error.message || "Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !evento) {
    return <Center p={10}><Spinner size="xl" color={colors.primary} /></Center>;
  }

  return (
    <Box>
       {/* IMAGEN */}
       <Center mb={8} flexDirection="column" gap={4}>
         <Image
           borderRadius="xl"
           boxSize="200px"
           objectFit="cover"
           src={evento.imagen_url || "https://cdn-icons-png.flaticon.com/512/6596/6596121.png"}
           alt="Imagen"
           border="2px solid"
           borderColor={colors.primary}
           opacity={isLocked ? 0.8 : 1}
         />
         {!isLocked && (
             <ImageUploaderEvento
               eventoId={id}
               onUpload={(url) => setEvento((prev) => prev ? { ...prev, imagen_url: url } : null)}
             />
         )}
       </Center>

       {/* FORMULARIO */}
       <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
         <GridItem colSpan={{ base: 1, md: 2 }}>
            <Field.Root mb={4}>
              <Field.Label fontWeight="bold" color={colors.primary}>Nombre del evento</Field.Label>
              <Input
                value={evento.nombre_evento}
                onChange={(e) => setEvento({ ...evento, nombre_evento: e.target.value })}
                disabled={isLocked}
              />
            </Field.Root>

            <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mb={4}>
                <Field.Root>
                    <Field.Label fontWeight="bold" color={colors.primary}>Tipo de Evento</Field.Label>
                    <NativeSelect.Root disabled={isLocked}>
                        <NativeSelect.Field 
                            value={evento.id_tipo_evento} 
                            onChange={(e) => setEvento({ ...evento, id_tipo_evento: e.target.value })}
                            placeholder="Seleccione tipo..."
                        >
                            {tiposList.map((tipo) => (
                                <option key={tipo.id_tipo_evento} value={tipo.id_tipo_evento}>
                                    {tipo.nombre_tipo}
                                </option>
                            ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                    </NativeSelect.Root>
                </Field.Root>

                <Field.Root>
                    <Field.Label fontWeight="bold" color={colors.primary}>Modalidad</Field.Label>
                    <NativeSelect.Root disabled={isLocked}>
                        <NativeSelect.Field 
                            value={evento.modalidad} 
                            onChange={(e) => setEvento({ ...evento, modalidad: e.target.value })}
                            placeholder="Seleccione modalidad..."
                        >
                            {opcionesModalidad.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                    </NativeSelect.Root>
                </Field.Root>
            </SimpleGrid>

            <Field.Root mb={4}>
              <Field.Label fontWeight="bold" color={colors.primary}>Descripción</Field.Label>
              <Textarea
                value={evento.descripcion}
                onChange={(e) => setEvento({ ...evento, descripcion: e.target.value })}
                disabled={isLocked}
              />
            </Field.Root>
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                <Field.Root>
                    <Field.Label fontWeight="bold" color={colors.primary}>Contenidos</Field.Label>
                    <Textarea value={evento.contenidos} onChange={(e) => setEvento({ ...evento, contenidos: e.target.value })} disabled={isLocked} />
                </Field.Root>
                <Field.Root>
                    <Field.Label fontWeight="bold" color={colors.primary}>Objetivos</Field.Label>
                    <Textarea value={evento.objetivos} onChange={(e) => setEvento({ ...evento, objetivos: e.target.value })} disabled={isLocked} />
                </Field.Root>
            </SimpleGrid>
         </GridItem>

         <GridItem>
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>Fechas Académicas</Heading>
            <Field.Root mb={3}>
                <Field.Label>Inicio del Evento</Field.Label>
                <Input type="date" value={evento.fecha_inicio} onChange={(e) => setEvento({ ...evento, fecha_inicio: e.target.value })} disabled={isLocked} />
            </Field.Root>
            <Field.Root mb={3}>
                <Field.Label>Fin del Evento</Field.Label>
                <Input type="date" value={evento.fecha_fin} onChange={(e) => setEvento({ ...evento, fecha_fin: e.target.value })} disabled={isLocked} />
            </Field.Root>
         </GridItem>

         <GridItem>
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>Inscripciones</Heading>
            <Field.Root mb={3}>
                <Field.Label>Inicio Inscripciones</Field.Label>
                <Input type="date" value={evento.fecha_inicio_inscripcion} onChange={(e) => setEvento({ ...evento, fecha_inicio_inscripcion: e.target.value })} disabled={isLocked} />
            </Field.Root>
            <Field.Root mb={3}>
                <Field.Label>Fin Inscripciones</Field.Label>
                <Input type="date" value={evento.fecha_fin_inscripcion} onChange={(e) => setEvento({ ...evento, fecha_fin_inscripcion: e.target.value })} disabled={isLocked} />
            </Field.Root>
         </GridItem>

         <GridItem colSpan={{ base: 1, md: 2 }}>
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>Reglas de Aprobación</Heading>
            <Flex gap={6} flexWrap="wrap">
                <Box>
                    <Checkbox.Root 
                        checked={!!evento.requiere_nota} 
                        disabled={isLocked}
                        onCheckedChange={(c) => setEvento(prev => prev ? ({ ...prev, requiere_nota: !!c.checked }) : null)}
                    >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                        <Checkbox.Label>Requiere Nota</Checkbox.Label>
                    </Checkbox.Root>
                    {evento.requiere_nota && (
                        <Input mt={2} size="sm" type="number" placeholder="Mínima (70)" value={evento.nota_aprobacion ?? ""} onChange={(e) => setEvento(prev => prev ? ({...prev, nota_aprobacion: Number(e.target.value)}) : null)} disabled={isLocked} />
                    )}
                </Box>

                <Box>
                    <Checkbox.Root 
                        checked={!!evento.requiere_asistencia} 
                        disabled={isLocked}
                        onCheckedChange={(c) => setEvento(prev => prev ? ({ ...prev, requiere_asistencia: !!c.checked }) : null)}
                    >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                        <Checkbox.Label>Requiere Asistencia</Checkbox.Label>
                    </Checkbox.Root>
                    {evento.requiere_asistencia && (
                        <Input mt={2} size="sm" type="number" placeholder="Mínima % (75)" value={evento.asistencia_minima_pct ?? ""} onChange={(e) => setEvento(prev => prev ? ({...prev, asistencia_minima_pct: Number(e.target.value)}) : null)} disabled={isLocked} />
                    )}
                </Box>

                <Field.Root w="150px">
                    <Field.Label mb={1}>Cupo Máximo</Field.Label>
                    <Input size="sm" type="number" value={evento.cupo_maximo} onChange={(e) => setEvento({ ...evento, cupo_maximo: Number(e.target.value) })} disabled={isLocked} />
                </Field.Root>

                {/* 3. CAMPO VISUAL DE HORAS */}
                <Field.Root w="150px">
                    <Field.Label mb={1} display="flex" alignItems="center" gap={1}>
                        <FaClock size={12}/> Horas Acad.
                    </Field.Label>
                    <Input 
                        size="sm" 
                        type="number" 
                        value={evento.numero_horas} 
                        onChange={(e) => setEvento({ ...evento, numero_horas: Number(e.target.value) })} 
                        disabled={isLocked} 
                        placeholder="Ej: 40"
                    />
                </Field.Root>

            </Flex>
         </GridItem>
       </SimpleGrid>

       {!isLocked && (
           <Flex mt={8} justify="end">
               <Button
                 size="xl"
                 bg={evento.estado === "Borrador" ? "green.600" : colors.primary}
                 color="white"
                 _hover={{ opacity: 0.9 }}
                 onClick={handleSave}
                 loading={saving}
                 width={{ base: "full", md: "auto" }}
                 px={10}
               >
                 {evento.estado === "Borrador" ? "Guardar y Abrir Curso" : "Guardar Cambios"}
               </Button>
           </Flex>
       )}
    </Box>
  );
}

// ----------------------------------------------------------------------
// 2. COMPONENTE PRINCIPAL: ConfigurarEvento
// ----------------------------------------------------------------------

export default function ConfigurarEvento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const colors = useThemeColors();
  
  const roleName = localStorage.getItem("roleName");
  const [eventoEstado, setEventoEstado] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchEstado = useCallback(async () => {
    try {
      const { data } = await ClientAxios.get(`/eventos/${id}`);
      setEventoEstado(data.estado);
    } catch (error) {
      console.error("Error al cargar estado del evento", error);
    }
  }, [id]);

  useEffect(() => {
    fetchEstado();
  }, [fetchEstado, refreshTrigger]);

  const isLocked = roleName !== 'Administrador' && eventoEstado !== 'Borrador';
  const handleGoBack = () => navigate(-1);

  return (
    <Box bg={colors.background} minH="100vh" p={{ base: 4, md: 8 }}>
      <Box maxW="1300px" mx="auto">

        {/* HEADER */}
        <Box bg="white" borderRadius="2xl" p={{ base: 6, md: 8 }} mb={6} boxShadow="sm" border="1px solid" borderColor="gray.200">
          <Flex gap={6} align="center" flexWrap="wrap">
            <IconButton
              aria-label="Volver"
              onClick={handleGoBack}
              size="lg"
              variant="outline"
              color={colors.primary}
              borderColor={colors.primary}
              borderWidth="2px"
              rounded="xl"
              _hover={{ bg: colors.primary, color: "white" }}
            >
              <FaArrowLeft />
            </IconButton>

            <Box flex="1">
              <Heading size="lg" fontWeight="800" color="gray.900">
                Gestión Integral del Evento
              </Heading>
              <Text mt={1} color="gray.600">
                {isLocked 
                    ? "Modo Lectura: El evento está publicado." 
                    : "Configura la información general, personal y reglas del curso."}
              </Text>
            </Box>

            <Badge 
                colorPalette={eventoEstado === 'Borrador' ? 'gray' : 'green'} 
                variant="solid" 
                size="lg"
                px={4}
            >
                Estado: {eventoEstado}
            </Badge>
          </Flex>
        </Box>

        {/* ALERTA DE BLOQUEO */}
        {isLocked && (
            <Alert.Root status="warning" mb={8} borderRadius="xl">
                <Alert.Indicator>
                    <FaLock />
                </Alert.Indicator>
                <Box>
                    <Alert.Title>Edición Bloqueada</Alert.Title>
                    <Alert.Description>
                        Este evento ya ha sido publicado. Solo el Administrador puede editarlo.
                    </Alert.Description>
                </Box>
            </Alert.Root>
        )}

        {/* 4. CAMBIO DE ORDEN DE TABS: 'requisitos' es el default */}
        <Tabs.Root defaultValue="requisitos">
            
            {/* NAVEGACIÓN */}
            <Box mb={6}>
                <Tabs.List display="flex" gap={2} flexWrap="wrap" border="none">
                    {[
                        // Se reordena el array para que General salga al final
                        { label: "Requisitos", value: "requisitos", icon: FaListUl },
                        { label: "Carreras", value: "carreras", icon: FaUsers },
                        { label: "Tarifas", value: "tarifas", icon: FaDollarSign },
                        { label: "Personal", value: "personal", icon: FaUsers },
                        { label: "Configuración", value: "general", icon: FaCog }, // Cambié el nombre a 'Configuración' e ícono para que tenga sentido al final
                    ].map((tab) => (
                        <Tabs.Trigger
                            key={tab.value}
                            value={tab.value}
                            px={6} py={3}
                            fontSize="md" rounded="lg" fontWeight="600"
                            bg="white"
                            color="gray.600"
                            _selected={{
                                bg: colors.primary,
                                color: "white",
                                boxShadow: "md"
                            }}
                            display="flex" alignItems="center" gap={2}
                        >
                            <Box as={tab.icon} /> {tab.label}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>
            </Box>

            {/* PANELES DE CONTENIDO */}
            <Box
                bg="white"
                borderRadius="2xl"
                p={{ base: 6, md: 8 }}
                boxShadow="sm"
                border="1px solid"
                borderColor="gray.200"
                opacity={isLocked ? 0.7 : 1}
                pointerEvents={isLocked ? "none" : "auto"}
            >
                {/* 5. REORDENAMIENTO DE CONTENIDOS */}
                <Tabs.Content value="requisitos">
                    <RequisitosTab id={id!} />
                </Tabs.Content>

                <Tabs.Content value="carreras">
                    <CarrerasTab id={id!} />
                </Tabs.Content>

                <Tabs.Content value="tarifas">
                    <TarifasTab id={id!} />
                </Tabs.Content>

                <Tabs.Content value="personal">
                    <PersonalTab id={id!} />
                </Tabs.Content>
                
                {/* GeneralTab ahora está al final */}
                <Tabs.Content value="general">
                    <GeneralTab 
                        id={id!} 
                        isLocked={isLocked} 
                        onUpdate={() => setRefreshTrigger(prev => prev + 1)} 
                    />
                </Tabs.Content>
            </Box>

        </Tabs.Root>

      </Box>
    </Box>
  );
}