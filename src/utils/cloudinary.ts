const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'your_preset';
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your_cloud_name';

/**
 * Sube un archivo a Cloudinary y retorna la URL
 * @param file Archivo a subir
 * @returns Promise con la URL del archivo subido
 */
export const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error('Error al subir el archivo a Cloudinary');
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Error al subir archivo:', error);
    throw new Error('No se pudo subir el archivo. Intenta nuevamente.');
  }
};

/**
 * Valida el tipo y tamaño del archivo antes de subirlo
 * @param file Archivo a validar
 * @param maxSizeMB Tamaño máximo en MB (por defecto 5MB)
 * @returns true si es válido, lanza error si no lo es
 */
export const validarArchivo = (file: File, maxSizeMB: number = 5): boolean => {
  // Validar tipos de archivo permitidos
  const tiposPermitidos = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ];

  if (!tiposPermitidos.includes(file.type)) {
    throw new Error(
      'Tipo de archivo no permitido. Solo se permiten PDF, JPG, JPEG y PNG.'
    );
  }

  // Validar tamaño (en bytes)
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error(
      `El archivo es demasiado grande. Tamaño máximo: ${maxSizeMB}MB`
    );
  }

  return true;
};

/**
 * Wrapper que valida y sube el archivo
 * @param file Archivo a subir
 * @param maxSizeMB Tamaño máximo en MB
 * @returns Promise con la URL del archivo subido
 */
export const uploadArchivoValidado = async (
  file: File,
  maxSizeMB: number = 5
): Promise<string> => {
  validarArchivo(file, maxSizeMB);
  return uploadToCloudinary(file);
};