import axios from 'axios';
import {
  RequerimientoInscripcion,
  ValidarRequerimientoInscripcionDto,
} from '../types/documento-usuario.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/requerimiento-inscripcion`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const requerimientoInscripcionService = {
  // Obtener requerimientos de una inscripción específica
  async getByInscripcion(
    inscripcionId: string
  ): Promise<RequerimientoInscripcion[]> {
    const response = await api.get(`/inscripcion/${inscripcionId}`);
    return response.data;
  },

  // Responsable obtiene todos los requerimientos pendientes de un evento
  async getPendientesByEvento(
    eventoId: string
  ): Promise<RequerimientoInscripcion[]> {
    const response = await api.get(`/evento/${eventoId}/pendientes`);
    return response.data;
  },

  // Responsable valida o rechaza un requerimiento específico
  async validarRequerimiento(
    id: string,
    data: ValidarRequerimientoInscripcionDto
  ): Promise<RequerimientoInscripcion> {
    const response = await api.patch(`/${id}/validar`, data);
    return response.data;
  },

  // Verificar si todos los requerimientos de una inscripción están validados
  async todosValidados(
    inscripcionId: string
  ): Promise<{ todos_validados: boolean }> {
    const response = await api.get(`/inscripcion/${inscripcionId}/validados`);
    return response.data;
  },
};

export default requerimientoInscripcionService;