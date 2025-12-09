import { Box, Button, Input, Table, NativeSelect, Flex, Text, Spinner, Badge } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import { useConfig } from "@/context/ConfigContext";
import { toaster } from "@/components/ui/toaster";

interface TipoParticipante {
  id_tipo_participante: string;
  nombre_tipo: string;
}

interface Tarifa {
  id: string; // Nota: Asegúrate que tu backend devuelve 'id' (UUID) en la entidad TarifaEvento
  valor: number;
  tipo_participante: TipoParticipante; 
}

export default function TarifasTab({ id }: { id: string }) {
  const { config } = useConfig();
  
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [tiposDisponibles, setTiposDisponibles] = useState<TipoParticipante[]>([]);
  const [monto, setMonto] = useState("");
  const [selectedTipoId, setSelectedTipoId] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [isEditable, setIsEditable] = useState(false); // 🔒 Nuevo estado para control

  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  const loadData = async () => {
    try {
      setLoading(true);

      // 1. Obtener información del evento para verificar estado
      const resEvento = await ClientAxios.get(`/eventos/${id}`);
      const estadoEvento = resEvento.data.estado;
      
      // Solo permitir edición si es 'Borrador'
      setIsEditable(estadoEvento === 'Borrador');

      // 2. Cargar tipos de participante
      const resTipos = await ClientAxios.get("/tipo-participante");
      setTiposDisponibles(resTipos.data);
      if (resTipos.data.length > 0 && !selectedTipoId) {
        setSelectedTipoId(resTipos.data[0].id_tipo_participante);
      }

      // 3. Cargar tarifas actuales
      const resTarifas = await ClientAxios.get(`/tarifa-evento/evento/${id}`); 
      setTarifas(resTarifas.data);
      
    } catch (error) {
      console.error("Error cargando datos", error);
      toaster.create({ title: "Error al cargar datos", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(id) loadData();
  }, [id]);

  const agregar = async () => {
    if (!isEditable) return; // Protección adicional

    if (!monto || !selectedTipoId) {
        toaster.create({ title: "Faltan datos", type: "warning" });
        return;
    }

    const existe = tarifas.find(t => t.tipo_participante.id_tipo_participante === selectedTipoId);
    if (existe) {
        toaster.create({ 
            title: "Duplicado", 
            description: "Ya existe una tarifa para este tipo de participante.", 
            type: "error" 
        });
        return;
    }

    try {
      await ClientAxios.post(`/tarifa-evento`, {
        valor: Number(monto),
        id_evento: id, 
        id_tipo_participante: selectedTipoId
      });

      toaster.create({ title: "Tarifa agregada", type: "success" });
      setMonto("");
      loadData(); 
    } catch (error: any) {
      const msg = error.response?.data?.message || "No se pudo agregar";
      toaster.create({ 
          title: "Error", 
          description: Array.isArray(msg) ? msg.join(", ") : msg, 
          type: "error" 
      });
    }
  };

  const eliminar = async (tid: string) => {
    if (!isEditable) return; // Protección adicional
    if(!window.confirm("¿Eliminar tarifa?")) return;
    
    try {
      await ClientAxios.delete(`/tarifa-evento/${tid}`);
      setTarifas(prev => prev.filter(t => t.id !== tid));
      toaster.create({ title: "Eliminado", type: "info" });
    } catch (error) {
      console.error("Error eliminando tarifa", error);
      toaster.create({ title: "Error al eliminar", type: "error" });
    }
  };

  return (
    <Box>
      {loading && <Spinner mb={4} />}

      {/* Aviso si no es editable */}
      {!isEditable && !loading && (
        <Box mb={4} p={3} bg="orange.50" color="orange.700" borderRadius="md" border="1px solid" borderColor="orange.200">
          <Text fontWeight="bold" fontSize="sm">
            🔒 Modo Lectura: Las tarifas solo se pueden modificar cuando el evento está en estado "Borrador".
          </Text>
        </Box>
      )}
      
      <Flex gap={4} align="flex-end" mb={6} wrap="wrap">
        <Box minW="200px">
          <Text mb={1} fontSize="sm" fontWeight="bold" color="gray.700">Tipo Participante</Text>
          <NativeSelect.Root size="md" disabled={!isEditable || loading}>
            <NativeSelect.Field 
              value={selectedTipoId} 
              onChange={(e) => setSelectedTipoId(e.target.value)}
              borderColor="gray.300"
            >
              {tiposDisponibles.map((tipo) => (
                  <option key={tipo.id_tipo_participante} value={tipo.id_tipo_participante}>
                      {tipo.nombre_tipo}
                  </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Box>
        
        <Box>
          <Text mb={1} fontSize="sm" fontWeight="bold" color="gray.700">Monto ($)</Text>
          <Input 
            placeholder="0.00" 
            value={monto} 
            type="number"
            onChange={e => setMonto(e.target.value)} 
            w="120px"
            borderColor="gray.300"
            disabled={!isEditable || loading}
          />
        </Box>

        <Button 
          bg={primaryColor} 
          color="white" 
          onClick={agregar}
          _hover={{ bg: accentColor }}
          disabled={!isEditable || loading || tiposDisponibles.length === 0}
          opacity={!isEditable ? 0.5 : 1}
        >
          Agregar Tarifa
        </Button>
      </Flex>

      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Tipo Participante</Table.ColumnHeader>
            <Table.ColumnHeader>Valor</Table.ColumnHeader>
            <Table.ColumnHeader>Acciones</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {tarifas.map(t => (
            <Table.Row key={t.id}>
              <Table.Cell>{t.tipo_participante?.nombre_tipo}</Table.Cell>
              <Table.Cell fontWeight="bold">${Number(t.valor).toFixed(2)}</Table.Cell>
              <Table.Cell>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  color="red.600" 
                  onClick={() => eliminar(t.id)}
                  disabled={!isEditable}
                  opacity={!isEditable ? 0.5 : 1}
                  cursor={!isEditable ? "not-allowed" : "pointer"}
                >
                  Eliminar
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
          {tarifas.length === 0 && (
            <Table.Row>
              <Table.Cell colSpan={3} textAlign="center" color="gray.500" py={8}>
                No hay tarifas configuradas.
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}