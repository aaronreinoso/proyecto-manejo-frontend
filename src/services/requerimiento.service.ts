requerimientoservice?
import axios from 'axios';
import { Requerimiento } from '../types/documento-usuario.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/requerimiento`,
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

export const requerimientoService = {
  // Obtener todos los requerimientos
  async getAll(): Promise<Requerimiento[]> {
    const response = await api.get('/');
    return response.data;
  },

  // Obtener un requerimiento por ID
  async getById(id: string): Promise<Requerimiento> {
    const response = await api.get(`/${id}`);
    return response.data;
  },

  // Crear nuevo requerimiento (solo admin/responsable)
  async create(data: Partial<Requerimiento>): Promise<Requerimiento> {
    const response = await api.post('/', data);
    return response.data;
  },

  // Actualizar requerimiento (solo admin/responsable)
  async update(id: string, data: Partial<Requerimiento>): Promise<Requerimiento> {
    const response = await api.patch(`/${id}`, data);
    return response.data;
  },

  // Eliminar requerimiento (solo admin/responsable)
  async remove(id: string): Promise<void> {
    await api.delete(`/${id}`);
  },
};

export default requerimientoService;