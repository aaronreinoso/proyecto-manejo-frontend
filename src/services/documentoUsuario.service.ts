import axios from 'axios';
import {
  DocumentoUsuario,
  CreateDocumentoUsuarioDto,
  ValidarDocumentoDto,
} from '../types/documento-usuario.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/documento-usuario`,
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

export const documentoUsuarioService = {
  // Usuario sube su documento general
  async create(data: CreateDocumentoUsuarioDto): Promise<DocumentoUsuario> {
    const response = await api.post('/', data);
    return response.data;
  },

  // Usuario obtiene sus documentos
  async getMisDocumentos(): Promise<DocumentoUsuario[]> {
    const response = await api.get('/mis-documentos');
    return response.data;
  },

  // Responsable obtiene documentos pendientes de validación
  async getPendientes(): Promise<DocumentoUsuario[]> {
    const response = await api.get('/pendientes');
    return response.data;
  },

  // Responsable valida o rechaza documento
  async validarDocumento(
    id: string,
    data: ValidarDocumentoDto
  ): Promise<DocumentoUsuario> {
    const response = await api.patch(`/${id}/validar`, data);
    return response.data;
  },

  // Usuario actualiza su documento (resubir)
  async update(
    id: string,
    archivo_adjunto: string
  ): Promise<DocumentoUsuario> {
    const response = await api.patch(`/${id}`, { archivo_adjunto });
    return response.data;
  },

  // Usuario elimina su documento
  async remove(id: string): Promise<void> {
    await api.delete(`/${id}`);
  },

  // Verificar si tiene un requerimiento validado
  async verificarRequerimiento(
    requerimientoId: string
  ): Promise<{ tieneValidado: boolean }> {
    const response = await api.get(`/verificar/${requerimientoId}`);
    return response.data;
  },
};

export default documentoUsuarioService;