import ClientAxios from '../config/axios';

export interface Configuracion {
  id_configuracion: string;
  logo: string | null;
  color_primario: string;
  color_secundario: string;
  color_acento: string;
  color_fondo: string;
  mision: string | null;
  vision: string | null;
  titulo_principal: string | null;
  subtitulo: string | null;
  texto_bienvenida: string | null;
  fecha_actualizacion: string;
}

export interface UpdateConfiguracionDto {
  logo?: string;
  color_primario?: string;
  color_secundario?: string;
  color_acento?: string;
  color_fondo?: string;
  mision?: string;
  vision?: string;
  titulo_principal?: string;
  subtitulo?: string;
  texto_bienvenida?: string;
}

/**
 * Servicio para gestionar la configuración del sitio
 */
class ConfiguracionService {
  /**
   * Obtiene la configuración actual del sitio
   */
  async obtenerConfiguracion(): Promise<Configuracion> {
    const response = await ClientAxios.get<Configuracion>('/configuracion');
    return response.data;
  }

  /**
   * Actualiza la configuración del sitio
   */
  async actualizarConfiguracion(
    data: UpdateConfiguracionDto,
  ): Promise<Configuracion> {
    const response = await ClientAxios.patch<Configuracion>(
      '/configuracion',
      data,
    );
    return response.data;
  }

  /**
   * Resetea la configuración a valores por defecto
   */
  async resetearConfiguracion(): Promise<Configuracion> {
    const response = await ClientAxios.post<Configuracion>(
      '/configuracion/reset',
    );
    return response.data;
  }

  /**
   * Sube una imagen para el logo
   * (Nota: Este método necesitará implementar la subida de archivos cuando esté listo)
   */
  async subirLogo(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('logo', file);

    // Por ahora retornamos una URL temporal
    // TODO: Implementar endpoint de subida de archivos en el backend
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

export default new ConfiguracionService();