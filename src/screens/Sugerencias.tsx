import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClientAxios from '@/config/axios';
import {
    Box, Button, Flex, Heading, Input,
    Textarea, Stack, Text,
    Badge, Table,
    useBreakpointValue,
    Field,
    NativeSelect,
    Link,
    Spinner,
    Center,
    Icon} from "@chakra-ui/react";
import GenericDialog from "@/components/ui/dialog";
import { toaster } from "@/components/ui/toaster";
import { FaFileAlt, FaExternalLinkAlt, FaInfoCircle } from "react-icons/fa";
import NavBar from "@/components/ui/NavBar"; // 🔹 IMPORTANTE: Importamos la NavBar

// Paleta de colores consistente
const ThemeColors = {
    // headerBg: "#3B5BDB", // Ya no se usa el azul fuerte de cabecera manual
    bg: "#F5F7FA",
    white: "#FFFFFF",
    textPrimary: "#333333",
    textSecondary: "#666666",
    border: "#E2E8F0",
    buttonBg: "#800000", // Cambiado al Vino institucional para botones principales
};

interface Solicitud {
    id: number;
    titulo: string;
    descripcion: string;
    moduloAfectado: string;
    tipoCambio: string;
    prioridad: string;
    estado: string; 
    jiraKey?: string;
}

interface UsuarioLocal {
    id: string;
    nombre: string;
    email: string;
}

