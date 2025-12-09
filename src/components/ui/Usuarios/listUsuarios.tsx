import {
    Box,
    Button,
    Flex,
    Heading,
    Table,
    Tag,
    Input,
    Text,
    Field,
    Stack,
    NativeSelect,
} from "@chakra-ui/react";
import { useEffect, useState, useMemo } from "react";
import ClientAxios from "@/config/axios";
import { AxiosError } from "axios";
import { useThemeColors } from "@/hooks/useThemeColors";

interface Rol {
    id_rol: string;
    nombre_rol: string;
}

interface Usuario {
    id_usuario: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    email: string;
    isActive: boolean;
    rol: Rol;
}

interface ErrorResponse {
    message: string;
}

const ListUsuarios = () => {
    const colors = useThemeColors();
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [filtro, setFiltro] = useState("");
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    // Estados del formulario
    const [nombres, setNombres] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [cedula, setCedula] = useState("");
    const [email, setEmail] = useState("");
    const [fecha_nacimiento, setFechaNacimiento] = useState("");
    const [id_rol, setIdRol] = useState("");
    const [roles, setRoles] = useState<Rol[]>([]);
    const [formError, setFormError] = useState<string | null>(null);
    const [formSuccess, setFormSuccess] = useState<string | null>(null);
    const [creatingUser, setCreatingUser] = useState(false);

    useEffect(() => {
        fetchUsuarios();
        fetchRoles();
        setCurrentUserId(localStorage.getItem("userId"));
    }, []);

    const fetchUsuarios = async () => {
        try {
            setError(null);
            setLoading(true);
            const { data } = await ClientAxios.get<Usuario[]>("/usuario");
            setUsuarios(data);
        } catch (err) {
            const axiosError = err as AxiosError<ErrorResponse>;
            setError(axiosError.response?.data?.message ?? "Error al cargar usuarios.");
        } finally {
            setLoading(false);
        }
    };

    const fetchRoles = async () => {
        try {
            const { data } = await ClientAxios.get<Rol[]>('/rol');
            // 🔹 CAMBIO AQUÍ: Filtramos por 'Administrador' y 'Responsable'
            const rolesFiltrados = data.filter(
                r => r.nombre_rol === 'Administrador' || r.nombre_rol === 'Responsable'
            );
            
            setRoles(rolesFiltrados);
            
            // Seleccionar el primero por defecto si hay resultados
            if (rolesFiltrados.length > 0) {
                setIdRol(rolesFiltrados[0].id_rol);
            }
        } catch (err) {
            console.error("Error al cargar roles:", err);
            setError("Error al cargar la lista de roles.");
        }
    };

    const handleToggleActiveState = async (usuario: Usuario) => {
        try {
            setError(null);
            const newActiveState = !usuario.isActive;

            await ClientAxios.patch(`/usuario/${usuario.id_usuario}`, {
                isActive: newActiveState,
            });

            setUsuarios((prev) =>
                prev.map((u) =>
                    u.id_usuario === usuario.id_usuario
                        ? { ...u, isActive: newActiveState }
                        : u
                )
            );
        } catch (err) {
            const axiosError = err as AxiosError<ErrorResponse>;
            setError(axiosError.response?.data?.message ?? "Error al cambiar estado.");
        }
    };

    const handleMostrarFormulario = () => {
        setNombres("");
        setApellidos("");
        setCedula("");
        setEmail("");
        setFechaNacimiento("");
        // Reiniciar el rol seleccionado al primero disponible
        if (roles.length > 0) {
            setIdRol(roles[0].id_rol);
        }
        setFormError(null);
        setFormSuccess(null);
        setMostrarFormulario(true);
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFormSuccess(null);

        if (!nombres || !apellidos || !cedula || !email || !fecha_nacimiento || !id_rol) {
            setFormError("Todos los campos son obligatorios.");
            return;
        }

        try {
            setCreatingUser(true);
            await ClientAxios.post("/usuario", {
                nombres,
                apellidos,
                cedula,
                email,
                password: cedula, // Contraseña por defecto = Cédula
                fecha_nacimiento,
                id_rol: id_rol,
                perfil_completo: false,
            });

            setFormSuccess("¡Usuario creado exitosamente!");

            setTimeout(() => {
                fetchUsuarios();
                setMostrarFormulario(false);
            }, 1500);
        } catch (err) {
            const axiosError = err as AxiosError<ErrorResponse>;
            setFormError(axiosError.response?.data?.message ?? "Error al crear el usuario.");
        } finally {
            setCreatingUser(false);
        }
    };

    const usuariosFiltrados = useMemo(() => {
        return usuarios
            .filter((u) => u.id_usuario !== currentUserId)
            .filter((u) => {
                if (filtro.trim() === "") return true;
                const searchTerm = filtro.toLowerCase();
                const nombreCompleto = `${u.nombres} ${u.apellidos}`.toLowerCase();
                return (
                    nombreCompleto.includes(searchTerm) ||
                    u.email.toLowerCase().includes(searchTerm) ||
                    u.cedula.includes(searchTerm) ||
                    u.rol.nombre_rol.toLowerCase().includes(searchTerm)
                );
            });
    }, [usuarios, filtro, currentUserId]);

    // ─────────────────────────────────────────────────────────────
    // RENDER: FORMULARIO DE CREACIÓN
    // ─────────────────────────────────────────────────────────────
    if (mostrarFormulario) {
        return (
            <Box bg={colors.background} minH="100vh" py={8} px={4}>
                <Box maxW="700px" mx="auto">
                    {/* Header del formulario */}
                    <Flex justify="space-between" align="center" mb={8}>
                        <Box>
                            <Heading size="xl" color={colors.primary} mb={2}>
                                Crear Nuevo Usuario
                            </Heading>
                            <Text color="gray.600" fontSize="md">
                                Ingrese los datos para registrar un Administrador o Responsable
                            </Text>
                        </Box>
                    </Flex>

                    {/* Formulario */}
                    <Box
                        bg="white"
                        p={8}
                        borderRadius="xl"
                        boxShadow="0 4px 6px rgba(0,0,0,0.07)"
                        border="1px solid"
                        borderColor="gray.200"
                    >
                        <form onSubmit={handleCreateUser}>
                            <Stack gap={6}>
                                <Flex gap={4} direction={{ base: "column", md: "row" }}>
                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                            Nombres *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: Juan Carlos"
                                            value={nombres}
                                            onChange={(e) => setNombres(e.target.value)}
                                            size="lg"
                                            borderColor="gray.300"
                                            _focus={{
                                                borderColor: colors.primary,
                                                boxShadow: `0 0 0 1px ${colors.primary}`
                                            }}
                                            color="gray.800"
                                            bg="white"
                                        />
                                    </Field.Root>

                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                            Apellidos *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: Pérez García"
                                            value={apellidos}
                                            onChange={(e) => setApellidos(e.target.value)}
                                            size="lg"
                                            borderColor="gray.300"
                                            _focus={{
                                                borderColor: colors.primary,
                                                boxShadow: `0 0 0 1px ${colors.primary}`
                                            }}
                                            color="gray.800"
                                            bg="white"
                                        />
                                    </Field.Root>
                                </Flex>

                                <Flex gap={4} direction={{ base: "column", md: "row" }}>
                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                            Cédula *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: 1234567890"
                                            value={cedula}
                                            onChange={(e) => setCedula(e.target.value)}
                                            maxLength={10}
                                            size="lg"
                                            borderColor="gray.300"
                                            _focus={{
                                                borderColor: colors.primary,
                                                boxShadow: `0 0 0 1px ${colors.primary}`
                                            }}
                                            color="gray.800"
                                            bg="white"
                                        />
                                    </Field.Root>

                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                            Fecha de Nacimiento *
                                        </Field.Label>
                                        <Input
                                            type="date"
                                            value={fecha_nacimiento}
                                            onChange={(e) => setFechaNacimiento(e.target.value)}
                                            size="lg"
                                            borderColor="gray.300"
                                            _focus={{
                                                borderColor: colors.primary,
                                                boxShadow: `0 0 0 1px ${colors.primary}`
                                            }}
                                            color="gray.800"
                                            bg="white"
                                        />
                                    </Field.Root>
                                </Flex>

                                <Field.Root>
                                    <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                        Correo Electrónico *
                                    </Field.Label>
                                    <Input
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        size="lg"
                                        borderColor="gray.300"
                                        _focus={{
                                            borderColor: colors.primary,
                                            boxShadow: `0 0 0 1px ${colors.primary}`
                                        }}
                                        color="gray.800"
                                        bg="white"
                                    />
                                </Field.Root>

                                <Field.Root>
                                    <Field.Label fontWeight="600" color={colors.primary} mb={2}>
                                        Rol *
                                    </Field.Label>
                                    <NativeSelect.Root size="lg">
                                        <NativeSelect.Field
                                            value={id_rol}
                                            onChange={(e) => setIdRol(e.target.value)}
                                            borderColor="gray.300"
                                            color="gray.800"
                                            bg="white"
                                        >
                                            {roles.length === 0 && <option>No hay roles disponibles</option>}
                                            {roles.map((rol) => (
                                                <option
                                                    key={rol.id_rol}
                                                    value={rol.id_rol}
                                                >
                                                    {rol.nombre_rol}
                                                </option>
                                            ))}
                                        </NativeSelect.Field>
                                        <NativeSelect.Indicator />
                                    </NativeSelect.Root>
                                </Field.Root>

                                {formError && (
                                    <Box bg="red.50" p={4} borderRadius="lg" border="1px solid" borderColor="red.200">
                                        <Text color="red.700" fontWeight="500">{formError}</Text>
                                    </Box>
                                )}

                                {formSuccess && (
                                    <Box bg="green.50" p={4} borderRadius="lg" border="1px solid" borderColor="green.200">
                                        <Text color="green.700" fontWeight="500">{formSuccess}</Text>
                                    </Box>
                                )}

                                <Flex gap={3} mt={4}>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="lg"
                                        flex={1}
                                        onClick={() => setMostrarFormulario(false)}
                                        borderColor="gray.300"
                                        _hover={{ bg: "gray.100" }}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="submit"
                                        bg={colors.primary}
                                        color="white"
                                        size="lg"
                                        flex={1}
                                        _hover={{ bg: colors.primaryDark }}
                                        loading={creatingUser}
                                        disabled={!!formSuccess}
                                    >
                                        Crear Usuario
                                    </Button>
                                </Flex>
                            </Stack>
                        </form>
                    </Box>
                </Box>
            </Box>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // RENDER: TABLA DE USUARIOS
    // ─────────────────────────────────────────────────────────────
    return (
        <Box bg={colors.background} minH="100vh" py={6} px={{ base: 4, md: 8 }}>
            <Box maxW="1400px" mx="auto">
                {/* Header */}
                <Flex
                    justify="space-between"
                    align={{ base: "stretch", md: "center" }}
                    mb={6}
                    gap={4}
                    direction={{ base: "column", md: "row" }}
                >
                    <Box>
                        <Heading size="2xl" color={colors.primary} fontWeight="700" mb={2}>
                            Gestión de Usuarios
                        </Heading>
                        <Text color="gray.600" fontSize="md">
                            {usuariosFiltrados.length} {usuariosFiltrados.length === 1 ? 'usuario' : 'usuarios'} en el sistema
                        </Text>
                    </Box>

                    <Button
                        bg={colors.primary}
                        color="white"
                        onClick={handleMostrarFormulario}
                        size="lg"
                        fontWeight="600"
                        px={8}
                        _hover={{
                            bg: colors.primaryDark,
                            transform: "translateY(-1px)",
                            boxShadow: "lg"
                        }}
                        transition="all 0.2s"
                    >
                        + Crear Usuario
                    </Button>
                </Flex>

                {/* Búsqueda */}
                <Box mb={6}>
                    <Input
                        placeholder="Buscar por nombre, correo, cédula o rol..."
                        value={filtro}
                        onChange={(e) => setFiltro(e.target.value)}
                        bg="white"
                        borderColor="gray.300"
                        size="lg"
                        _focus={{
                            borderColor: colors.primary,
                            boxShadow: `0 0 0 1px ${colors.primary}`
                        }}
                        color="gray.800"
                    />
                </Box>

                {/* Error */}
                {error && (
                    <Box
                        mb={6}
                        bg="red.50"
                        border="1px solid"
                        borderColor="red.200"
                        p={4}
                        borderRadius="lg"
                    >
                        <Text color="red.700" fontWeight="500">{error}</Text>
                    </Box>
                )}

                {/* Tabla */}
                <Box
                    bg="white"
                    borderRadius="xl"
                    overflow="hidden"
                    boxShadow="0 4px 6px rgba(0,0,0,0.07)"
                    border="1px solid"
                    borderColor="gray.200"
                >
                    {loading ? (
                        <Flex justify="center" align="center" py={16}>
                            <Text fontSize="lg" color="gray.600">
                                Cargando usuarios...
                            </Text>
                        </Flex>
                    ) : (
                        <Box overflowX="auto">
                            <Table.Root size="md">
                                <Table.Header>
                                    <Table.Row bg="gray.50">
                                        {["Usuario", "Correo Electrónico", "Cédula", "Rol", "Estado", "Acciones"].map(
                                            (col) => (
                                                <Table.ColumnHeader
                                                    key={col}
                                                    color={colors.primary}
                                                    fontWeight="700"
                                                    fontSize="sm"
                                                    py={4}
                                                    px={6}
                                                    textTransform="uppercase"
                                                    letterSpacing="wider"
                                                >
                                                    {col}
                                                </Table.ColumnHeader>
                                            )
                                        )}
                                    </Table.Row>
                                </Table.Header>

                                <Table.Body bg="white">
                                    {usuariosFiltrados.length === 0 ? (
                                        <Table.Row>
                                            <Table.Cell colSpan={6} py={12}>
                                                <Flex direction="column" align="center" gap={3}>
                                                    <Text color="gray.600" fontSize="lg" fontWeight="500">
                                                        {filtro ? "No se encontraron usuarios con ese criterio de búsqueda" : "No hay usuarios registrados en el sistema"}
                                                    </Text>
                                                </Flex>
                                            </Table.Cell>
                                        </Table.Row>
                                    ) : (
                                        usuariosFiltrados.map((user, idx) => (
                                            <Table.Row
                                                key={user.id_usuario}
                                                _hover={{ bg: "gray.50" }}
                                                borderBottom={idx !== usuariosFiltrados.length - 1 ? "1px solid" : "none"}
                                                borderBottomColor="gray.200"
                                            >
                                                <Table.Cell py={4} px={6}>
                                                    <Text fontWeight="600" color="gray.900">
                                                        {user.nombres} {user.apellidos}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Text color="gray.600">
                                                        {user.email}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Text color="gray.600">
                                                        {user.cedula}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Tag.Root size="md" bg="gray.100" borderRadius="full">
                                                        <Tag.Label fontWeight="600" color="gray.800">
                                                            {user.rol.nombre_rol}
                                                        </Tag.Label>
                                                    </Tag.Root>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Tag.Root
                                                        size="md"
                                                        colorPalette={user.isActive ? "green" : "red"}
                                                        borderRadius="full"
                                                    >
                                                        <Tag.Label fontWeight="600">
                                                            {user.isActive ? "Activo" : "Inactivo"}
                                                        </Tag.Label>
                                                    </Tag.Root>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        borderColor={user.isActive ? "red.500" : colors.primary}
                                                        color={user.isActive ? "red.600" : colors.primary}
                                                        _hover={{
                                                            bg: user.isActive ? "red.50" : `${colors.primary}15`,
                                                        }}
                                                        onClick={() => handleToggleActiveState(user)}
                                                        fontWeight="600"
                                                    >
                                                        {user.isActive ? "Desactivar" : "Activar"}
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
            </Box>
        </Box>
    );
};

export default ListUsuarios;