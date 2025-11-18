import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import { Button, Flex, Text } from "@chakra-ui/react";
import React, { useState } from "react";

// 1. PROP CORREGIDA
interface UploaderProps {
  usuarioId: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ImageUploader = ({ usuarioId }: UploaderProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState({
    isUploading: false,
    success: false,
  });
  const [, setSelectedStatus] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];

    // Validar tipo y tamaño
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const invalidType = selectedFiles.find(
      (file) => !validTypes.includes(file.type)
    );
    if (invalidType) {
      setErrorMsg(
        `El archivo "${invalidType.name}" no es una imagen válida (jpg, png, webp).`
      );
      setFiles([]);
      setSelectedStatus(false);
      return;
    }

    const oversize = selectedFiles.find((file) => file.size > MAX_FILE_SIZE);
    if (oversize) {
      setErrorMsg(
        `El archivo "${oversize.name}" excede el tamaño máximo permitido de 10 MB.`
      );
      setFiles([]);
      setSelectedStatus(false);
      return;
    }
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      setSelectedStatus(true);
    }
  };

  const handleUpload = async () => {
    setErrorMsg(null);
    if (!files.length) return;
    setSelectedStatus(false);
    setUploadStatus({ isUploading: true, success: false });

    const cloudName = "djp1ztdty"; // Tu Cloud Name
    const uploadPreset = "javi_preset"; // Tu Preset
    const uploadedResults: { url: string; original_filename: string }[] = [];

    // 2. VALIDACIÓN CORREGIDA
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const invalidType = files.find(
      (file) => !validTypes.includes(file.type)
    );
    if (invalidType) {
      setErrorMsg(
        `El archivo "${invalidType.name}" no es una imagen válida.`
      );
      setUploadStatus({ isUploading: false, success: false });
      return;
    }
    const oversize = files.find((file) => file.size > MAX_FILE_SIZE);
    if (oversize) {
      setErrorMsg(
        `El archivo "${oversize.name}" excede el tamaño máximo permitido de 10 MB.`
      );
      setUploadStatus({ isUploading: false, success: false });
      return;
    }

    try {
      // Subir cada archivo uno por uno a Cloudinary
      for (const singleFile of files) {
        const formData = new FormData();
        formData.append("file", singleFile);
        formData.append("upload_preset", uploadPreset);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error(`Error al subir "${singleFile.name}"`);
        }

        const result = await response.json();
        uploadedResults.push({
          url: result.url,
          original_filename: result.original_filename,
        });
      }

      // Si todos subieron bien a Cloudinary, los mando a la base de datos
      for (const result of uploadedResults) {
        // 3. PAYLOAD CORREGIDO
        const payloadUsuario = {
          archivo_foto_perfil: result.url // Campo de tu Entidad Usuario
        };
        // Usa la prop 'usuarioId'
        await ClientAxios.patch(`/usuario/${usuarioId}`, payloadUsuario);
      }

      setUploadStatus({ isUploading: false, success: true });
      setFiles([]);
      // Opcional: Forzar recarga de la página para ver la nueva foto
      window.location.reload(); 
    } catch (error: unknown) {
      const errorMsg = error instanceof Error 
        ? error.message 
        : typeof error === "string"
          ? error
          : "Error inesperado al subir archivos";
      setErrorMsg(errorMsg);
      setUploadStatus({ isUploading: false, success: false });
      setFiles([]);
    }
  };

  const handleRemove = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="container">
      {files.length === 0 && (
        <div className="input-wrapper">
          <input
            type="file"
            multiple={false} // Solo 1 foto de perfil
            accept="image/png, image/jpeg, image/webp"
            id="hiddenFileInput"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          {/* 4. TEXTO DE BOTÓN CORREGIDO */}
          <Button
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            onClick={() => document.getElementById("hiddenFileInput")?.click()}
          >
            Seleccionar Imagen
          </Button>
        </div>
      )}

      {files.length > 0 && (
        <div className="upload-wrapper">
          {files.map((file, index) => (
            <Flex
              key={index}
              bg="pink.100"
              p={3}
              borderRadius="lg"
              alignItems="center"
              justifyContent="space-between"
              mb={2}
              maxW="100%"
              wrap="nowrap"
            >
              <Text
                color="black"
                fontSize="sm"
                whiteSpace="nowrap"
                overflow="hidden"
                textOverflow="ellipsis"
                maxW="calc(100% - 40px)"
              >
                {file.name}
              </Text>

              <Button
                bg={Colors.primaryColor}
                color="white"
                _hover={{ bg: Colors.hoverColor }}
                onClick={() => handleRemove(index)}
                size="xs"
                ml={2}
                minW="24px"
                h="24px"
                p={0}
                borderRadius="md"
              >
                ×
              </Button>
            </Flex>
          ))}

          <Button
            bg={Colors.primaryColor}
            color="white"
            _hover={{ bg: Colors.hoverColor }}
            loadingText="Enviando"
            loading={isUploading}
            onClick={async () => {
              setIsUploading(true);
              try {
                await handleUpload();
              } catch {
                // ya manejado en handleUpload
              } finally {
                setIsUploading(false);
              }
            }}
            disabled={isUploading}
          >
            Enviar
          </Button>
        </div>
      )}

      {errorMsg && (
        <Text color="red.500" fontSize="sm" mt={2}>
          {errorMsg}
        </Text>
      )}

      {uploadStatus.success && (
        <div className="success-wrapper">
          <div className="success-checkmark" />
          <p style={{ color: "black" }}>¡Imagen subida!</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;