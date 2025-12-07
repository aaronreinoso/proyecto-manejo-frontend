import { useConfig } from '../context/ConfigContext';

/**
 * Hook personalizado para obtener los colores de tema dinámicos
 * Úsalo en cualquier componente para acceder a los colores configurados
 */
export const useThemeColors = () => {
  const { config } = useConfig();

  return {
    primary: config?.color_primario || '#800000',
    secondary: config?.color_secundario || '#FFFFFF',
    accent: config?.color_acento || '#cc0000',
    background: config?.color_fondo || '#F5F5F5',
    
    // Variantes útiles
    primaryDark: adjustBrightness(config?.color_primario || '#800000', -20),
    primaryLight: adjustBrightness(config?.color_primario || '#800000', 20),
    accentHover: adjustBrightness(config?.color_acento || '#cc0000', 10),
  };
};

/**
 * Función auxiliar para ajustar el brillo de un color hexadecimal
 */
function adjustBrightness(hex: string, percent: number): string {
  // Remover el # si existe
  hex = hex.replace('#', '');
  
  // Convertir a RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  // Ajustar brillo
  const adjustValue = (value: number) => {
    const adjusted = Math.round(value + (value * percent / 100));
    return Math.max(0, Math.min(255, adjusted));
  };
  
  const newR = adjustValue(r);
  const newG = adjustValue(g);
  const newB = adjustValue(b);
  
  // Convertir de vuelta a hex
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}