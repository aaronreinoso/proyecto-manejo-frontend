import {
    Box, Button, Heading, Text, VStack, Center, Spinner, Alert, Flex, Separator, Card, Badge
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ClientAxios from '@/config/axios';
import { useThemeColors } from '@/hooks/useThemeColors';
import NavBar from '@/components/ui/NavBar';
import { toaster } from '@/components/ui/toaster';
import { useConfig } from '@/context/ConfigContext';
import { generarOrdenPagoPDF } from '@/utils/pdfBuilder';

// Interfaces
interface Tarifa {
    id_tarifa: string;
    valor: number;
    tipo_participante: { 
        id_tipo_participante: string; 
        nombre_tipo: string;
    };
}

interface Usuario {
    id_usuario: string;
    nombres: string;
    apellidos: string;
    cedula?: string;
    email: string;
    tipo_participante?: { 
        id_tipo_participante: string; 
        nombre_tipo: string;
    };
}

interface Evento {
    id_evento: string;
    nombre_evento: string;
    fecha_inicio: string;
    modalidad: string;
}

export default function InscripcionEvento() {
    const { id } = useParams();
    const navigate = useNavigate();
    const colors = useThemeColors();
    const { config } = useConfig();
    
    // Estados de Carga
    const [loading, setLoading] = useState(true);
    const [procesando, setProcesando] = useState(false);

    // Datos
    const [evento, setEvento] = useState<Evento | null>(null);
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    
    // Lógica de Tarifas
    const [tarifaAplicable, setTarifaAplicable] = useState<Tarifa | null>(null);
    const [esGratuito, setEsGratuito] = useState(false);
    const [noApto, setNoApto] = useState(false);

    useEffect(() => {
        const userId = localStorage.getItem("userId");
        if (!userId) {
            navigate("/login", { state: { from: `/inscripcion-evento/${id}` } });
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                const [resEvento, resUsuario, resTarifas] = await Promise.all([
                    ClientAxios.get(`/eventos/${id}`),
                    ClientAxios.get(`/usuario/${userId}`),
                    ClientAxios.get(`/tarifa-evento/evento/${id}`) 
                ]);

                setEvento(resEvento.data);
                setUsuario(resUsuario.data);
                
                validarTarifas(resUsuario.data, resTarifas.data);

            } catch (error) {
                console.error("Error cargando datos:", error);
                toaster.create({ title: "Error al cargar información", type: "error" });
                navigate(-1);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const validarTarifas = (user: Usuario, tarifasEvento: Tarifa[]) => {
        if (tarifasEvento.length === 0) {
            setEsGratuito(true);
            setNoApto(false);
            return;
        }

        const tipoUsuarioId = user.tipo_participante?.id_tipo_participante;

        if (!tipoUsuarioId) {
            setNoApto(true);
            return;
        }

        const tarifaEncontrada = tarifasEvento.find(
            t => t.tipo_participante.id_tipo_participante === tipoUsuarioId
        );

        if (tarifaEncontrada) {
            setTarifaAplicable(tarifaEncontrada);
            setEsGratuito(Number(tarifaEncontrada.valor) === 0);
            setNoApto(false);
        } else {
            setNoApto(true);
        }
    };

    const handleInscribirse = async () => {
        if (noApto) return;

        setProcesando(true);
        try {
            // 🔴 CAMBIO AQUÍ: Lógica de estados solicitada
            const estadoInicial = esGratuito ? "PAGADO" : "PENDIENTE_PAGO";

            // 1. Guardar en Base de Datos
            await ClientAxios.post("/inscripcion/nueva", {
                id_usuario: usuario?.id_usuario,
                id_evento: id,
                fecha_inscripcion: new Date().toISOString(),
                estado_inscripcion: estadoInicial
            });

            // 2. Generar y Descargar PDF (Orden de Pago)
            if (evento && usuario) {
                generarOrdenPagoPDF({
                    institucion: config?.titulo_principal || "UNIVERSIDAD TÉCNICA DE AMBATO",
                    logoUrl: config?.logo || undefined,
                    estudianteNombre: `${usuario.nombres} ${usuario.apellidos}`,
                    estudianteCedula: usuario.cedula || usuario.email,
                    eventoNombre: evento.nombre_evento,
                    fechaInscripcion: new Date().toLocaleDateString(),
                    costo: esGratuito ? 0 : Number(tarifaAplicable?.valor || 0),
                    esGratuito: esGratuito,
                    estadoPago: estadoInicial
                });
            }

            // 3. Notificar y Redirigir
            if (esGratuito) {
                toaster.create({ 
                    title: "¡Inscripción Exitosa!", 
                    description: "Se ha descargado tu comprobante. Estado: PAGADO", 
                    type: "success" 
                });
            } else {
                toaster.create({ 
                    title: "Orden Generada", 
                    description: "Se ha descargado tu orden de pago. Estado: PENDIENTE DE PAGO", 
                    type: "info" 
                });
            }
            
            navigate("/EventosUsuario");

        } catch (error: any) {
            const msg = error.response?.data?.message || "No se pudo realizar la inscripción";
            
            if (msg.includes("Ya estás inscrito")) {
                toaster.create({ title: "Ya estás inscrito", type: "info" });
                navigate("/EventosUsuario");
            } else {
                toaster.create({ title: "Error", description: msg, type: "error" });
            }
        } finally {
            setProcesando(false);
        }
    };

    if (loading) {
        return (
            <Box bg={colors.background} minH="100vh">
                <NavBar />
                <Center h="60vh">
                    <VStack>
                        <Spinner size="xl" color={colors.primary} />
                        <Text color="gray.500">Verificando disponibilidad...</Text>
                    </VStack>
                </Center>
            </Box>
        );
    }

    return (
        <Box bg={colors.background} minH="100vh">
            <NavBar />
            
            <Flex justify="center" p={6}>
                <Card.Root maxW="600px" w="100%" boxShadow="lg" bg="white">
                    <Card.Header pb={2}>
                        <Heading size="lg" color={colors.primary}>Resumen de Inscripción</Heading>
                        <Text fontSize="sm" color="gray.500">
                            Verifica los datos antes de generar la orden.
                        </Text>
                    </Card.Header>
                    
                    <Card.Body gap={6}>
                        {/* Datos del Evento */}
                        <Box p={4} bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.200">
                            <Text fontWeight="bold" fontSize="md" mb={1}>{evento?.nombre_evento}</Text>
                            <Flex gap={4} fontSize="sm" color="gray.600">
                                <Text>📅 {new Date(evento?.fecha_inicio || "").toLocaleDateString()}</Text>
                                <Text>📍 {evento?.modalidad}</Text>
                            </Flex>
                        </Box>

                        {/* Datos del Usuario y Tarifa */}
                        <Box>
                            <Text fontWeight="bold" mb={2}>Tus Datos:</Text>
                            <Flex justify="space-between" align="center" mb={2}>
                                <Text color="gray.700">{usuario?.nombres} {usuario?.apellidos}</Text>
                                <Badge colorScheme="blue">
                                    {usuario?.tipo_participante?.nombre_tipo || "Sin Perfil"}
                                </Badge>
                            </Flex>
                            <Separator my={4} />
                            
                            <Flex justify="space-between" align="center">
                                <Text fontSize="lg" fontWeight="semibold">Total a Pagar:</Text>
                                {noApto ? (
                                    <Text color="red.500" fontWeight="bold">No Disponible</Text>
                                ) : (
                                    <Heading size="xl" color={esGratuito ? "green.500" : colors.primary}>
                                        {esGratuito ? "GRATIS ($0.00)" : `$${Number(tarifaAplicable?.valor).toFixed(2)}`}
                                    </Heading>
                                )}
                            </Flex>
                        </Box>

                        {/* Alerta de No Apto */}
                        {noApto && (
                            <Alert.Root status="error" variant="subtle">
                                <Alert.Indicator />
                                <Alert.Content>
                                    <Alert.Title>Inscripción Cerrada para tu Perfil</Alert.Title>
                                    <Alert.Description>
                                        Este evento no tiene tarifas habilitadas para usuarios de tipo 
                                        <b> {usuario?.tipo_participante?.nombre_tipo}</b>.
                                    </Alert.Description>
                                </Alert.Content>
                            </Alert.Root>
                        )}

                    </Card.Body>

                    <Card.Footer pt={4} flexDirection={{ base: "column", sm: "row" }} gap={3}>
                        <Button 
                            variant="outline" 
                            flex={1} 
                            onClick={() => navigate(-1)}
                            disabled={procesando}
                        >
                            Cancelar
                        </Button>
                        
                        <Button 
                            bg={colors.primary} 
                            color="white" 
                            flex={1}
                            _hover={{ bg: colors.primaryDark }}
                            onClick={handleInscribirse}
                            loading={procesando}
                            disabled={noApto || procesando}
                        >
                            {/* El texto del botón cambia según si es gratis o pago */}
                            {esGratuito ? "Generar Orden (Gratuita)" : "Generar Orden de Pago"}
                        </Button>
                    </Card.Footer>
                </Card.Root>
            </Flex>
        </Box>
    );
}