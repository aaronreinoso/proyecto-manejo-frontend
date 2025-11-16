import { Colors } from "@/theme/Colors";
import {
    AlertRoot,
    Box,
    Button,
    Flex,
    Heading,
    Table,
    Tag,
    Input, // <-- AÑADIDO
} from "@chakra-ui/react";
import { useEffect, useState, useMemo } from "react"; // <-- AÑADIDO useMemo
import ClientAxios from "@/config/axios";
import { useNavigate } from "react-router-dom";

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

// Renombramos el componente para que coincida con el archivo
const ListUsuarios = () => {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    // --- NUEVO: Estado para el buscador ---
    const [filtro, setFiltro] = useState("");

    useEffect(() => {
        const fetchUsuarios = async () => {
            try {
                setError(null); // Limpiar error al re-cargar
                const { data } = await ClientAxios.get<Usuario[]>("/usuario");
                setUsuarios(data);
            } catch (err: any) {
                setError(err.response?.data?.message ?? "Error al cargar usuarios.");
            }
        };

        fetchUsuarios();
        setCurrentUserId(localStorage.getItem("userId"));
    }, []);

    const handleToggleActiveState = async (usuario: Usuario) => {
        try {
            setError(null); // Limpiar error al cambiar estado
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
        } catch (err: any) {
            setError(err.response?.data?.message ?? "Error al cambiar estado.");
        }
    };

    // --- NUEVO: Lógica de filtrado en el frontend ---
    const usuariosFiltrados = useMemo(() => {
        return usuarios
            // 1. Filtra al usuario logueado
            .filter((u) => u.id_usuario !== currentUserId)
            // 2. Filtra por el término de búsqueda
            .filter((u) => {
                if (filtro.trim() === "") return true; // Si no hay filtro, muestra todo

                const searchTerm = filtro.toLowerCase();
                // Combina nombres y apellidos para buscar
                const nombreCompleto = `${u.nombres} ${u.apellidos}`.toLowerCase();

                return (
                    nombreCompleto.includes(searchTerm) ||
                    u.email.toLowerCase().includes(searchTerm) ||
                    u.cedula.includes(searchTerm) ||
                    u.rol.nombre_rol.toLowerCase().includes(searchTerm)
                );
            });
    }, [usuarios, filtro, currentUserId]); // Se recalcula si cambia la lista, el filtro o el user id

    return (
        // Se mantiene tu estructura con Colors.ts
        <Box bg={Colors.pageBgColor} minH="100vh">
            <Box height="1px" bg={Colors.inputBorder} mb={6} />
            <Heading size="lg" mb={4} color={Colors.labelColor} textAlign="center">
                Lista de Usuarios
            </Heading>

            {/* --- MODIFICADO: Flex ahora incluye el Input --- */}
            <Flex justifyContent="space-between" mb={4} gap={4}>
                <Input
                    placeholder="Buscar por nombre, email, cédula o rol..."
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value)}
                    bg="white"
                    borderColor={Colors.inputBorder}
                    w={{ base: "100%", md: "40%" }}
                    _focus={{ borderColor: Colors.primaryColor, boxShadow: `0 0 0 1px ${Colors.primaryColor}` }}
                />
                <Button
                    bg={Colors.primaryColor}
                    color="white"
                    onClick={() => navigate("/CrearUsuario")}
                    _hover={{ bg: Colors.hoverColor }}
                >
                    Crear Usuario
                </Button>
            </Flex>

            {error && (
                <AlertRoot status="error" mb={4}>
                    {error}
                </AlertRoot>
            )}

            <Box
                borderRadius="xl"
                boxShadow="lg"
                overflow="auto"
                border="1px solid #fbb6ce"
                bg="white"
            >
                <Table.Root size="sm" width="100%">
                    <Table.ColumnGroup>
                        <Table.Column textAlign="center" />
                        <Table.Column textAlign="center" />
                        <Table.Column textAlign="center" />
                        <Table.Column textAlign="center" />
                        <Table.Column textAlign="center" />
                        <Table.Column textAlign="center" />
                    </Table.ColumnGroup>

                    <Table.Header>
                        <Table.Row>
                            {["Nombre", "Email", "Cédula", "Rol", "Estado", "Acciones"].map(
                                (col) => (
                                    <Table.ColumnHeader
                                        key={col}
                                        textAlign="center"
                                        border="1px solid #fbb6ce"
                                        bg="#ffe0ec"
                                        color="black"
                                    >
                                        {col}
                                    </Table.ColumnHeader>
                                )
                            )}
                        </Table.Row>
                    </Table.Header>

                    <Table.Body>
                        {/* --- MODIFICADO: Mapea sobre usuariosFiltrados --- */}
                        {usuariosFiltrados.map((user) => (
                            <Table.Row
                                key={user.id_usuario}
                                bg="white"
                                _hover={{ bg: "pink.50" }}
                            >
                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    {user.nombres} {user.apellidos}
                                </Table.Cell>

                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    {user.email}
                                </Table.Cell>

                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    {user.cedula}
                                </Table.Cell>

                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    {user.rol.nombre_rol}
                                </Table.Cell>

                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    <Tag.Root colorPalette={user.isActive ? "green" : "red"}>
                                        <Tag.Label>
                                            {user.isActive ? "Activo" : "Inactivo"}
                                        </Tag.Label>
                                    </Tag.Root>
                                </Table.Cell>

                                <Table.Cell
                                    textAlign="center"
                                    py={3}
                                    border="1px solid #fbb6ce"
                                >
                                    {/* --- MODIFICADO: Botón por IconButton --- */}
                                    <Flex justifyContent="center" gap={2}>
                                        <Button
                                            size="sm"
                                            bg={Colors.primaryColor}
                                            color="white"
                                            _hover={{ bg: Colors.hoverColor }}
                                            borderRadius="md"
                                            onClick={() => handleToggleActiveState(user)}
                                        >
                                            {user.isActive ? "Desactivar" : "Activar"}
                                        </Button>
                                    </Flex>
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            </Box>
        </Box>
    );
};

export default ListUsuarios;