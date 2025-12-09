import {
  Box,
  Button,
  Heading,
  Text,
  VStack,
  Center,
  Input,
  Icon,
  Spinner,
  Flex,
  Card
} from '@chakra-ui/react';
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaCloudUploadAlt, FaFileAlt, FaCheckCircle } from 'react-icons/fa';
import ClientAxios from '@/config/axios';
import { useThemeColors } from '@/hooks/useThemeColors';
import NavBar from '@/components/ui/NavBar';
import { toaster } from '@/components/ui/toaster';
import { AxiosError } from 'axios';

export default function SubirComprobante() {
  const { idInscripcion } = useParams();
  const navigate = useNavigate();
  const colors = useThemeColors();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Manejar selección de archivo
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  // Subir a Cloudinary y luego al Backend
  const handleUpload = async () => {
    if (!file || !idInscripcion) return;

    setUploading(true);
    const cloudName = "djp1ztdty"; // Tu cloud name
    const uploadPreset = "javi_preset"; // Tu preset

    try {
      // 1. Subir a Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) throw new Error("Error al subir la imagen a la nube.");
      
      const cloudData = await uploadRes.json();
      const fileUrl = cloudData.secure_url;

      // 2. Notificar al Backend (Guardar URL y cambiar estado)
      await ClientAxios.post('/pago/cargar-comprobante', {
        id_inscripcion: idInscripcion,
        archivo_comprobante: fileUrl,
        numero_comprobante: `COMP-${Date.now()}` // Generamos uno temporal o pides un Input extra
      });

      toaster.create({ 
        title: "Comprobante enviado", 
        description: "El responsable validará tu pago pronto.", 
        type: "success" 
      });

      navigate('/EventosUsuario');

    } catch (error) {
      console.error(error);
      const msg = error instanceof AxiosError 
        ? error.response?.data?.message 
        : "Error al subir el comprobante";
      toaster.create({ title: "Error", description: msg, type: "error" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box bg={colors.background} minH="100vh">
      <NavBar />
      <Center py={10} px={4}>
        <Card.Root maxW="500px" w="100%" bg="white" boxShadow="xl" borderRadius="xl">
          <Card.Header textAlign="center" pb={0}>
            <Icon as={FaCloudUploadAlt} boxSize="3rem" color={colors.primary} mb={2} />
            <Heading size="lg" color={colors.primary}>Subir Comprobante</Heading>
            <Text color="gray.500" fontSize="sm">
              Sube una foto o PDF de tu transferencia/depósito para validar tu inscripción.
            </Text>
          </Card.Header>

          <Card.Body gap={6} display="flex" flexDirection="column" alignItems="center">
            
            {/* Zona de Carga */}
            <Box
              w="full"
              h="200px"
              border="2px dashed"
              borderColor={file ? "green.400" : "gray.300"}
              borderRadius="lg"
              bg={file ? "green.50" : "gray.50"}
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexDirection="column"
              cursor="pointer"
              onClick={() => document.getElementById('fileInput')?.click()}
              transition="all 0.2s"
              _hover={{ borderColor: colors.primary, bg: "blue.50" }}
            >
              <input
                id="fileInput"
                type="file"
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              
              {file ? (
                <VStack>
                  {file.type.startsWith('image/') ? (
                    <Box boxSize="100px" overflow="hidden" borderRadius="md" mb={2}>
                        <img src={preview!} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Box>
                  ) : (
                    <Icon as={FaFileAlt} boxSize="3rem" color="gray.500" mb={2} />
                  )}
                  <Text fontWeight="bold" color="green.600" display="flex" alignItems="center" gap={2}>
                    <Icon as={FaCheckCircle} /> {file.name}
                  </Text>
                  <Text fontSize="xs" color="gray.500">Click para cambiar</Text>
                </VStack>
              ) : (
                <VStack color="gray.400">
                  <Icon as={FaCloudUploadAlt} boxSize="2rem" />
                  <Text fontWeight="medium">Haz click para seleccionar archivo</Text>
                  <Text fontSize="xs">(JPG, PNG, PDF - Máx 10MB)</Text>
                </VStack>
              )}
            </Box>

            <Button
              w="full"
              size="lg"
              bg={colors.primary}
              color="white"
              _hover={{ bg: colors.primaryDark }}
              disabled={!file || uploading}
              loading={uploading}
              onClick={handleUpload}
            >
              {uploading ? "Subiendo..." : "Enviar Comprobante"}
            </Button>
            
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              Cancelar
            </Button>

          </Card.Body>
        </Card.Root>
      </Center>
    </Box>
  );
}