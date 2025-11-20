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

// ... (Interfaces Rol, Usuario, ErrorResponse quedan igual)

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

const UniversityColors = {
    wine: "#800000",
    darkWine: "#600000",
    lightWine: "#F5E6E8",
    white: "#FFFFFF",
    black: "#1A1A1A",
    lightGray: "#F8F9FA",
    mediumGray: "#E2E8F0",
    textSecondary: "#64748B",
    borderColor: "#CBD5E0",
};

const ListUsuarios = () => {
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
            const rolesFiltrados = data.filter(
                r => r.nombre_rol === 'Usuario' || r.nombre_rol === 'Administrador'
            );
            setRoles(rolesFiltrados);
            if (rolesFiltrados.length > 0) {
                setIdRol(rolesFiltrados[0].id_rol);
            }
        } catch (err) {
            console.error("Error al cargar roles:", err);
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
                password: cedula,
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

    // Vista del formulario (Se asume que los estilos del formulario ya están bien)
    if (mostrarFormulario) {
        return (
            <Box bg={UniversityColors.lightGray} minH="100vh" py={8} px={4}>
                <Box maxW="700px" mx="auto">
                    {/* Header del formulario */}
                    <Flex justify="space-between" align="center" mb={8}>
                        <Box >
                            <Heading size="xl" color={UniversityColors.black} mb={2} >
                                Crear Nuevo Usuario
                            </Heading>
                            <Text color={UniversityColors.textSecondary} fontSize="md">
                                Complete los datos del nuevo usuario
                            </Text>
                        </Box>

                    </Flex>

                    {/* Formulario */}
                    <Box
                        bg={UniversityColors.white}
                        p={8}
                        borderRadius="xl"
                        boxShadow="0 4px 6px rgba(252, 251, 251, 0.88)"
                        border="1px solid"
                        borderColor={UniversityColors.borderColor}
                    >
                        <form onSubmit={handleCreateUser}>
                            <Stack gap={6}>
                                <Flex gap={4} direction={{ base: "column", md: "row" }}>
                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                            Nombres *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: Juan Carlos"
                                            value={nombres}
                                            onChange={(e) => setNombres(e.target.value)}
                                            size="lg"
                                            borderColor={UniversityColors.borderColor}
                                            _focus={{
                                                borderColor: UniversityColors.wine,
                                                boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                                            }}
                                            // **Añadido para ignorar Modo Oscuro en Input:**
                                            color={UniversityColors.black} 
                                            bg={UniversityColors.white}
                                            _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}
                                        />
                                    </Field.Root>

                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                            Apellidos *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: Pérez García"
                                            value={apellidos}
                                            onChange={(e) => setApellidos(e.target.value)}
                                            size="lg"
                                            borderColor={UniversityColors.borderColor}
                                            _focus={{
                                                borderColor: UniversityColors.wine,
                                                boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                                            }}
                                            // **Añadido para ignorar Modo Oscuro en Input:**
                                            color={UniversityColors.black} 
                                            bg={UniversityColors.white}
                                            _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}
                                        />
                                    </Field.Root>
                                </Flex>

                                <Flex gap={4} direction={{ base: "column", md: "row" }}>
                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                            Cédula *
                                        </Field.Label>
                                        <Input
                                            type="text"
                                            placeholder="Ej: 1234567890"
                                            value={cedula}
                                            onChange={(e) => setCedula(e.target.value)}
                                            maxLength={10}
                                            size="lg"
                                            borderColor={UniversityColors.borderColor}
                                            _focus={{
                                                borderColor: UniversityColors.wine,
                                                boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                                            }}
                                            // **Añadido para ignorar Modo Oscuro en Input:**
                                            color={UniversityColors.black} 
                                            bg={UniversityColors.white}
                                            _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}
                                        />
                                    </Field.Root>

                                    <Field.Root flex={1}>
                                        <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                            Fecha de Nacimiento *
                                        </Field.Label>
                                        <Input
                                            type="date"
                                            value={fecha_nacimiento}
                                            onChange={(e) => setFechaNacimiento(e.target.value)}
                                            size="lg"
                                            borderColor={UniversityColors.borderColor}
                                            _focus={{
                                                borderColor: UniversityColors.wine,
                                                boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                                            }}
                                            // **Añadido para ignorar Modo Oscuro en Input:**
                                            color={UniversityColors.black} 
                                            bg={UniversityColors.white}
                                            _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}
                                        />
                                    </Field.Root>
                                </Flex>

                                <Field.Root>
                                    <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                        Correo Electrónico *
                                    </Field.Label>
                                    <Input
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        size="lg"
                                        borderColor={UniversityColors.borderColor}
                                        _focus={{
                                            borderColor: UniversityColors.wine,
                                            boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                                        }}
                                        // **Añadido para ignorar Modo Oscuro en Input:**
                                        color={UniversityColors.black} 
                                        bg={UniversityColors.white}
                                        _dark={{ color: UniversityColors.black, bg: UniversityColors.white }}
                                    />
                                </Field.Root>

                                <Field.Root>
                                    <Field.Label fontWeight="600" color={UniversityColors.black} mb={2}>
                                        Rol *
                                    </Field.Label>
                                    <NativeSelect.Root size="lg">
                                        <NativeSelect.Field
                                            value={id_rol}
                                            onChange={(e) => setIdRol(e.target.value)}
                                            borderColor={UniversityColors.borderColor}
                                            // **Ajustes para visibilidad en modo oscuro:**
                                            color={UniversityColors.black}
                                            bg={UniversityColors.white}
                                            _dark={{
                                                color: UniversityColors.black,
                                                bg: UniversityColors.white,
                                                borderColor: UniversityColors.borderColor,
                                                _placeholder: { color: UniversityColors.textSecondary },
                                            }}
                                        >
                                            {roles.map((rol) => (
                                                <option
                                                    key={rol.id_rol}
                                                    value={rol.id_rol}
                                                    style={{
                                                        color: UniversityColors.black,
                                                        backgroundColor: UniversityColors.white,
                                                    }}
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
                                        color={UniversityColors.borderColor}
                                        size="lg"
                                        flex={1}
                                        onClick={() => setMostrarFormulario(false)}
                                        borderColor={UniversityColors.textSecondary}
                                        _hover={{ bg: UniversityColors.lightGray }}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="submit"
                                        bg={UniversityColors.wine}
                                        color={UniversityColors.white}
                                        size="lg"
                                        flex={1}
                                        _hover={{ bg: UniversityColors.darkWine }}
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

    // Vista de la tabla
    return (
        <Box bg={UniversityColors.lightGray} minH="100vh" py={6} px={{ base: 4, md: 8 }}>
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
                        <Heading
                            size="2xl"
                            color={UniversityColors.black}
                            fontWeight="700"
                            mb={2}
                        >
                            Gestión de Usuarios
                        </Heading>
                        <Text color={UniversityColors.textSecondary} fontSize="md">
                            {usuariosFiltrados.length} {usuariosFiltrados.length === 1 ? 'usuario' : 'usuarios'} en el sistema
                        </Text>
                    </Box>

                    <Button
                        bg={UniversityColors.wine}
                        color={UniversityColors.white}
                        onClick={handleMostrarFormulario}
                        size="lg"
                        fontWeight="600"
                        px={8}
                        _hover={{
                            bg: UniversityColors.darkWine,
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
                        bg={UniversityColors.white}
                        borderColor={UniversityColors.borderColor}
                        size="lg"
                        _focus={{
                            borderColor: UniversityColors.wine,
                            boxShadow: `0 0 0 1px ${UniversityColors.wine}`
                        }}
                        // 🔑 CORRECCIÓN IMPORTANTE PARA MODO OSCURO (BUSCADOR)
                        color={UniversityColors.black}
                        _dark={{ 
                            bg: UniversityColors.white, 
                            color: UniversityColors.black, 
                            borderColor: UniversityColors.borderColor 
                        }}
                        // 🔑 FIN CORRECCIÓN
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
                    bg={UniversityColors.white}
                    _hover={{ bg: UniversityColors.white }}
                    borderRadius="xl"
                    
                    overflow="hidden"
                    boxShadow="0 4px 6px rgba(252, 251, 251, 0.88)"
                    border="1px solid"
                    borderColor={UniversityColors.borderColor}
                    _dark={{ 
                        bg: UniversityColors.white, 
                        borderColor: UniversityColors.borderColor,
                        _hover: { bg: UniversityColors.white }
                    }}
    
                >
                    {loading ? (
                        <Flex
                            justify="center"
                            align="center"
                            py={16}
                            bg={UniversityColors.white}
                            color={UniversityColors.textSecondary}
                            _dark={{ bg: UniversityColors.white, color: UniversityColors.textSecondary }}
                            aria-busy="true"
                        >
                            <Text fontSize="lg" color={UniversityColors.textSecondary} _dark={{ color: UniversityColors.textSecondary }}>
                                Cargando usuarios...
                            </Text>
                        </Flex>
                    ) : (
                        <Box overflowX="auto">
                            <Table.Root size="md">
                                <Table.Header>
                                    {/* El color del texto del encabezado debe ser explícito */}
                                    <Table.Row bg={UniversityColors.lightGray} _dark={{ bg: UniversityColors.lightGray }}>
                                        {["Usuario", "Correo Electrónico", "Cédula", "Rol", "Estado", "Acciones"].map(
                                            (col) => (
                                                <Table.ColumnHeader
                                                    key={col}
                                                    color={UniversityColors.black}
                                                    fontWeight="700"
                                                    fontSize="sm"
                                                    py={4}
                                                    px={6}
                                                    textTransform="uppercase"
                                                    letterSpacing="wider"
                                                    // 🔑 CORRECCIÓN: Asegurar texto negro en modo oscuro
                                                    _dark={{ color: UniversityColors.black }}
                                                >
                                                    {col}
                                                </Table.ColumnHeader>
                                            )
                                        )}
                                    </Table.Row>
                                </Table.Header>

                                <Table.Body bg={UniversityColors.white} _dark={{ bg: UniversityColors.white }} _hover={{ bg: UniversityColors.lightGray }}>
                                    {usuariosFiltrados.length === 0 ? (
                                        <Table.Row bg={UniversityColors.white} _dark={{ bg: UniversityColors.white }}>
                                            <Table.Cell colSpan={6} py={12}>
                                                {/* 🔑 CORRECCIÓN: Asegurar color de texto cuando no hay resultados */}
                                                <Flex direction="column" align="center" gap={3}>
                                                    <Text
                                                        color={UniversityColors.textSecondary}
                                                        fontSize="lg"
                                                        fontWeight="500"
                                                        _dark={{ color: UniversityColors.textSecondary }}
                                                    >
                                                        {filtro ? "No se encontraron usuarios con ese criterio de búsqueda" : "No hay usuarios registrados en el sistema"}
                                                    </Text>
                                                </Flex>
                                            </Table.Cell>
                                        </Table.Row>
                                    ) : (
                                        usuariosFiltrados.map((user, idx) => (
                                            <Table.Row
                                                key={user.id_usuario}
                                                _hover={{ bg: UniversityColors.lightGray }}
                                                // 🔑 CORRECCIÓN: Mantener el fondo blanco en filas y el color de hover
                                                bg={UniversityColors.white}
                                                _dark={{ bg: UniversityColors.white, _hover: { bg: UniversityColors.lightGray } }}
                                                borderBottom={idx !== usuariosFiltrados.length - 1 ? "1px solid" : "none"}
                                                borderBottomColor={UniversityColors.mediumGray}
                                            >
                                                <Table.Cell py={4} px={6}>
                                                    <Text fontWeight="600" color={UniversityColors.black} _dark={{ color: UniversityColors.black }}>
                                                        {user.nombres} {user.apellidos}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Text color={UniversityColors.textSecondary} _dark={{ color: UniversityColors.textSecondary }}>
                                                        {user.email}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Text color={UniversityColors.textSecondary} _dark={{ color: UniversityColors.textSecondary }}>
                                                        {user.cedula}
                                                    </Text>
                                                </Table.Cell>

                                                <Table.Cell py={4} px={6}>
                                                    <Tag.Root
                                                        size="md"
                                                        bg={UniversityColors.lightGray}
                                                        borderRadius="full"
                                                        // 🔑 CORRECCIÓN: Asegurar colores de Tag en modo oscuro
                                                        _dark={{ bg: UniversityColors.lightGray }}
                                                    >
                                                        <Tag.Label fontWeight="600" color={UniversityColors.black} _dark={{ color: UniversityColors.black }}>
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
                                                        borderColor={user.isActive ? "red.500" : UniversityColors.wine}
                                                        color={user.isActive ? "red.600" : UniversityColors.wine}
                                                        _hover={{
                                                            bg: user.isActive ? "red.50" : UniversityColors.lightWine,
                                                        }}
                                                        onClick={() => handleToggleActiveState(user)}
                                                        fontWeight="600"
                                                        // 🔑 CORRECCIÓN: Mantener el color del texto del botón en modo oscuro
                                                        _dark={{ color: user.isActive ? "red.600" : UniversityColors.wine, borderColor: user.isActive ? "red.500" : UniversityColors.wine, _hover: { bg: user.isActive ? "red.50" : UniversityColors.lightWine } }}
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