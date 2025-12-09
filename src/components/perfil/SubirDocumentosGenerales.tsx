import React, { useState, useEffect } from 'react';
import { documentoUsuarioService } from '../../services/documentoUsuario.service';
import { requerimientoService } from '../../services/requerimiento.service';
import {
  DocumentoUsuario,
  Requerimiento,
  TipoRequerimiento,
  EstadoValidacion,
} from '../../types/documento-usuario.types';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { useThemeColors } from '../../hooks/useThemeColors';

const SubirDocumentosGenerales: React.FC = () => {
  const colors = useThemeColors();
  const [requerimientosGenerales, setRequerimientosGenerales] = useState<
    Requerimiento[]
  >([]);
  const [misDocumentos, setMisDocumentos] = useState<DocumentoUsuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      // Cargar requerimientos generales
      const reqs = await requerimientoService.getAll();
      const generales = reqs.filter(
        (r) => r.tipo_requerimiento === TipoRequerimiento.GENERAL
      );
      setRequerimientosGenerales(generales);

      // Cargar documentos del usuario
      const docs = await documentoUsuarioService.getMisDocumentos();
      setMisDocumentos(docs);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los documentos');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (
    requerimiento: Requerimiento,
    file: File
  ) => {
    try {
      setUploadingId(requerimiento.id_requerimiento);

      // Subir archivo a Cloudinary
      const cloudinaryUrl = await uploadToCloudinary(file);

      // Verificar si ya existe un documento para este requerimiento
      const docExistente = misDocumentos.find(
        (d) => d.requerimiento.id_requerimiento === requerimiento.id_requerimiento
      );

      if (docExistente) {
        // Actualizar documento existente
        await documentoUsuarioService.update(
          docExistente.id_documento_usuario,
          cloudinaryUrl
        );
        alert('Documento actualizado correctamente. Esperando validación.');
      } else {
        // Crear nuevo documento
        await documentoUsuarioService.create({
          requerimiento_id: requerimiento.id_requerimiento,
          archivo_adjunto: cloudinaryUrl,
        });
        alert('Documento subido correctamente. Esperando validación.');
      }

      // Recargar documentos
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al subir archivo:', error);
      alert(error.response?.data?.message || 'Error al subir el documento');
    } finally {
      setUploadingId(null);
    }
  };

  const getEstadoBadge = (estado: EstadoValidacion) => {
    const estilos = {
      PENDIENTE: { bg: '#FFA500', text: 'Pendiente' },
      APROBADO: { bg: '#28a745', text: 'Aprobado' },
      RECHAZADO: { bg: '#dc3545', text: 'Rechazado' },
    };

    const estilo = estilos[estado];

    return (
      <span
        style={{
          backgroundColor: estilo.bg,
          color: 'white',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 'bold',
        }}
      >
        {estilo.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="spinner-border" role="status">
          <span className="sr-only">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: colors.primary, marginBottom: '30px' }}>
        📄 Documentos Generales del Perfil
      </h2>

      <div
        style={{
          backgroundColor: colors.background,
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: `1px solid ${colors.primary}`,
        }}
      >
        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
          ℹ️ Los documentos generales se suben una sola vez y se reutilizan
          para todos los cursos que lo requieran. Una vez validados, no
          necesitas volver a subirlos.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {requerimientosGenerales.map((req) => {
          const documento = misDocumentos.find(
            (d) => d.requerimiento.id_requerimiento === req.id_requerimiento
          );
          const isUploading = uploadingId === req.id_requerimiento;

          return (
            <div
              key={req.id_requerimiento}
              style={{
                border: `2px solid ${colors.primary}`,
                borderRadius: '12px',
                padding: '20px',
                backgroundColor: 'white',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '15px',
                }}
              >
                <div>
                  <h4 style={{ margin: 0, color: colors.primary }}>
                    {req.nombre_requerimiento}
                  </h4>
                  {req.descripcion && (
                    <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>
                      {req.descripcion}
                    </p>
                  )}
                </div>
                {documento && getEstadoBadge(documento.estado_validacion)}
              </div>

              {documento ? (
                <div>
                  <div
                    style={{
                      backgroundColor: colors.background,
                      padding: '15px',
                      borderRadius: '8px',
                      marginBottom: '15px',
                    }}
                  >
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
                      <strong>📎 Archivo:</strong>{' '}
                      <a
                        href={documento.archivo_adjunto}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: colors.accent }}
                      >
                        Ver documento
                      </a>
                    </p>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
                      <strong>📅 Fecha de subida:</strong>{' '}
                      {new Date(documento.fecha_subida).toLocaleDateString()}
                    </p>
                    {documento.fecha_validacion && (
                      <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
                        <strong>✅ Validado el:</strong>{' '}
                        {new Date(documento.fecha_validacion).toLocaleDateString()}
                      </p>
                    )}
                    {documento.motivo_rechazo && (
                      <div
                        style={{
                          backgroundColor: '#fff3cd',
                          border: '1px solid #ffc107',
                          padding: '10px',
                          borderRadius: '6px',
                          marginTop: '10px',
                        }}
                      >
                        <strong>⚠️ Motivo de rechazo:</strong>
                        <p style={{ margin: '5px 0 0 0' }}>
                          {documento.motivo_rechazo}
                        </p>
                      </div>
                    )}
                  </div>

                  {documento.estado_validacion !== EstadoValidacion.APROBADO && (
                    <div>
                      <label
                        htmlFor={`file-${req.id_requerimiento}`}
                        style={{
                          display: 'inline-block',
                          backgroundColor: colors.accent,
                          color: 'white',
                          padding: '10px 20px',
                          borderRadius: '6px',
                          cursor: isUploading ? 'not-allowed' : 'pointer',
                          opacity: isUploading ? 0.6 : 1,
                        }}
                      >
                        {isUploading ? '⏳ Subiendo...' : '🔄 Resubir documento'}
                      </label>
                      <input
                        id={`file-${req.id_requerimiento}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(req, file);
                        }}
                        disabled={isUploading}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label
                    htmlFor={`file-${req.id_requerimiento}`}
                    style={{
                      display: 'inline-block',
                      backgroundColor: colors.primary,
                      color: 'white',
                      padding: '12px 24px',
                      borderRadius: '6px',
                      cursor: isUploading ? 'not-allowed' : 'pointer',
                      opacity: isUploading ? 0.6 : 1,
                    }}
                  >
                    {isUploading ? '⏳ Subiendo...' : '📤 Subir documento'}
                  </label>
                  <input
                    id={`file-${req.id_requerimiento}`}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(req, file);
                    }}
                    disabled={isUploading}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {requerimientosGenerales.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: colors.background,
            borderRadius: '8px',
          }}
        >
          <p style={{ color: '#666' }}>
            No hay documentos generales configurados en el sistema.
          </p>
        </div>
      )}
    </div>
  );
};

export default SubirDocumentosGenerales;