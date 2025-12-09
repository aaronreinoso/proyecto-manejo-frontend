import React, { useState, useEffect } from 'react';
import { documentoUsuarioService } from '../../services/documentoUsuario.service';
import {
  DocumentoUsuario,
  EstadoValidacion,
} from '../../types/documento-usuario.types';
import { useThemeColors } from '../../hooks/useThemeColors';

const ValidarDocumentosResponsable: React.FC = () => {
  const colors = useThemeColors();
  const [documentosPendientes, setDocumentosPendientes] = useState<
    DocumentoUsuario[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [validandoId, setValidandoId] = useState<string | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState<{ [key: string]: string }>(
    {}
  );
  const [mostrarModal, setMostrarModal] = useState<string | null>(null);

  useEffect(() => {
    cargarDocumentosPendientes();
  }, []);

  const cargarDocumentosPendientes = async () => {
    try {
      setLoading(true);
      const docs = await documentoUsuarioService.getPendientes();
      setDocumentosPendientes(docs);
    } catch (error) {
      console.error('Error al cargar documentos pendientes:', error);
      alert('Error al cargar los documentos pendientes');
    } finally {
      setLoading(false);
    }
  };

  const handleValidar = async (
    documentoId: string,
    estado: EstadoValidacion,
    motivo?: string
  ) => {
    try {
      setValidandoId(documentoId);

      await documentoUsuarioService.validarDocumento(documentoId, {
        estado_validacion: estado,
        motivo_rechazo: motivo,
      });

      alert(
        estado === EstadoValidacion.APROBADO
          ? 'Documento aprobado correctamente'
          : 'Documento rechazado'
      );

      // Recargar documentos
      await cargarDocumentosPendientes();
      setMostrarModal(null);
      setMotivoRechazo((prev) => {
        const nuevo = { ...prev };
        delete nuevo[documentoId];
        return nuevo;
      });
    } catch (error: any) {
      console.error('Error al validar documento:', error);
      alert(error.response?.data?.message || 'Error al validar el documento');
    } finally {
      setValidandoId(null);
    }
  };

  const abrirModalRechazo = (documentoId: string) => {
    setMostrarModal(documentoId);
  };

  const cerrarModal = () => {
    setMostrarModal(null);
    setMotivoRechazo((prev) => {
      const nuevo = { ...prev };
      delete nuevo[mostrarModal!];
      return nuevo;
    });
  };

  const confirmarRechazo = (documentoId: string) => {
    const motivo = motivoRechazo[documentoId];
    if (!motivo || motivo.trim() === '') {
      alert('Debes proporcionar un motivo de rechazo');
      return;
    }
    handleValidar(documentoId, EstadoValidacion.RECHAZADO, motivo);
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
        ✅ Validar Documentos Generales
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
          ℹ️ Los documentos generales validados se reutilizan automáticamente
          para todos los cursos. Solo valida documentos una vez por usuario.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {documentosPendientes.map((doc) => {
          const isValidando = validandoId === doc.id_documento_usuario;

          return (
            <div
              key={doc.id_documento_usuario}
              style={{
                border: `2px solid ${colors.primary}`,
                borderRadius: '12px',
                padding: '20px',
                backgroundColor: 'white',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: '20px',
                  marginBottom: '15px',
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 10px 0', color: colors.primary }}>
                    👤 {doc.usuario.nombres} {doc.usuario.apellidos}
                  </h4>
                  <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    📧 <strong>Email:</strong> {doc.usuario.email}
                  </p>
                  <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    📄 <strong>Documento:</strong>{' '}
                    {doc.requerimiento.nombre_requerimiento}
                  </p>
                  <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    📅 <strong>Fecha de subida:</strong>{' '}
                    {new Date(doc.fecha_subida).toLocaleDateString()}
                  </p>
                </div>

                <div
                  style={{
                    backgroundColor: colors.background,
                    padding: '15px',
                    borderRadius: '8px',
                    textAlign: 'center',
                  }}
                >
                  <a
                    href={doc.archivo_adjunto}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      padding: '10px 20px',
                      backgroundColor: colors.accent,
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      marginBottom: '10px',
                    }}
                  >
                    👁️ Ver Documento
                  </a>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '15px',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  onClick={() =>
                    handleValidar(
                      doc.id_documento_usuario,
                      EstadoValidacion.APROBADO
                    )
                  }
                  disabled={isValidando}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: isValidando ? 'not-allowed' : 'pointer',
                    opacity: isValidando ? 0.6 : 1,
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {isValidando ? '⏳ Procesando...' : '✅ Aprobar'}
                </button>

                <button
                  onClick={() => abrirModalRechazo(doc.id_documento_usuario)}
                  disabled={isValidando}
                  style={{
                    backgroundColor: '#dc3545',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: isValidando ? 'not-allowed' : 'pointer',
                    opacity: isValidando ? 0.6 : 1,
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  ❌ Rechazar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {documentosPendientes.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: colors.background,
            borderRadius: '8px',
          }}
        >
          <p style={{ color: '#666', fontSize: '16px' }}>
            ✅ No hay documentos pendientes de validación.
          </p>
        </div>
      )}

      {/* Modal de rechazo */}
      {mostrarModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={cerrarModal}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '30px',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ color: colors.primary, marginBottom: '20px' }}>
              ❌ Rechazar Documento
            </h3>

            <p style={{ marginBottom: '15px', color: '#666' }}>
              Por favor, proporciona un motivo de rechazo para que el usuario
              pueda corregir el documento:
            </p>

            <textarea
              value={motivoRechazo[mostrarModal] || ''}
              onChange={(e) =>
                setMotivoRechazo((prev) => ({
                  ...prev,
                  [mostrarModal]: e.target.value,
                }))
              }
              placeholder="Ej: El documento está borroso, no se puede leer claramente..."
              rows={4}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: `1px solid ${colors.primary}`,
                fontSize: '14px',
                marginBottom: '20px',
              }}
            />

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
              <button
                onClick={cerrarModal}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={() => confirmarRechazo(mostrarModal)}
                disabled={validandoId === mostrarModal}
                style={{
                  backgroundColor: '#dc3545',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor:
                    validandoId === mostrarModal ? 'not-allowed' : 'pointer',
                  opacity: validandoId === mostrarModal ? 0.6 : 1,
                }}
              >
                {validandoId === mostrarModal
                  ? '⏳ Procesando...'
                  : 'Confirmar Rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidarDocumentosResponsable;