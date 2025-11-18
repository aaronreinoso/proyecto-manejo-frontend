// File: src/components/ui/imageUploaderEvento.tsx

import ClientAxios from "@/config/axios";
import { Colors } from "@/theme/Colors";
import { Button, Flex, Text } from "@chakra-ui/react";
import React, { useState } from "react";

interface Props {
  eventoId: string;
  onUpload: (url: string) => void; // para actualizar la imagen en la pantalla
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export default function ImageUploaderEvento({ eventoId, onUpload }: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const invalid = selectedFiles.find(f => !validTypes.includes(f.type));
    if (invalid) {
      setErrorMsg(`El archivo "${invalid.name}" no es válido.`);
      return;
    }

    const oversize = selectedFiles.find(f => f.size > MAX_FILE_SIZE);
    if (oversize) {
      setErrorMsg(`"${oversize.name}" supera los 10MB.`);
      return;
    }

    setFiles(selectedFiles);
  };

  const handleUpload = async () => {
    if (!files.length) return;

    setIsUploading(true);
    setErrorMsg(null);

    const cloudName = "djp1ztdty";
    const uploadPreset = "javi_preset";

    try {
      const file = files[0];
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!uploadRes.ok) throw new Error("Error subiendo imagen.");

      const data = await uploadRes.json();
      const url = data.secure_url;

      // PATCH SOLO DE IMAGEN
      await ClientAxios.patch(`/eventos/${eventoId}/imagen`, {
        imagen_url: url,
      });


      onUpload(url);
      setFiles([]);

    } catch (error: any) {
      setErrorMsg(error.message || "Error inesperado.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/png, image/jpeg, image/webp"
        id="eventoImageInput"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {files.length === 0 && (
        <Button
          bg={Colors.primaryColor}
          color="white"
          onClick={() => document.getElementById("eventoImageInput")?.click()}
        >
          Seleccionar imagen
        </Button>
      )}

      {files.length > 0 && (
        <Flex direction="column" gap={2}>
          <Text color="black">{files[0].name}</Text>

          <Button
            bg={Colors.primaryColor}
            color="white"
            loading={isUploading}
            onClick={handleUpload}
          >
            Subir
          </Button>

          <Button
            size="xs"
            variant="ghost"
            color="red"
            onClick={() => setFiles([])}
          >
            Cancelar
          </Button>
        </Flex>
      )}

      {errorMsg && (
        <Text color="red.500" mt={2} fontSize="sm">
          {errorMsg}
        </Text>
      )}
    </div>
  );
}
