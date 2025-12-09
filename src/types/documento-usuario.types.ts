export enum EstadoValidacion {
  PENDIENTE = 'PENDIENTE',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
}

export enum TipoRequerimiento {
  GENERAL = 'GENERAL',
  ESPECIFICO = 'ESPECIFICO',
}

export interface Requerimiento {
  id_requerimiento: string;
  nombre_requerimiento: string;
  descripcion?: string;
  tipo_dato: string;
  tipo_requerimiento: TipoRequerimiento;
}

export interface DocumentoUsuario {
  id_documento_usuario: string;
  usuario: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
    email: string;
  };
  requerimiento: Requerimiento;
  archivo_adjunto: string;
  estado_validacion: EstadoValidacion;
  validado_por?: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
  };
  fecha_validacion?: string;
  motivo_rechazo?: string;
  fecha_subida: string;
  fecha_actualizacion: string;
}

export interface RequerimientoInscripcion {
  id_requerimiento_inscripcion: string;
  inscripcion: {
    id_inscripcion: string;
    usuario: {
      id_usuario: string;
      nombres: string;
      apellidos: string;
      email: string;
    };
  };
  requerimiento: Requerimiento;
  archivo_adjunto?: string;
  estado_validacion: EstadoValidacion;
  validado_por?: {
    id_usuario: string;
    nombres: string;
    apellidos: string;
  };
  fecha_validacion?: string;
  motivo_rechazo?: string;
  fecha_subida: string;
}

export interface CreateDocumentoUsuarioDto {
  requerimiento_id: string;
  archivo_adjunto: string;
}

export interface ValidarDocumentoDto {
  estado_validacion: EstadoValidacion;
  motivo_rechazo?: string;
}

export interface ValidarRequerimientoInscripcionDto {
  estado_validacion: EstadoValidacion;
  motivo_rechazo?: string;
}