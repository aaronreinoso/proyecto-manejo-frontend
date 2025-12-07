import ClientAxios from "@/config/axios";
import { Button, Flex, Text, Icon, VStack } from "@chakra-ui/react";
import React, { useState } from "react";
import { FaCloudUploadAlt, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useThemeColors } from "../../hooks/useThemeColors";
import { AxiosError } from "axios";

interface MaterialUploaderProps {
  idEvento: string;
  onUploadSuccess: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const MaterialUploader = ({ idEvento, onUploadSuccess }: MaterialUploaderProps) => {
  const colors = useThemeColors();
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];

    // Validar tipo (Permitimos PDF, Imágenes, Word, Excel)
    const validTypes = [
      "image/jpeg", "image/png", "image/webp", 
      "application/pdf", 
      "application/msword", 
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ];
    
    const invalidType = selectedFiles.find((file) => !validTypes.includes(file.type));
    if (invalidType) {
      setErrorMsg(`El archivo "${invalidType.name}" no es válido. Solo imágenes, PDF, Word o Excel.`);
      setFiles([]);
      return;
    }

    const oversize = selectedFiles.find((file) => file.size > MAX_FILE_SIZE);
    if (oversize) {
      setErrorMsg(`"${oversize.name}" excede 10 MB.`);
      setFiles([]);
      return;
    }

    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
    }
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setIsUploading(true);
    setErrorMsg(null);

    const cloudName = "djp1ztdty";
    const uploadPreset = "javi_preset";

    try {
      for (const singleFile of files) {
        const formData = new FormData();
        formData.append("file", singleFile);
        formData.append("upload_preset", uploadPreset);
        formData.append("resource_type", "auto");

        // 1. Subir a Cloudinary
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
          { method: "POST", body: formData }
        );

        if (!response.ok) throw new Error(`Error Cloudinary: ${singleFile.name}`);
        const result = await response.json();

        // 2. Guardar URL en tu Backend
        await ClientAxios.post('/material-evento', {
          titulo: singleFile.name,
          id_evento: idEvento,
          archivo_url: result.secure_url
        });
      }

      setSuccessMsg("¡Material subido correctamente!");
      setFiles([]);
      onUploadSuccess();
      
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof AxiosError
        ? error.response?.data?.message || "Error al subir material. Intenta de nuevo."
        : error instanceof Error
        ? error.message
        : "Error al subir material. Intenta de nuevo.";
      setErrorMsg(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setFiles([]);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  return (
    <VStack align="stretch" gap={3} p={4} border="1px dashed" borderColor="gray.300" borderRadius="md" bg="gray.50">
      
      {!files.length ? (
        <Flex justify="center" align="center" direction="column">
             <input
                type="file"
                id="materialInput"
                style={{ display: "none" }}
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
             />
             <Button 
                size="sm" 
                onClick={() => document.getElementById("materialInput")?.click()}
                bg={colors.primary}
                color="white"
                variant="outline"
                borderColor={colors.primary}
                _hover={{ bg: colors.primary, color: "white" }}
             >
                <Icon as={FaCloudUploadAlt} mr={2} />
                Seleccionar Archivo
             </Button>
             <Text fontSize="xs" color="gray.500" mt={2}>Máx 10MB (PDF, Word, Imagen)</Text>
        </Flex>
      ) : (
        <Flex align="center" justify="space-between" bg="white" p={2} borderRadius="md" shadow="sm">
            <Text fontSize="sm" maxW="70%">{files[0].name}</Text>
            <Button size="xs" colorScheme="red" variant="ghost" onClick={handleRemove} disabled={isUploading}>
                X
            </Button>
        </Flex>
      )}

      {files.length > 0 && (
        <Button 
            size="sm" 
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.primaryDark }}
            loading={isUploading} 
            loadingText="Subiendo..." 
            onClick={handleUpload}
            width="full"
        >
            Subir Material
        </Button>
      )}

      {errorMsg && <Flex align="center" color="red.500" fontSize="xs"><Icon as={FaTimesCircle} mr={1}/> {errorMsg}</Flex>}
      {successMsg && <Flex align="center" color="green.500" fontSize="xs"><Icon as={FaCheckCircle} mr={1}/> {successMsg}</Flex>}

    </VStack>
  );
};

export default MaterialUploader;