const Sugerencias = () => {
    const navigate = useNavigate();
    // --- ESTADOS GLOBALES ---
    const [rol, setRol] = useState("");
    const [loading, setLoading] = useState(false);
    
    // --- ESTADOS FORMULARIO ---
    const [titulo, setTitulo] = useState("");
    const [moduloAfectado, setModuloAfectado] = useState("");
    const [tipoCambio, setTipoCambio] = useState("MEJORA");
    const [prioridad, setPrioridad] = useState("MEDIA");
    const [descripcion, setDescripcion] = useState("");
    const [fechaSolicitud, setFechaSolicitud] = useState(new Date().toISOString().split('T')[0]);
    const [usuario, setUsuario] = useState<UsuarioLocal>({ id: "", nombre: "", email: "" });

    // --- ESTADOS TABLA (Desarrollador) ---
    const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
    const [selectedSol, setSelectedSol] = useState<Solicitud | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // 1. Cargar Datos y Determinar Vista
    useEffect(() => {
        const initData = () => {
            const storedRole = localStorage.getItem('roleName');
            const userId = localStorage.getItem('userId');
            const userName = localStorage.getItem('userName') || "";
            
            if (!storedRole || !userId) {
                navigate("/AccesoDenegado");
                return;
            }

            const userRol = storedRole.toUpperCase();
            setRol(userRol);

            // Configurar usuario local para formulario
            const displayName = userName.split('@')[0];
            setUsuario({
                id: userId,
                nombre: displayName.charAt(0).toUpperCase() + displayName.slice(1),
                email: userName.includes('@') ? userName : `${userName}@uta.edu.ec`
            });

            // Si es DESARROLLADOR, cargamos la lista
            if (userRol === 'DESARROLLADOR') {
                fetchSolicitudes();
            }
        };
        initData();
    }, [navigate]); // Agregamos navigate a dependencias

    const fetchSolicitudes = async () => {
        setLoading(true);
        try {
            const { data } = await ClientAxios.get('/solicitud-cambio');
            setSolicitudes(data);
        } catch (err) {
            console.error(err);
            toaster.create({ title: "Error", description: "No se pudieron cargar las solicitudes.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    // 2. Enviar Solicitud (Para Usuarios/Admin)
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!titulo || !moduloAfectado || !descripcion) {
            toaster.create({ title: "Error", description: "Complete todos los campos obligatorios.", type: "error" });
            return;
        }

        setLoading(true);
        try {
            await ClientAxios.post("/solicitud-cambio", {
                titulo,
                moduloAfectado,
                tipoCambio,
                prioridad,
                descripcion,
                fechaSolicitud,
                id_usuario: usuario.id
            });

            toaster.create({ title: "Éxito", description: "Solicitud enviada correctamente.", type: "success" });
            
            // Limpiar formulario
            setTitulo("");
            setDescripcion("");
            setModuloAfectado("");
            setPrioridad("MEDIA");
            
        } catch (err: any) {
            const message = err.response?.data?.message ?? "Error al enviar la solicitud.";
            toaster.create({ title: "Error", description: message, type: "error" });
        } finally {
            setLoading(false);
        }
    };

    // 3. Acciones Desarrollador
    const handleEvaluar = async (sol: Solicitud) => {
        try {
            if (sol.estado === 'PENDIENTE') {
                await ClientAxios.patch(`/solicitud-cambio/${sol.id}/evaluar`);
                fetchSolicitudes();
            }
            setSelectedSol(sol);
            setIsModalOpen(true);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAprobar = async () => {
        if (!selectedSol) return;
        setActionLoading(true);
        try {
            await ClientAxios.patch(`/solicitud-cambio/${selectedSol.id}/aprobar`);
            toaster.create({ title: "Aprobado", description: "Solicitud aprobada.", type: "success" });
            setIsModalOpen(false);
            fetchSolicitudes();
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRechazar = async () => {
        if (!selectedSol) return;
        if(!window.confirm("¿Estás seguro de rechazar?")) return;

        setActionLoading(true);
        try {
            await ClientAxios.patch(`/solicitud-cambio/${selectedSol.id}/rechazar`);
            toaster.create({ title: "Rechazado", description: "Solicitud eliminada.", type: "warning" });
            setIsModalOpen(false);
            fetchSolicitudes();
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(false);
        }
    };

    // ====================================================================
    // VISTA 1: TABLA DE GESTIÓN (SOLO DESARROLLADOR)
    // ====================================================================
    if (rol === 'DESARROLLADOR') {
        return (
            <Box bg={ThemeColors.bg} minH="100vh">
                {/* 🔹 NAVBAR AGREGADA */}
                <NavBar />

                <Box py={8} px={{ base: 4, md: 8 }}>
                    <Box maxW="1400px" mx="auto">
                        <Flex justify="space-between" align="center" mb={6}>
                            <Box>
                                <Heading size="xl" color={ThemeColors.textPrimary} mb={2}>
                                    Panel de Control de Cambios
                                </Heading>
                                <Text color={ThemeColors.textSecondary} fontSize="md">
                                    Solicitudes entrantes sincronizadas con Jira
                                </Text>
                            </Box>
                            {/* El botón Salir ya está en el NavBar */}
                        </Flex>

                        <Box bg="white" borderRadius="xl" boxShadow="sm" border="1px solid" borderColor={ThemeColors.border} overflow="hidden">
                            {loading ? (
                                <Center py={16}><Spinner color={ThemeColors.buttonBg} /></Center>
                            ) : (
                                <Box overflowX="auto">
                                    <Table.Root size="md" striped>
                                        <Table.Header>
                                            <Table.Row bg="gray.100">
                                                <Table.ColumnHeader>ID</Table.ColumnHeader>
                                                <Table.ColumnHeader>Título</Table.ColumnHeader>
                                                <Table.ColumnHeader>Prioridad</Table.ColumnHeader>
                                                <Table.ColumnHeader>Estado</Table.ColumnHeader>
                                                <Table.ColumnHeader textAlign="center">Acción</Table.ColumnHeader>
                                            </Table.Row>
                                        </Table.Header>
                                        <Table.Body>
                                            {solicitudes.length === 0 ? (
                                                <Table.Row><Table.Cell colSpan={5} textAlign="center" py={8}>No hay solicitudes.</Table.Cell></Table.Row>
                                            ) : (
                                                solicitudes.map((sol) => (
                                                    <Table.Row key={sol.id}>
                                                        <Table.Cell fontWeight="bold">#{sol.id}</Table.Cell>
                                                        <Table.Cell>
                                                            <Text fontWeight="600">{sol.titulo}</Text>
                                                            <Badge variant="subtle" mt={1}>{sol.moduloAfectado}</Badge>
                                                        </Table.Cell>
                                                        <Table.Cell>
                                                            <Badge colorPalette={sol.prioridad === 'ALTA' ? 'red' : 'blue'}>{sol.prioridad}</Badge>
                                                        </Table.Cell>
                                                        <Table.Cell>
                                                            <Badge colorPalette={sol.estado === 'APROBADO' ? 'green' : sol.estado === 'RECHAZADO' ? 'red' : 'yellow'}>
                                                                {sol.estado}
                                                            </Badge>
                                                        </Table.Cell>
                                                        <Table.Cell textAlign="center">
                                                            <Button size="sm" variant="ghost" onClick={() => handleEvaluar(sol)}>
                                                                {sol.estado === 'PENDIENTE' ? 'Evaluar' : 'Ver Detalle'}
                                                            </Button>
                                                        </Table.Cell>
                                                    </Table.Row>
                                                ))
                                            )}
                                        </Table.Body>
                                    </Table.Root>
                                </Box>
                            )}
                        </Box>

                        {/* MODAL DE EVALUACIÓN */}
                        <GenericDialog 
                            isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} 
                            title={`Solicitud #${selectedSol?.id}`} size="lg"
                            footer={
                                selectedSol?.estado !== 'APROBADO' && selectedSol?.estado !== 'RECHAZADO' ? (
                                    <Flex gap={3}>
                                        <Button colorPalette="red" variant="outline" onClick={handleRechazar} loading={actionLoading}>Rechazar</Button>
                                        <Button bg={ThemeColors.buttonBg} color="white" onClick={handleAprobar} loading={actionLoading}>Aprobar</Button>
                                    </Flex>
                                ) : <Button onClick={() => setIsModalOpen(false)}>Cerrar</Button>
                            }
                        >
                            {selectedSol && (
                                <Stack gap={4}>
                                    <Box>
                                        <Text fontWeight="bold" fontSize="sm" color="gray.500">TÍTULO</Text>
                                        <Text fontSize="lg" fontWeight="600">{selectedSol.titulo}</Text>
                                    </Box>
                                    <Box p={4} bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.200">
                                        <Text whiteSpace="pre-wrap">{selectedSol.descripcion}</Text>
                                    </Box>
                                    {selectedSol.jiraKey && (
                                        <Link href={`https://javierpea0n.atlassian.net/browse/${selectedSol.jiraKey}`} target="_blank" color="blue.600" fontWeight="bold">
                                            Ver en Jira <FaExternalLinkAlt style={{ display: 'inline', marginLeft: '5px' }} />
                                        </Link>
                                    )}
                                </Stack>
                            )}
                        </GenericDialog>
                    </Box>
                </Box>
            </Box>
        );
    }

    // ====================================================================
    // VISTA 2: FORMULARIO (Para Usuario Final y Admin)
    // ====================================================================
    return (
        <Box bg={ThemeColors.bg} minH="100vh">
            
            {/* 🔹 NAVBAR AGREGADA */}
            <NavBar />

            {/* HEADER SIMPLIFICADO (Ya no es azul gigante, más integrado) */}
            <Box py={8} px={6} textAlign="center">
                <Box maxW="800px" mx="auto">
                    <Flex align="center" justify="center" gap={3} mb={2}>
                        <Icon as={FaFileAlt} color={ThemeColors.buttonBg} boxSize={6} />
                        <Heading color={ThemeColors.textPrimary} size="2xl">Gestión de Cambios</Heading>
                    </Flex>
                    <Text color={ThemeColors.textSecondary} fontSize="md">
                        Reporte de mejoras, errores y nuevas funcionalidades
                    </Text>
                </Box>
            </Box>

            {/* CONTENIDO PRINCIPAL */}
            <Box maxW="800px" mx="auto" px={4} pb={10}>
                <Box bg="white" shadow="lg" borderRadius="xl" overflow="hidden" borderTop="4px solid" borderColor={ThemeColors.buttonBg}>
                    <Box p={8}>
                        <form onSubmit={handleSubmit}>
                            <Stack gap={8}>
                                
                                {/* SECCIÓN 1: DATOS DEL SOLICITANTE */}
                                <Box>
                                    <Heading size="md" mb={4} color={ThemeColors.textPrimary} display="flex" alignItems="center" gap={2}>
                                        <Icon as={FaFileAlt} color={ThemeColors.buttonBg} /> Datos del Solicitante
                                    </Heading>
                                    <Flex direction={{ base: "column", md: "row" }} gap={4}>
                                        <Field.Root flex={1}>
                                            <Field.Label fontWeight="bold" color="gray.600">Nombre Completo</Field.Label>
                                            <Input value={usuario.nombre} readOnly bg="gray.50" color="gray.500" />
                                        </Field.Root>
                                        <Field.Root flex={1}>
                                            <Field.Label fontWeight="bold" color="gray.600">Correo Electrónico</Field.Label>
                                            <Input value={usuario.email} readOnly bg="gray.50" color="gray.500" />
                                        </Field.Root>
                                    </Flex>
                                </Box>

                                {/* SECCIÓN 2: INFORMACIÓN DEL SISTEMA */}
                                <Box>
                                    <Heading size="md" mb={4} color={ThemeColors.textPrimary} display="flex" alignItems="center" gap={2}>
                                        <Icon as={FaInfoCircle} color="purple.500" /> Información del Sistema
                                    </Heading>
                                    <Stack gap={4}>
                                        <Field.Root>
                                            <Field.Label fontWeight="bold" color="gray.600">Producto o Sistema (Título) *</Field.Label>
                                            <Input 
                                                placeholder="Ej: Sistema de Facturación" 
                                                value={titulo}
                                                onChange={(e) => setTitulo(e.target.value)}
                                            />
                                        </Field.Root>
                                        
                                        <Flex direction={{ base: "column", md: "row" }} gap={4}>
                                            <Field.Root flex={1}>
                                                <Field.Label fontWeight="bold" color="gray.600">Módulo o Función *</Field.Label>
                                                <NativeSelect.Root>
                                                    <NativeSelect.Field placeholder="Seleccione..." value={moduloAfectado} onChange={(e) => setModuloAfectado(e.target.value)}>
                                                        <option value="LANDING">Landing Page</option>
                                                        <option value="LOGIN">Login / Auth</option>
                                                        <option value="CURSOS">Gestión Cursos</option>
                                                        <option value="PAGOS">Pagos</option>
                                                        <option value="NOTAS">Notas</option>
                                                        <option value="SUGERENCIAS">Sugerencias</option>
                                                    </NativeSelect.Field>
                                                    <NativeSelect.Indicator />
                                                </NativeSelect.Root>
                                            </Field.Root>

                                            <Field.Root flex={1}>
                                                <Field.Label fontWeight="bold" color="gray.600">Tipo de Solicitud *</Field.Label>
                                                <NativeSelect.Root>
                                                    <NativeSelect.Field value={tipoCambio} onChange={(e) => setTipoCambio(e.target.value)}>
                                                        <option value="MEJORA">Mejora Visual</option>
                                                        <option value="CORRECTIVO">Reportar Error (Bug)</option>
                                                        <option value="NUEVO">Nueva Funcionalidad</option>
                                                    </NativeSelect.Field>
                                                    <NativeSelect.Indicator />
                                                </NativeSelect.Root>
                                            </Field.Root>
                                        </Flex>
                                    </Stack>
                                </Box>

                                {/* SECCIÓN 3: DESCRIPCIÓN */}
                                <Box>
                                    <Heading size="md" mb={4} color={ThemeColors.textPrimary}>Descripción del Cambio</Heading>
                                    <Stack gap={4}>
                                        <Field.Root>
                                            <Field.Label fontWeight="bold" color="gray.600">Fecha</Field.Label>
                                            <Input 
                                                type="date" 
                                                value={fechaSolicitud}
                                                onChange={(e) => setFechaSolicitud(e.target.value)}
                                                w="fit-content"
                                            />
                                        </Field.Root>

                                        <Field.Root>
                                            <Field.Label fontWeight="bold" color="gray.600">Detalle *</Field.Label>
                                            <Textarea 
                                                placeholder="Describa el cambio..."
                                                rows={5}
                                                value={descripcion}
                                                onChange={(e) => setDescripcion(e.target.value)}
                                            />
                                        </Field.Root>
                                    </Stack>
                                </Box>

                                {/* SECCIÓN 4: PRIORIDAD */}
                                <Box>
                                    <Heading size="md" mb={4} color={ThemeColors.textPrimary}>Nivel de Urgencia</Heading>
                                    <Field.Root>
                                        <Field.Label fontWeight="bold" color="gray.600">Prioridad *</Field.Label>
                                        <NativeSelect.Root>
                                            <NativeSelect.Field value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
                                                <option value="BAJA">Baja</option>
                                                <option value="MEDIA">Media</option>
                                                <option value="ALTA">Alta</option>
                                            </NativeSelect.Field>
                                            <NativeSelect.Indicator />
                                        </NativeSelect.Root>
                                    </Field.Root>
                                </Box>

                                <Flex gap={4} pt={4}>
                                    <Button 
                                        variant="outline" 
                                        size="xl" 
                                        flex={1} 
                                        onClick={() => navigate("/home")}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button 
                                        type="submit" 
                                        size="xl" 
                                        bg={ThemeColors.buttonBg} 
                                        color="white"
                                        flex={1}
                                        _hover={{ opacity: 0.9 }}
                                        loading={loading}
                                    >
                                        Enviar Solicitud
                                    </Button>
                                </Flex>

                            </Stack>
                        </form>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default Sugerencias;