import { useState, useEffect } from "react";
import { 
  Box, Button, Text, VStack, HStack, Heading, Icon, Spinner
} from "@chakra-ui/react";
import { FaCheckCircle, FaPaypal, FaCreditCard } from "react-icons/fa";
import ClientAxios from "@/config/axios";
import { toaster } from "@/components/ui/toaster";
import GenericDialog from "@/components/ui/dialog";
import { useConfig } from "@/context/ConfigContext";

interface Evento {
  id_evento: string;
  nombre_evento: string;
  es_gratuito: boolean;
  costo: number;
}

interface FormaPago {
  id_forma_pago: string;
  nombre_forma_pago: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  evento: Evento;
  usuarioId: string;
  onSuccess: () => void;
}

export const InscripcionModal = ({ isOpen, onClose, evento, usuarioId, onSuccess }: Props) => {
  const { config } = useConfig();
  const [step, setStep] = useState<"INFO" | "PAGO" | "EXITO">("INFO");
  const [loading, setLoading] = useState(false);
  const [formasPago, setFormasPago] = useState<FormaPago[]>([]);

  // Colores dinámicos desde la configuración
  const primaryColor = config?.color_primario || "#800000";
  const accentColor = config?.color_acento || "#cc0000";

  // Cargar formas de pago al abrir el modal
  useEffect(() => {
    if (isOpen) {
        ClientAxios.get("/forma-pago")
            .then(res => {
                console.log("Formas de pago cargadas:", res.data);
                setFormasPago(res.data);
            })
            .catch(err => console.error("Error cargando formas de pago", err));
    }
  }, [isOpen]);

  const handleInscribirse = async () => {
    setLoading(true);
    try {
      const resInscripcion = await ClientAxios.post("/inscripcion/nueva", {
        id_usuario: usuarioId,
        id_evento: evento.id_evento,
        fecha_inscripcion: new Date().toISOString(),
        estado_inscripcion: "PENDIENTE", 
      });

      const data = resInscripcion.data;

      if (evento.es_gratuito || data.estado_inscripcion === 'INSCRITO') {
        setStep("EXITO");
      } else {
        localStorage.setItem("temp_inscripcion_id", data.id_inscripcion);
        setStep("PAGO");
      }
    } catch (error: unknown) {
        console.error(error);
        const err = error as { response?: { data?: { message?: string } } };
        if (err.response?.data?.message?.includes("Ya estás inscrito")) {
             toaster.create({ title: "Aviso", description: "Ya te encuentras inscrito en este evento.", type: "info" });
             onClose();
        } else {
             toaster.create({ title: "Error", description: err.response?.data?.message || "No se pudo inscribir", type: "error" });
        }
    } finally {
      setLoading(false);
    }
  };

  const handleSimularPago = async () => {
    if (formasPago.length === 0) {
        toaster.create({ title: "Error", description: "No hay formas de pago configuradas.", type: "error" });
        return;
    }

    setLoading(true);
    const inscripcionId = localStorage.getItem("temp_inscripcion_id");
    const formaPagoId = formasPago[0].id_forma_pago.trim(); 
    
    console.log("Enviando pago con:", { inscripcionId, formaPagoId });

    try {
      await ClientAxios.post("/pago/simular", {
        id_inscripcion: inscripcionId,
        id_forma_pago: formaPagoId,
        monto: Number(evento.costo),
        fecha_pago: new Date().toISOString(),
        estado_pago: "APROBADO",
        numero_comprobante: `SIM-${Date.now()}`
      });
      
      setStep("EXITO");
    } catch (error: unknown) {
        const err = error as { response?: { data?: { message?: string | string[] } } };
        const mensaje = err.response?.data?.message || "Error procesando pago";
        toaster.create({ 
            title: "Error en el pago", 
            description: Array.isArray(mensaje) ? mensaje.join(', ') : mensaje, 
            type: "error" 
        });
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (step === "INFO") {
      return (
        <VStack align="stretch" gap={4}>
          <Text>Estás a punto de inscribirte en: <b>{evento.nombre_evento}</b></Text>
          <Box p={4} bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.200">
            <HStack justify="space-between">
              <Text fontWeight="bold">Costo de inscripción:</Text>
              <Text fontSize="xl" color={evento.es_gratuito ? "green.500" : primaryColor} fontWeight="bold">
                {evento.es_gratuito ? "GRATIS" : `$${evento.costo}`}
              </Text>
            </HStack>
          </Box>
          <Button 
            bg={primaryColor} 
            color="white" 
            _hover={{ bg: accentColor }}
            onClick={handleInscribirse} 
            loading={loading}
            width="full"
          >
            {evento.es_gratuito ? "Confirmar Inscripción" : "Ir a Pagar"}
          </Button>
        </VStack>
      );
    }

    if (step === "PAGO") {
      return (
        <VStack gap={6} py={4}>
           <Heading size="md" color={accentColor}>Pasarela de Pago</Heading>
           <Text fontSize="sm" color="gray.500">Selecciona un método de pago:</Text>
           
           {formasPago.length === 0 ? (
             <Text color="red.500">Error: No hay formas de pago disponibles.</Text>
           ) : (
             <HStack gap={4} w="full" justify="center">
               <Button 
                 variant="outline" 
                 h="auto" 
                 py={4} 
                 flexDirection="column" 
                 gap={2} 
                 onClick={handleSimularPago} 
                 disabled={loading} 
                 w="100px"
                 borderColor={primaryColor}
                 _hover={{ bg: "gray.50" }}
               >
                  <Icon as={FaPaypal} boxSize="2em" color="#003087" />
                  <Text fontSize="xs">Pagar</Text>
               </Button>
               <Button 
                 variant="outline" 
                 h="auto" 
                 py={4} 
                 flexDirection="column" 
                 gap={2} 
                 onClick={handleSimularPago} 
                 disabled={loading} 
                 w="100px"
                 borderColor={primaryColor}
                 _hover={{ bg: "gray.50" }}
               >
                  <Icon as={FaCreditCard} boxSize="2em" color="gray.600" />
                  <Text fontSize="xs">Tarjeta</Text>
               </Button>
             </HStack>
           )}

           {loading && <Spinner size="sm" color={primaryColor} />}
        </VStack>
      );
    }

    if (step === "EXITO") {
        return (
            <VStack py={6} gap={4}>
                <Icon as={FaCheckCircle} color="green.500" boxSize="3em" />
                <Heading size="md">¡Inscripción Exitosa!</Heading>
                <Text textAlign="center" color="gray.600">
                    Ya eres parte del evento.
                </Text>
                <Button 
                  bg={primaryColor} 
                  color="white" 
                  _hover={{ bg: accentColor }}
                  onClick={() => { onClose(); onSuccess(); }}
                >
                  Finalizar
                </Button>
            </VStack>
        )
    }
  };

  return (
    <GenericDialog isOpen={isOpen} onClose={onClose} title={step === "PAGO" ? "Realizar Pago" : "Inscripción"} size="md">
      {renderContent()}
    </GenericDialog>
  );
};

export default InscripcionModal;