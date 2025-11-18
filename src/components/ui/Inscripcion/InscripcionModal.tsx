import { useState } from "react";
import { 
  Box, Button, Text, VStack, HStack, Heading, Icon
} from "@chakra-ui/react";
import { FaCheckCircle, FaPaypal, FaCreditCard } from "react-icons/fa";
import ClientAxios from "@/config/axios";
import { toaster } from "@/components/ui/toaster";
import { Colors } from "@/theme/Colors";

// Si usas tu GenericDialog wrapper:
import GenericDialog from "@/components/ui/dialog";

interface Evento {
  id_evento: string;
  nombre_evento: string;
  es_gratuito: boolean;
  costo: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  evento: Evento;
  usuarioId: string;
  onSuccess: () => void;
}

export const InscripcionModal = ({ isOpen, onClose, evento, usuarioId, onSuccess }: Props) => {
  const [step, setStep] = useState<"INFO" | "PAGO" | "EXITO">("INFO");
  const [loading, setLoading] = useState(false);

  // ID hardcodeado de la forma de pago (en producción esto viene de un select o configuración)
  // Asegúrate que este UUID exista en tu tabla 'forma_pago'
  const MOCK_FORMA_PAGO_ID = "uuid-valido-de-tu-base-datos"; 

  const handleInscribirse = async () => {
    setLoading(true);
    try {
      // Llamada al nuevo endpoint
      const resInscripcion = await ClientAxios.post("/inscripcion/nueva", {
        id_usuario: usuarioId,
        id_evento: evento.id_evento,
        // Estos campos pueden ser calculados en backend, pero los enviamos por compatibilidad con DTO
        fecha_inscripcion: new Date().toISOString(),
        estado_inscripcion: "PENDIENTE", // El backend decidirá si es INSCRITO o PENDIENTE_PAGO
      });

      const data = resInscripcion.data;

      if (evento.es_gratuito || data.estado_inscripcion === 'INSCRITO') {
        setStep("EXITO");
      } else {
        // Guardar ID temporal para pagar
        localStorage.setItem("temp_inscripcion_id", data.id_inscripcion);
        setStep("PAGO");
      }
    } catch (error: any) {
        console.error(error);
        toaster.create({ 
            title: "Error", 
            description: error.response?.data?.message || "No se pudo inscribir", 
            type: "error" 
        });
    } finally {
      setLoading(false);
    }
  };

  const handleSimularPago = async () => {
    setLoading(true);
    const inscripcionId = localStorage.getItem("temp_inscripcion_id");
    
    try {
      await ClientAxios.post("/pago/simular", {
        id_inscripcion: inscripcionId,
        id_forma_pago: MOCK_FORMA_PAGO_ID,
        monto: Number(evento.costo),
        fecha_pago: new Date().toISOString(),
        estado_pago: "APROBADO",
        numero_comprobante: `PAYPAL-${Math.floor(Math.random() * 100000)}`
      });
      
      setStep("EXITO");
    } catch (error: any) {
        toaster.create({ 
            title: "Error en el pago", 
            description: error.response?.data?.message || "Error procesando pago", 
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
              <Text fontSize="xl" color={evento.es_gratuito ? "green.500" : Colors.primaryColor} fontWeight="bold">
                {evento.es_gratuito ? "GRATIS" : `$${evento.costo}`}
              </Text>
            </HStack>
          </Box>
          <Button 
            bg={Colors.primaryColor} 
            color="white" 
            _hover={{ bg: Colors.hoverColor }}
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
           <Heading size="md" color="blue.600">Pasarela de Pago Segura</Heading>
           <Text fontSize="sm" color="gray.500">Simulación de ambiente PayPal / Stripe</Text>
           
           <HStack gap={4} w="full" justify="center">
             <Button variant="outline" h="auto" py={4} flexDirection="column" gap={2} onClick={handleSimularPago} disabled={loading}>
                <Icon as={FaPaypal} boxSize="2em" color="#003087" />
                <Text fontSize="xs">PayPal</Text>
             </Button>
             <Button variant="outline" h="auto" py={4} flexDirection="column" gap={2} onClick={handleSimularPago} disabled={loading}>
                <Icon as={FaCreditCard} boxSize="2em" color="gray.600" />
                <Text fontSize="xs">Tarjeta</Text>
             </Button>
           </HStack>

           {loading && <Text fontSize="sm" fontStyle="italic">Procesando transacción...</Text>}
        </VStack>
      );
    }

    if (step === "EXITO") {
        return (
            <VStack py={6} gap={4}>
                <Icon as={FaCheckCircle} color="green.500" boxSize="3em" />
                <Heading size="md">¡Inscripción Exitosa!</Heading>
                <Text textAlign="center" color="gray.600">
                    Ya eres parte del evento. Puedes ver los detalles en tu panel.
                </Text>
                <Button bg={Colors.primaryColor} color="white" onClick={() => { onClose(); onSuccess(); }}>
                    Finalizar
                </Button>
            </VStack>
        )
    }
  };

  return (
    <GenericDialog
      isOpen={isOpen}
      onClose={onClose}
      title={step === "PAGO" ? "Realizar Pago" : "Inscripción"}
      size="md"
    >
      {renderContent()}
    </GenericDialog>
  );
};

export default InscripcionModal;