import {
    Box, Button, Field, Input, Heading, Flex, Spinner, Center,
    VStack, HStack, Image, Alert
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import NavBar from "@/components/ui/NavBar";
import GenericSelect from "@/components/ui/select";
import ImageUploader from "@/components/ui/imageUploader";
import { AxiosError } from "axios";
//import { GiWhiteBook } from "react-icons/gi";

interface Facultad {
    id_facultad: string;
    nombre_facultad: string;
}
interface Carrera {
    id_carrera: string;
    nombre_carrera: string;
    facultad: Facultad;
}
interface Usuario {
    id_usuario: string;
    nombres: string;
    apellidos: string;
    email: string;
    cedula: string;
    telefono?: string;
    direccion?: string;
    carrera?: Carrera | { id_carrera: string } | null;
    archivo_foto_perfil?: string;
    rol: { id_rol: string; nombre_rol: string };
}
const NO_PERTENECE_VALUE = "NONE";
const opcionNoPertenece = { label: "No pertenece", value: NO_PERTENECE_VALUE };

export default function Perfil() {
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    // --- NUEVOS ESTADOS PARA COMBOBOX DEPENDIENTES ---
    const [roleName, setRoleName] = useState<string | null>(null); // <-- NUEVO
    const [facultades, setFacultades] = useState<Facultad[]>([]); // <-- NUEVO
    const [allCarreras, setAllCarreras] = useState<Carrera[]>([]); // <-- NUEVO
    const [filteredCarreras, setFilteredCarreras] = useState<Carrera[]>([]); // <-- NUEVO
    const [selectedFacultadId, setSelectedFacultadId] = useState<string>(""); // <-- NUEVO

    // --- LÓGICA DE CARGA DE DATOS (ACTUALIZADA) ---
    useEffect(() => {
        const loadData = async () => {
            const usuarioId = localStorage.getItem("userId");
            const storedRoleName = localStorage.getItem("roleName"); // <-- NUEVO
            setRoleName(storedRoleName); // <-- NUEVO

            if (!usuarioId) {
                setLoading(false);
                setError("No se pudo encontrar el ID del usuario.");
                return;
            }

            try {
                setLoading(true);
                setError(null);

                // Cargar todos los datos en paralelo
                const [resUsuario, resFacultades, resCarreras] = await Promise.all([
                    ClientAxios.get(`/usuario/${usuarioId}`),
                    ClientAxios.get(`/facultades`), // <-- NUEVO: Asume este endpoint
                    ClientAxios.get(`/carrera`)   // Asume que trae todas las carreras
                ]);

                const usuarioData: Usuario = resUsuario.data;
                setUsuario(usuarioData);
                setFacultades(resFacultades.data);
                setAllCarreras(resCarreras.data);
                if (usuarioData.carrera && "facultad" in usuarioData.carrera) {
                    const userFacultadId = usuarioData.carrera.facultad.id_facultad;
                    setSelectedFacultadId(userFacultadId);

                    const carrerasDeSuFacultad = resCarreras.data.filter(
                        (c: Carrera) => c.facultad.id_facultad === userFacultadId
                    );

                    setFilteredCarreras(carrerasDeSuFacultad);
                }

            } catch (err) {
                setError("Error al cargar los datos del perfil.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // --- NUEVOS MANEJADORES PARA COMBOBOX DEPENDIENTES ---
    const handleFacultadChange = (facultadId: string) => {
        setSelectedFacultadId(facultadId);

        // Limpia la carrera seleccionada
        setUsuario(prev => (prev ? { ...prev, carrera: undefined } : null));

        if (facultadId === NO_PERTENECE_VALUE || !facultadId) {
            setFilteredCarreras([]);
        } else {
            // Filtra las carreras que pertenecen a la facultad seleccionada
            const carrerasFiltradas = allCarreras.filter(
                (c) => c.facultad.id_facultad === facultadId
            );
            setFilteredCarreras(carrerasFiltradas);
        }
    };

    const handleCarreraChange = (carreraId: string) => {
        if (carreraId === NO_PERTENECE_VALUE || !carreraId) {
            setUsuario(prev => (prev ? { ...prev, carrera: undefined } : null));
        } else {
            const carreraSeleccionada = allCarreras.find(c => c.id_carrera === carreraId);
            setUsuario(prev => (prev ? { ...prev, carrera: carreraSeleccionada } : null));
        }
    };

    // --- MANEJADOR DE GUARDAR (ACTUALIZADO) ---
    const handleSave = async () => {
        if (!usuario) return;

        const payload = {
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            direccion: usuario.direccion,
            telefono: usuario.telefono,
            id_carrera: usuario.carrera ? usuario.carrera.id_carrera : null
        };

        try {
            setError(null);
            const { data } = await ClientAxios.patch(`/usuario/${usuario.id_usuario}`, payload);
            if (data) {
                setUsuario(data);
            } else {
                const { data: fresh } = await ClientAxios.get(`/usuario/${usuario.id_usuario}`);
                setUsuario(fresh);
            }
            setIsEditing(false);
        } catch (err: unknown) {
        // Aquí manejamos el error sin usar "any"
        if (err instanceof AxiosError) {
            setError(err.response?.data?.message || "Error al guardar.");
        } else if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("Error desconocido al guardar.");
        }
    }
};

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUsuario(prev => (prev ? { ...prev, [name]: value } : null));
    };

    const canEditCareer = isEditing && !usuario?.carrera?.id_carrera; // <-- NUEVO

    if (loading) {
        return (
            <Box bg={Colors.pageBgColor} minH="100vh">
                <NavBar />
                <Center h="50vh"><Spinner size="xl" color={Colors.primaryColor} /></Center>
            </Box>
        );
    }

    if (error || !usuario) {
        return (
            <Box bg={Colors.pageBgColor} minH="100vh" p={8}>
                <NavBar />
                <Alert.Root status="error">{error || "No se encontró el usuario."}</Alert.Root>
                <Button mt={4} onClick={() => navigate("/Home")}>Volver a Inicio</Button>
            </Box>
        );
    }

    return (
        <Box bg={Colors.pageBgColor} minH="100vh">
            <NavBar />
            <Flex justify="center" px={4} pb={10}>
                <Box
                    w="100%"
                    maxW="900px"
                    bg={Colors.cardBgColor || "white"}
                    p={{ base: 6, md: 8 }}
                    borderRadius="2xl"
                    boxShadow="xl"
                >
                    <Heading size="xl" mb={8} color={Colors.labelColor} textAlign="center" _dark={{ color: Colors.labelColor }}>
                        Mi Perfil
                    </Heading>

                    {error && <Alert.Root status="error" mb={4}>{error}</Alert.Root>}

                    <Flex direction={{ base: "column", md: "row" }} gap={8}>
                        <VStack flex={1} padding={4}>
                            <Image
                                borderRadius="full"
                                boxSize="150px"
                                objectFit="cover"
                                src={usuario.archivo_foto_perfil || "https://static.vecteezy.com/system/resources/thumbnails/009/292/244/small/default-avatar-icon-of-social-media-user-vector.jpg"}
                                alt="Foto Perfil"
                                textAlign=""
                                border="2px solid"
                                borderColor={Colors.primaryColor}
                                mb={4}
                            />
                            <ImageUploader usuarioId={usuario.id_usuario} />
                        </VStack>

                        {/* Columna Derecha: Formulario */}
                        <VStack flex={2} padding={4} align="stretch">
                            <HStack padding={4}>
                                <Field.Root flex={1}>
                                    <Field.Label _dark={{ color: Colors.labelColor }}>Cédula</Field.Label>
                                    <Input value={usuario.cedula} disabled bg="gray.100" color="black" _dark={{ bg: "gray.100", color: "black" }} />
                                </Field.Root>
                                <Field.Root flex={1}>
                                    <Field.Label _dark={{ color: Colors.labelColor }}>Correo</Field.Label>
                                    <Input
                                        name="email"
                                        value={usuario.email}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        color="black"
                                        _dark={{ color: "black", bg: "white" }}
                                    />
                                </Field.Root>
                            </HStack>

                            <HStack padding={4}>
                                <Field.Root flex={1}>
                                    <Field.Label _dark={{ color: Colors.labelColor }}>Nombre</Field.Label>
                                    <Input name="nombres" value={usuario.nombres} onChange={handleChange} disabled={!isEditing} color="black" _dark={{ color: "black", bg: "white" }} />
                                </Field.Root>
                                <Field.Root flex={1}>
                                    <Field.Label _dark={{ color: Colors.labelColor }}>Apellido</Field.Label>
                                    <Input name="apellidos" value={usuario.apellidos} onChange={handleChange} disabled={!isEditing} color="black" _dark={{ color: "black", bg: "white" }} />
                                </Field.Root>
                            </HStack>

                            <Field.Root>
                                <Field.Label _dark={{ color: Colors.labelColor }}>Dirección</Field.Label>
                                <Input name="direccion" value={usuario.direccion || ""} onChange={handleChange} disabled={!isEditing} color="black" _dark={{ color: "black", bg: "white" }} />
                            </Field.Root>

                            <Field.Root>
                                <Field.Label _dark={{ color: Colors.labelColor }}>Teléfono</Field.Label>
                                <Input name="telefono" value={usuario.telefono || ""} onChange={handleChange} disabled={!isEditing} color="black" _dark={{ color: "black", bg: "white" }} />
                            </Field.Root>

                            {/* --- RENDERIZADO CONDICIONAL (REQ 1) --- */}
                            {roleName !== "Administrador" && (
                                <>
                                    <Field.Root>
                                        <Field.Label _dark={{ color: Colors.labelColor }}>Facultad</Field.Label>
                                        <Box w="100%" _dark={{ bg: "white", borderRadius: "md", padding: 0 }}>
                                          <GenericSelect
                                            items={[
                                                opcionNoPertenece,
                                                ...facultades.map(f => ({ label: f.nombre_facultad, value: f.id_facultad }))
                                            ]}
                                            value={selectedFacultadId}
                                            onChange={handleFacultadChange}
                                            placeholder="Selecciona una facultad"
                                            disabled={!canEditCareer}
                                          />
                                        </Box>
                                    </Field.Root>

                                    <Field.Root>
                                        <Field.Label _dark={{ color: Colors.labelColor }}>Carrera</Field.Label>
                                        <Box w="100%" _dark={{ bg: "white", borderRadius: "md", padding: 0 }}>
                                          <GenericSelect
                                            items={[
                                                ...filteredCarreras.map(c => ({ label: c.nombre_carrera, value: c.id_carrera }))
                                            ]}
                                            value={usuario.carrera?.id_carrera || ""}
                                            onChange={handleCarreraChange}
                                            placeholder="Selecciona una carrera"
                                            // Deshabilitado si no puede editar O si no hay facultad seleccionada
                                            disabled={!canEditCareer || !selectedFacultadId || selectedFacultadId === NO_PERTENECE_VALUE} // <-- NUEVO (REQ 3)
                                          />
                                        </Box>
                                    </Field.Root>
                                </>
                            )}

                            {/* Botones */}
                            <HStack justify="flex-end" padding={4} mt={6}>
                                <Button variant="ghost" onClick={() => navigate(-1)} color="black" _dark={{ color: "black" }} _hover={{ bg: "colorPalette.600" }} >
                                    Atrás
                                </Button>
                                {!isEditing ? (
                                    <Button
                                        bg={Colors.primaryColor}
                                        color="white"
                                        _hover={{ bg: Colors.hoverColor }}
                                        onClick={() => setIsEditing(true)}
                                    >
                                        Editar
                                    </Button>
                                ) : (
                                    <Button
                                        bg={Colors.primaryColor}
                                        color="white"
                                        _hover={{ bg: Colors.hoverColor }}
                                        onClick={handleSave}
                                    >
                                        Guardar
                                    </Button>
                                )}
                            </HStack>
                        </VStack>
                    </Flex>
                </Box>
            </Flex>
        </Box>
    );
}