import ClientAxios from "@/config/axios";
import { useThemeColors } from "../../hooks/useThemeColors";
import { Button, Flex, Text } from "@chakra-ui/react";
import React, { useState } from "react";
import { AxiosError } from "axios";

interface UploaderProps {
  clienteSeguroId: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const PdfUploader = ({ clienteSeguroId }: UploaderProps) => {
  const colors = useThemeColors();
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

    // Validar tipo y tamaño de todos los archivos
    const invalidType = selectedFiles.find(
      (file) => file.type !== "application/pdf"
    );
    if (invalidType) {
      setErrorMsg(
        `El archivo "${invalidType.name}" no es un PDF. Solo se permiten archivos PDF.`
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

    const cloudName = "dx4rbgiiq";
    const uploadPreset = "aaron_preset";
    const uploadedResults: { url: string; original_filename: string }[] = [];

    // Validación adicional por seguridad
    const invalidType = files.find((file) => file.type !== "application/pdf");
    if (invalidType) {
      setErrorMsg(
        `El archivo "${invalidType.name}" no es un PDF. Solo se permiten archivos PDF.`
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
        const payloadArchivo = {
          clienteSeguroId: clienteSeguroId,
          url: result.url,
          nombreArchivo: result.original_filename,
        };
        await ClientAxios.post("/archivos-seguro", payloadArchivo);
      }

      setUploadStatus({ isUploading: false, success: true });
      setFiles([]);
    } catch (error) {
      const errorMessage = error instanceof AxiosError
        ? error.response?.data?.message || "Error inesperado al subir archivos"
        : error instanceof Error
        ? error.message
        : "Error inesperado al subir archivos";
      setErrorMsg(errorMessage);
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
            multiple
            accept="application/pdf"
            id="hiddenFileInput"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />

          <Button
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.primaryDark }}
            onClick={() => document.getElementById("hiddenFileInput")?.click()}
          >
            Seleccionar archivo(s) PDF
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
                bg={colors.primary}
                color="white"
                _hover={{ bg: colors.primaryDark }}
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
            bg={colors.primary}
            color="white"
            _hover={{ bg: colors.primaryDark }}
            loadingText="Enviando"
            loading={isUploading}
            onClick={async () => {
              setIsUploading(true);
              try {
                await handleUpload();
                await new Promise((resolve) => setTimeout(resolve, 1000));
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
          <p style={{ color: "black" }}>Archivo/s subidos correctamente</p>
        </div>
      )}
    </div>
  );
};

export default PdfUploader;