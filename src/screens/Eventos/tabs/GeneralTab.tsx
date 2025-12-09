import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Textarea,
  Flex,
  Spinner,
  Center,
  SimpleGrid,
  GridItem,
  Checkbox,
  Image,
} from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";
import ClientAxios from "@/config/axios";
import ImageUploaderEvento from "@/components/ui/ImageUploaderEvento";
import { useThemeColors } from "@/hooks/useThemeColors";

interface Props {
  id: string;
  isLocked: boolean;
  onUpdate?: () => void; // Para avisar al padre que recargue el estado
}

interface Evento {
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
  imagen_url?: string;
  estado: string;
}

const formatDateForInput = (dateString: string | Date | null | undefined): string => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toISOString().slice(0, 10);
};

export default function GeneralTab({ id, isLocked, onUpdate }: Props) {
  const colors = useThemeColors();
  const [evento, setEvento] = useState<Evento | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Cargar datos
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

  // Guardar / Abrir Curso
  const handleSave = async () => {
    if (!evento) return;
    try {
      setSaving(true);
      const payload = {
        ...evento,
        // 🟢 LÓGICA DE APERTURA: Si es borrador, lo pasamos a Abierto
        estado: evento.estado === "Borrador" ? "Abierto" : evento.estado,
        nota_aprobacion: evento.requiere_nota ? Number(evento.nota_aprobacion) : null,
        asistencia_minima_pct: evento.requiere_asistencia ? Number(evento.asistencia_minima_pct) : null,
        cupo_maximo: Number(evento.cupo_maximo),
      };

      await ClientAxios.patch(`/eventos/${id}`, payload);
      
      alert(evento.estado === "Borrador" ? "¡Curso abierto exitosamente!" : "Cambios guardados");
      
      // Recargar datos locales y avisar al padre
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
       {/* ============================
           IMAGEN DEL EVENTO
       ============================ */}
       <Center mb={8} flexDirection="column" gap={4}>
         <Image
           borderRadius="xl"
           boxSize="200px"
           objectFit="cover"
           src={evento.imagen_url || "https://cdn-icons-png.flaticon.com/512/6596/6596121.png"}
           alt="Imagen del evento"
           border="2px solid"
           borderColor={colors.primary}
           opacity={isLocked ? 0.8 : 1}
         />
         {/* Solo mostrar uploader si NO está bloqueado */}
         {!isLocked && (
             <ImageUploaderEvento
               eventoId={id}
               onUpload={(url) => setEvento((prev) => prev ? { ...prev, imagen_url: url } : null)}
             />
         )}
       </Center>

       {/* ============================
           FORMULARIO
       ============================ */}
       <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
         {/* COLUMNA IZQUIERDA: Textos */}
         <GridItem colSpan={{ base: 1, md: 2 }}>
            <Field.Root mb={4}>
              <Field.Label fontWeight="bold" color={colors.primary}>Nombre del evento</Field.Label>
              <Input
                value={evento.nombre_evento}
                onChange={(e) => setEvento({ ...evento, nombre_evento: e.target.value })}
                disabled={isLocked}
              />
            </Field.Root>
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

         {/* COLUMNA DERECHA: Fechas y Reglas */}
         <GridItem>
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>
                Fechas Académicas
            </Heading>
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
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>
                Inscripciones
            </Heading>
            <Field.Root mb={3}>
                <Field.Label>Inicio Inscripciones</Field.Label>
                <Input type="date" value={evento.fecha_inicio_inscripcion} onChange={(e) => setEvento({ ...evento, fecha_inicio_inscripcion: e.target.value })} disabled={isLocked} />
            </Field.Root>
            <Field.Root mb={3}>
                <Field.Label>Fin Inscripciones</Field.Label>
                <Input type="date" value={evento.fecha_fin_inscripcion} onChange={(e) => setEvento({ ...evento, fecha_fin_inscripcion: e.target.value })} disabled={isLocked} />
            </Field.Root>
         </GridItem>

         {/* REGLAS DE CERTIFICACIÓN */}
         <GridItem colSpan={{ base: 1, md: 2 }}>
            <Heading size="sm" color={colors.primary} mb={4} borderBottom="2px solid" borderColor="gray.100" pb={2}>
                Reglas de Aprobación
            </Heading>
            <Flex gap={6} flexWrap="wrap">
                <Box>
                    <Checkbox.Root 
                        checked={!!evento.requiere_nota} 
                        disabled={isLocked}
                        onCheckedChange={(c) => setEvento(prev => prev ? ({ ...prev, requiere_nota: !!c }) : null)}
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
                        onCheckedChange={(c) => setEvento(prev => prev ? ({ ...prev, requiere_asistencia: !!c }) : null)}
                    >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                        <Checkbox.Label>Requiere Asistencia</Checkbox.Label>
                    </Checkbox.Root>
                    {evento.requiere_asistencia && (
                        <Input mt={2} size="sm" type="number" placeholder="Mínima % (75)" value={evento.asistencia_minima_pct ?? ""} onChange={(e) => setEvento(prev => prev ? ({...prev, asistencia_minima_pct: Number(e.target.value)}) : null)} disabled={isLocked} />
                    )}
                </Box>

                <Box>
                    <Field.Label mb={1}>Cupo Máximo</Field.Label>
                    <Input size="sm" type="number" value={evento.cupo_maximo} onChange={(e) => setEvento({ ...evento, cupo_maximo: Number(e.target.value) })} disabled={isLocked} />
                </Box>
            </Flex>
         </GridItem>
       </SimpleGrid>

       {/* BOTÓN DE ACCIÓN */}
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