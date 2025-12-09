import {
  Box,
  Heading,
  Table,
  Button,
  Flex,
  Text,
  Badge,
  Image,
  DialogRoot,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogActionTrigger,
  DialogTitle,
  Textarea,
  Spinner,
  Center
} from "@chakra-ui/react";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ClientAxios from "@/config/axios";
import NavBar from "@/components/ui/NavBar";
import { useThemeColors } from "@/hooks/useThemeColors";
import { toaster } from "@/components/ui/toaster";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";

interface Pago {
  id_pago: string;
  monto: number;
  fecha_pago: string;
  numero_comprobante: string;
  archivo_comprobante: string;
  estado_pago: string;
  inscripcion: {
    usuario: {
      nombres: string;
      apellidos: string;
      cedula: string;
    };
  };
}

export default function GestionPagosEvento() {
  const { id } = useParams(); // ID del evento
  const navigate = useNavigate();
  const colors = useThemeColors();
  
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para rechazo
  const [pagoSeleccionado, setPagoSeleccionado] = useState<string | null>(null);
  const [observacion, setObservacion] = useState("");
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const fetchPagos = async () => {
    try {
      setLoading(true);
      const { data } = await ClientAxios.get(`/pago/evento/${id}`);
      setPagos(data);
    } catch (error) {
      console.error(error);
      toaster.create({ title: "Error al cargar pagos", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchPagos();
  }, [id]);

  const handleValidar = async (idPago: string, estado: 'APROBADO' | 'RECHAZADO', obs?: string) => {
    try {
      await ClientAxios.patch(`/pago/validar/${idPago}`, {
        estado,
        observaciones: obs
      });

      toaster.create({ 
        title: estado === 'APROBADO' ? "Pago Aprobado" : "Pago Rechazado", 
        type: estado === 'APROBADO' ? "success" : "info" 
      });
      
      fetchPagos(); // Recargar lista
      setIsRejectOpen(false);
      setObservacion("");
    } catch (error) {
      console.error(error);
      toaster.create({ title: "Error al procesar", type: "error" });
    }
  };

  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      <Box p={8} maxW="1400px" mx="auto">
        <Flex justify="space-between" align="center" mb={6}>
          <Heading color={colors.primary}>Gestión de Pagos</Heading>
          <Button variant="outline" onClick={() => navigate(-1)}>Volver</Button>
        </Flex>

        <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
          {loading ? (
             <Center p={10}><Spinner color={colors.primary}/></Center>
          ) : pagos.length === 0 ? (
             <Center p={10}><Text color="gray.500">No hay pagos pendientes de validación.</Text></Center>
          ) : (
            <Table.Root>
              <Table.Header>
                <Table.Row bg="gray.50">
                  <Table.ColumnHeader>Estudiante</Table.ColumnHeader>
                  <Table.ColumnHeader>Fecha</Table.ColumnHeader>
                  <Table.ColumnHeader>Ref/Comprobante</Table.ColumnHeader>
                  <Table.ColumnHeader>Monto</Table.ColumnHeader>
                  <Table.ColumnHeader>Comprobante</Table.ColumnHeader>
                  <Table.ColumnHeader>Acciones</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {pagos.map((pago) => (
                  <Table.Row key={pago.id_pago}>
                    <Table.Cell>
                      <Text fontWeight="bold">{pago.inscripcion.usuario.nombres} {pago.inscripcion.usuario.apellidos}</Text>
                      <Text fontSize="xs" color="gray.500">{pago.inscripcion.usuario.cedula}</Text>
                    </Table.Cell>
                    <Table.Cell>{new Date(pago.fecha_pago).toLocaleDateString()}</Table.Cell>
                    <Table.Cell>{pago.numero_comprobante}</Table.Cell>
                    <Table.Cell fontWeight="bold">${pago.monto}</Table.Cell>
                    <Table.Cell>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        color="blue.600"
                        onClick={() => window.open(pago.archivo_comprobante, '_blank')}
                      >
                        <FaEye /> Ver Archivo
                      </Button>
                    </Table.Cell>
                    <Table.Cell>
                      <Flex gap={2}>
                        <Button 
                          size="sm" 
                          colorPalette="green" 
                          variant="solid"
                          onClick={() => {
                              if(window.confirm("¿Aprobar este pago e inscribir al estudiante?")) {
                                  handleValidar(pago.id_pago, 'APROBADO');
                              }
                          }}
                        >
                          <FaCheck /> Aceptar
                        </Button>
                        
                        <DialogRoot open={isRejectOpen && pagoSeleccionado === pago.id_pago}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              colorPalette="red" 
                              variant="solid"
                              onClick={() => {
                                  setPagoSeleccionado(pago.id_pago);
                                  setIsRejectOpen(true);
                              }}
                            >
                              <FaTimes /> Rechazar
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Rechazar Pago</DialogTitle>
                            </DialogHeader>
                            <DialogBody>
                              <Text mb={2}>Indica el motivo del rechazo (se enviará al estudiante):</Text>
                              <Textarea 
                                value={observacion} 
                                onChange={(e) => setObservacion(e.target.value)}
                                placeholder="Ej: Comprobante ilegible, monto incorrecto..."
                              />
                            </DialogBody>
                            <DialogFooter>
                              <DialogActionTrigger asChild>
                                <Button variant="outline" onClick={() => setIsRejectOpen(false)}>Cancelar</Button>
                              </DialogActionTrigger>
                              <Button 
                                colorPalette="red" 
                                onClick={() => handleValidar(pago.id_pago, 'RECHAZADO', observacion)}
                              >
                                Confirmar Rechazo
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </DialogRoot>

                      </Flex>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </Box>
      </Box>
    </Box>
  );
}