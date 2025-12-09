import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  Heading,
  Input,
  Textarea,
  VStack,
  HStack,
  Image,
  Text,
  SimpleGrid,
  Separator,
  Stack,
  Badge,
  Flex,
} from '@chakra-ui/react';
import { Field } from '@chakra-ui/react';
import { toaster } from '@/components/ui/toaster';
import { useConfig } from '../context/ConfigContext';
import configuracionService, {
  type UpdateConfiguracionDto,
} from '../utils/configuracionService';
import { FaPalette, FaImage, FaBullseye, FaHeading } from 'react-icons/fa';
import NavBar from '@/components/ui/NavBar';

const PRIMARY_UTA_RED = '#800000';
const ACCENT_UTA_RED = '#cc0000';

export default function ConfiguracionSitio() {
  const { config, recargarConfig, aplicarColores } = useConfig();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<UpdateConfiguracionDto>({
    logo: '',
    color_primario: '#003366',
    color_secundario: '#FFFFFF',
    color_acento: '#0066CC',
    color_fondo: '#F5F5F5',
    mision: '',
    vision: '',
    titulo_principal: '',
    subtitulo: '',
    texto_bienvenida: '',
  });

  useEffect(() => {
    if (config) {
      setFormData({
        logo: config.logo || '',
        color_primario: config.color_primario,
        color_secundario: config.color_secundario,
        color_acento: config.color_acento,
        color_fondo: config.color_fondo,
        mision: config.mision || '',
        vision: config.vision || '',
        titulo_principal: config.titulo_principal || '',
        subtitulo: config.subtitulo || '',
        texto_bienvenida: config.texto_bienvenida || '',
      });
    }
  }, [config]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const logoUrl = await configuracionService.subirLogo(file);
        setFormData((prev) => ({ ...prev, logo: logoUrl }));
        toaster.create({
          title: 'Logo cargado',
          description: 'La imagen se ha cargado correctamente',
          type: 'success',
          duration: 3000,
        });
      } catch {
        toaster.create({
          title: 'Error',
          description: 'No se pudo cargar el logo',
          type: 'error',
          duration: 3000,
        });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updatedConfig =
        await configuracionService.actualizarConfiguracion(formData);
      aplicarColores(updatedConfig);

      toaster.create({
        title: '✓ Configuración actualizada',
        description: 'Los cambios se han guardado correctamente',
        type: 'success',
        duration: 3000,
      });

      await recargarConfig();
    } catch {
      toaster.create({
        title: 'Error',
        description: 'No se pudo actualizar la configuración',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        '¿Está seguro de resetear la configuración a valores por defecto?',
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await configuracionService.resetearConfiguracion();
      await recargarConfig();

      toaster.create({
        title: 'Configuración reseteada',
        description: 'Se han restaurado los valores por defecto',
        type: 'info',
        duration: 3000,
      });
    } catch {
      toaster.create({
        title: 'Error',
        description: 'No se pudo resetear la configuración',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <Box bg="gray.50" minH="100vh" py={8}>
      <Container maxW="1200px">
        <VStack gap={8} align="stretch">
          {/* Header mejorado */}
          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="lg"
            borderTop="4px solid"
            borderColor={PRIMARY_UTA_RED}
          >
            <Flex justify="space-between" align="center" flexWrap="wrap">
              <Box>
                <Heading size="xl" color={PRIMARY_UTA_RED} mb={2}>
                  ⚙️ Configuración del Sitio
                </Heading>
                <Text color="gray.600" fontSize="lg">
                  Personaliza la apariencia y contenido de la landing page
                </Text>
              </Box>
              <Badge
                colorScheme="red"
                fontSize="md"
                px={4}
                py={2}
                borderRadius="full"
              >
                Panel de Administración
              </Badge>
            </Flex>
          </Box>

          <form onSubmit={handleSubmit}>
            <VStack gap={6} align="stretch">
              {/* Logo - Card mejorada */}
              <Box
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="md"
                borderLeft="4px solid"
                borderColor={ACCENT_UTA_RED}
                transition="all 0.2s"
                _hover={{ boxShadow: 'xl' }}
              >
                <HStack mb={6} gap={3}>
                  <Box
                    bg={`${PRIMARY_UTA_RED}15`}
                    p={3}
                    borderRadius="lg"
                    color={PRIMARY_UTA_RED}
                  >
                    <FaImage size={24} />
                  </Box>
                  <Box>
                    <Heading size="lg" color={PRIMARY_UTA_RED}>
                      Logo de la Institución
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      Formato: PNG, JPG, SVG | Tamaño máximo: 2MB
                    </Text>
                  </Box>
                </HStack>

                <Stack gap={4}>
                  <Field.Root>
                    <Field.Label fontWeight="semibold">
                      Subir nueva imagen
                    </Field.Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      pt={1}
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                    />
                  </Field.Root>

                  {formData.logo && (
                    <Box
                      mt={4}
                      p={6}
                      bg="gray.50"
                      borderRadius="lg"
                      border="2px dashed"
                      borderColor="gray.300"
                      textAlign="center"
                    >
                      <Text fontSize="sm" color="gray.600" mb={3}>
                        Vista previa del logo:
                      </Text>
                      <Image
                        src={formData.logo}
                        alt="Logo"
                        maxH="200px"
                        mx="auto"
                        objectFit="contain"
                      />
                    </Box>
                  )}
                </Stack>
              </Box>

              {/* Paleta de Colores - Card mejorada */}
              <Box
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="md"
                borderLeft="4px solid"
                borderColor={ACCENT_UTA_RED}
                transition="all 0.2s"
                _hover={{ boxShadow: 'xl' }}
              >
                <HStack mb={6} gap={3}>
                  <Box
                    bg={`${PRIMARY_UTA_RED}15`}
                    p={3}
                    borderRadius="lg"
                    color={PRIMARY_UTA_RED}
                  >
                    <FaPalette size={24} />
                  </Box>
                  <Box>
                    <Heading size="lg" color={PRIMARY_UTA_RED}>
                      Paleta de Colores
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      Define los colores principales del sitio web
                    </Text>
                  </Box>
                </HStack>

                <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap={6}>
                  {[
                    {
                      name: 'color_primario',
                      label: 'Color Primario',
                      placeholder: '#003366',
                    },
                    {
                      name: 'color_secundario',
                      label: 'Color Secundario',
                      placeholder: '#FFFFFF',
                    },
                    {
                      name: 'color_acento',
                      label: 'Color de Acento',
                      placeholder: '#0066CC',
                    },
                    {
                      name: 'color_fondo',
                      label: 'Color de Fondo',
                      placeholder: '#F5F5F5',
                    },
                  ].map((color) => (
                    <Field.Root key={color.name}>
                      <Field.Label fontWeight="semibold">
                        {color.label}
                      </Field.Label>
                      <VStack gap={2} align="stretch">
                        <Input
                          type="color"
                          name={color.name}
                          value={formData[color.name as keyof typeof formData]}
                          onChange={handleChange}
                          h="50px"
                          cursor="pointer"
                          borderRadius="lg"
                          _hover={{ transform: 'scale(1.02)' }}
                          transition="transform 0.2s"
                        />
                        <Input
                          type="text"
                          name={color.name}
                          value={formData[color.name as keyof typeof formData]}
                          onChange={handleChange}
                          placeholder={color.placeholder}
                          fontFamily="mono"
                          textAlign="center"
                          borderColor="gray.300"
                          _hover={{ borderColor: PRIMARY_UTA_RED }}
                          _focus={{
                            borderColor: PRIMARY_UTA_RED,
                            boxShadow: 'sm',
                          }}
                        />
                      </VStack>
                    </Field.Root>
                  ))}
                </SimpleGrid>
              </Box>

              {/* Misión y Visión - Card mejorada */}
              <Box
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="md"
                borderLeft="4px solid"
                borderColor={ACCENT_UTA_RED}
                transition="all 0.2s"
                _hover={{ boxShadow: 'xl' }}
              >
                <HStack mb={6} gap={3}>
                  <Box
                    bg={`${PRIMARY_UTA_RED}15`}
                    p={3}
                    borderRadius="lg"
                    color={PRIMARY_UTA_RED}
                  >
                    <FaBullseye size={24} />
                  </Box>
                  <Box>
                    <Heading size="lg" color={PRIMARY_UTA_RED}>
                      Misión y Visión
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      Define el propósito y objetivos de la institución
                    </Text>
                  </Box>
                </HStack>

                <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6}>
                  <Field.Root>
                    <Field.Label fontWeight="semibold" fontSize="md">
                      📜 Misión
                    </Field.Label>
                    <Textarea
                      name="mision"
                      value={formData.mision}
                      onChange={handleChange}
                      placeholder="Ingrese la misión de la institución..."
                      rows={6}
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                      resize="vertical"
                    />
                    <Field.HelperText>
                      Máximo 1000 caracteres
                    </Field.HelperText>
                  </Field.Root>

                  <Field.Root>
                    <Field.Label fontWeight="semibold" fontSize="md">
                      🎯 Visión
                    </Field.Label>
                    <Textarea
                      name="vision"
                      value={formData.vision}
                      onChange={handleChange}
                      placeholder="Ingrese la visión de la institución..."
                      rows={6}
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                      resize="vertical"
                    />
                    <Field.HelperText>
                      Máximo 1000 caracteres
                    </Field.HelperText>
                  </Field.Root>
                </SimpleGrid>
              </Box>

              {/* Títulos de Landing Page - Card mejorada */}
              <Box
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="md"
                borderLeft="4px solid"
                borderColor={ACCENT_UTA_RED}
                transition="all 0.2s"
                _hover={{ boxShadow: 'xl' }}
              >
                <HStack mb={6} gap={3}>
                  <Box
                    bg={`${PRIMARY_UTA_RED}15`}
                    p={3}
                    borderRadius="lg"
                    color={PRIMARY_UTA_RED}
                  >
                    <FaHeading size={24} />
                  </Box>
                  <Box>
                    <Heading size="lg" color={PRIMARY_UTA_RED}>
                      Títulos de la Landing Page
                    </Heading>
                    <Text fontSize="sm" color="gray.600">
                      Personaliza los textos principales de la página de inicio
                    </Text>
                  </Box>
                </HStack>

                <VStack gap={6}>
                  <Field.Root>
                    <Field.Label fontWeight="semibold" fontSize="md">
                      Título Principal
                    </Field.Label>
                    <Input
                      name="titulo_principal"
                      value={formData.titulo_principal}
                      onChange={handleChange}
                      placeholder="Sistema de Gestión de Eventos"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                    />
                    <Field.HelperText>
                      El título principal que aparece en la cabecera
                    </Field.HelperText>
                  </Field.Root>

                  <Field.Root>
                    <Field.Label fontWeight="semibold" fontSize="md">
                      Subtítulo
                    </Field.Label>
                    <Input
                      name="subtitulo"
                      value={formData.subtitulo}
                      onChange={handleChange}
                      placeholder="Universidad Técnica de Ambato"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                    />
                    <Field.HelperText>
                      El subtítulo complementario
                    </Field.HelperText>
                  </Field.Root>

                  <Field.Root>
                    <Field.Label fontWeight="semibold" fontSize="md">
                      Texto de Bienvenida
                    </Field.Label>
                    <Input
                      name="texto_bienvenida"
                      value={formData.texto_bienvenida}
                      onChange={handleChange}
                      placeholder="Bienvenido a nuestro sistema"
                      size="lg"
                      borderColor="gray.300"
                      _hover={{ borderColor: PRIMARY_UTA_RED }}
                      _focus={{ borderColor: PRIMARY_UTA_RED, boxShadow: 'sm' }}
                    />
                    <Field.HelperText>
                      Mensaje de bienvenida para los visitantes
                    </Field.HelperText>
                  </Field.Root>
                </VStack>
              </Box>

              <Separator my={4} />

              {/* Botones de acción mejorados */}
              <Flex
                justify="space-between"
                align="center"
                bg="white"
                p={6}
                borderRadius="xl"
                boxShadow="md"
                flexWrap="wrap"
                gap={4}
              >
                <Button
                  colorScheme="red"
                  variant="outline"
                  onClick={handleReset}
                  disabled={loading}
                  size="lg"
                  _hover={{ bg: 'red.50' }}
                >
                  🔄 Resetear a Valores por Defecto
                </Button>

                <HStack gap={3}>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => window.location.reload()}
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    bg={PRIMARY_UTA_RED}
                    color="white"
                    size="lg"
                    loading={loading}
                    loadingText="Guardando..."
                    _hover={{ bg: ACCENT_UTA_RED }}
                    boxShadow="lg"
                    px={8}
                  >
                    💾 Guardar Configuración
                  </Button>
                </HStack>
              </Flex>
            </VStack>
          </form>
        </VStack>
      </Container>
    </Box>
    </>
  );
}