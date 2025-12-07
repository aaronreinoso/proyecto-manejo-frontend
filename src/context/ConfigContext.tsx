import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import configuracionService, {
  type Configuracion,
} from '../utils/configuracionService';

interface ConfigContextType {
  config: Configuracion | null;
  loading: boolean;
  recargarConfig: () => Promise<void>;
  aplicarColores: (config: Configuracion) => void;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<Configuracion | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Aplica los colores personalizados al documento
   */
  const aplicarColores = useCallback((configuracion: Configuracion) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primario', configuracion.color_primario);
    root.style.setProperty(
      '--color-secundario',
      configuracion.color_secundario,
    );
    root.style.setProperty('--color-acento', configuracion.color_acento);
    root.style.setProperty('--color-fondo', configuracion.color_fondo);
  }, []);

  /**
   * Carga la configuración desde la API
   */
  const recargarConfig = useCallback(async () => {
    try {
      setLoading(true);
      const data = await configuracionService.obtenerConfiguracion();
      setConfig(data);
      aplicarColores(data);
    } catch (error) {
      console.error('Error al cargar configuración:', error);
    } finally {
      setLoading(false);
    }
  }, [aplicarColores]);

  // Cargar configuración al montar el componente
  useEffect(() => {
    recargarConfig();
  }, [recargarConfig]);

  return (
    <ConfigContext.Provider
      value={{ config, loading, recargarConfig, aplicarColores }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

/**
 * Hook personalizado para usar la configuración
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig debe usarse dentro de ConfigProvider');
  }
  return context;
};