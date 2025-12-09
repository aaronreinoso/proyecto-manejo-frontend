import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentoUsuarioService } from '../../services/documentoUsuario.service';
import { requerimientoService } from '../../services/requerimiento.service';
import { inscripcionService } from '../../services/inscripcion.service';
import {
  Requerimiento,
  TipoRequerimiento,
  EstadoValidacion,
  DocumentoUsuario,
} from '../../types/documento-usuario.types';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { useThemeColors } from '../../hooks/useThemeColors';

interface Evento {
  id_evento: string;
  nombre_evento: string;
  descripcion: string;
  costo: number;
  es_gratuito: boolean;
}

const InscripcionConRequisitos: React.FC = () => {
  const colors = useThemeColors();
  const { eventoId } = useParams<{ eventoId: string }>();
  const navigate = useNavigate();

  const [evento, setEvento] = useState<Evento | null>(null);
  const [requerimientosGenerales, setRequerimientosGenerales] = useState<
    Requerimiento[]
  >([]);
  const [requerimientosEspecificos, setRequerimientosEspecificos] = useState<
    Requerimiento[]
  >([]);
  const [documentosGenerales, setDocumentosGenerales] = useState<
    DocumentoUsuario[]
  >([]);
  const [archivosEspecificos, setArchivosEspecificos] = useState<{
    [key: string]: File | null;
  }>({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    cargarDatos();
  }, [eventoId]);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      // Cargar datos del evento
      const eventoData = await inscripcionService.getEvento(eventoId!);
      setEvento(eventoData);

      // Cargar requerimientos del evento
      const reqs = await requerimientoService.getByEvento(eventoId!);
      const generales = reqs.filter(
        (r) => r.tipo_requerimiento === TipoRequerimiento.GENERAL
      );
      const especificos = reqs.filter(
        (r) => r.tipo_requerimiento === TipoRequerimiento.ESPECIFICO
      );

      setRequerimientosGenerales(generales);
      setRequerimientosEspecificos(especificos);

      // Cargar documentos generales del usuario
      const docs = await documentoUsuarioService.getMisDocumentos();
      setDocumentosGenerales(docs);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos del curso');
    } finally {
      setLoading(false);
    }
  };

  const verificarRequisitosGenerales = (): {
    cumple: boolean;
    faltantes: Requerimiento[];
  } => {
    const faltantes = requerimientosGenerales.filter((req) => {
      const doc = documentosGenerales.find(
        (d) =>
          d.requerimiento.id_requerimiento === req.id_requerimiento &&
          d.estado_validacion === EstadoValidacion.APROBADO
      );
      return !doc;
    });

    return {
      cumple: faltantes.length === 0,
      faltantes,
    };
  };

  const handleFileChange = (requerimientoId: string, file: File | null) => {
    setArchivosEspecificos((prev) => ({
      ...prev,
      [requerimientoId]: file,
    }));
  };

  const handleInscripcion = async () => {
    try {
      setLoading(true);

      // Verificar requisitos generales
      const { cumple, faltantes } = verificarRequisitosGenerales();
      if (!cumple) {
        alert(
          `Faltan documentos generales por aprobar: ${faltantes
            .map((r) => r.nombre_requerimiento)
            .join(', ')}`
        );
        return;
      }

      // Verificar que todos los requisitos específicos tengan archivo
      const faltantesEspecificos = requerimientosEspecificos.filter(
        (req) => !archivosEspecificos[req.id_requerimiento]
      );

      if (faltantesEspecificos.length > 0) {
        alert(
          `Faltan documentos específicos: ${faltantesEspecificos
            .map((r) => r.nombre_requerimiento)
            .join(', ')}`
        );
        return;
      }

      // Subir archivos específicos a Cloudinary
      const archivosSubidos: { [key: string]: string } = {};
      for (const req of requerimientosEspecificos) {
        const file = archivosEspecificos[req.id_requerimiento];
        if (file) {
          const url = await uploadToCloudinary(file);
          archivosSubidos[req.id_requerimiento] = url;
        }
      }

      // Crear inscripción
      await inscripcionService.create({
        evento_id: eventoId!,
        documentos_especificos: archivosSubidos,
      });

      alert('Inscripción realizada correctamente. Esperando validación.');
      
      // Redirigir a página de pago si es necesario
      if (!evento?.es_gratuito) {
        navigate(`/pago/${eventoId}`);
      } else {
        navigate('/mis-inscripciones');
      }
    } catch (error: any) {
      console.error('Error al inscribirse:', error);
      alert(error.response?.data?.message || 'Error al procesar la inscripción');
    } finally {
      setLoading(false);
    }
  };

  const { cumple: cumpleGenerales, faltantes: faltantesGenerales } =
    verificarRequisitosGenerales();

  if (loading && !evento) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="spinner-border" role="status">
          <span className="sr-only">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: colors.primary,
          color: 'white',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '30px',
        }}
      >
        <h2 style={{ margin: '0 0 10px 0' }}>
          📝 Inscripción a {evento?.nombre_evento}
        </h2>
        <p style={{ margin: 0, opacity: 0.9 }}>{evento?.descripcion}</p>
      </div>

      {/* Stepper */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '30px',
          gap: '20px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: step >= 1 ? colors.primary : '#ccc',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px',
              fontWeight: 'bold',
            }}
          >
            1
          </div>
          <p style={{ margin: 0, fontSize: '12px' }}>Requisitos Generales</p>
        </div>

        <div
          style={{
            width: '100px',
            height: '2px',
            backgroundColor: '#ccc',
            alignSelf: 'center',
            marginTop: '-25px',
          }}
        />

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: step >= 2 ? colors.primary : '#ccc',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px',
              fontWeight: 'bold',
            }}
          >
            2
          </div>
          <p style={{ margin: 0, fontSize: '12px' }}>Requisitos Específicos</p>
        </div>

        <div
          style={{
            width: '100px',
            height: '2px',
            backgroundColor: '#ccc',
            alignSelf: 'center',
            marginTop: '-25px',
          }}
        />

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: step >= 3 ? colors.primary : '#ccc',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px',
              fontWeight: 'bold',
            }}
          >
            3
          </div>
          <p style={{ margin: 0, fontSize: '12px' }}>Confirmación</p>
        </div>
      </div>

      {/* Paso 1: Requisitos Generales */}
      {step === 1 && (
        <div>
          <h3 style={{ color: colors.primary, marginBottom: '20px' }}>
            📄 Requisitos Generales
          </h3>

          {requerimientosGenerales.length === 0 ? (
            <div
              style={{
                backgroundColor: colors.background,
                padding: '20px',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ margin: 0, color: '#666' }}>
                ✅ Este curso no requiere documentos generales.
              </p>
            </div>
          ) : (
            <>
              {!cumpleGenerales && (
                <div
                  style={{
                    backgroundColor: '#fff3cd',
                    border: '1px solid #ffc107',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                  }}
                >
                  <strong>⚠️ Documentos faltantes:</strong>
                  <ul style={{ marginTop: '10px', marginBottom: 0 }}>
                    {faltantesGenerales.map((req) => (
                      <li key={req.id_requerimiento}>
                        {req.nombre_requerimiento}
                      </li>
                    ))}
                  </ul>
                  <p style={{ marginTop: '10px', marginBottom: 0 }}>
                    Ve a tu perfil para subir estos documentos y espera a que
                    sean validados.
                  </p>
                </div>
              )}

              <div style={{ display: 'grid', gap: '15px' }}>
                {requerimientosGenerales.map((req) => {
                  const doc = documentosGenerales.find(
                    (d) =>
                      d.requerimiento.id_requerimiento === req.id_requerimiento
                  );

                  return (
                    <div
                      key={req.id_requerimiento}
                      style={{
                        border: `2px solid ${colors.primary}`,
                        borderRadius: '8px',
                        padding: '15px',
                        backgroundColor: 'white',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <h5 style={{ margin: '0 0 5px 0' }}>
                          {req.nombre_requerimiento}
                        </h5>
                        {req.descripcion && (
                          <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
                            {req.descripcion}
                          </p>
                        )}
                      </div>

                      {doc?.estado_validacion === EstadoValidacion.APROBADO ? (
                        <span
                          style={{
                            backgroundColor: '#28a745',
                            color: 'white',
                            padding: '6px 16px',
                            borderRadius: '12px',
                            fontSize: '13px',
                            fontWeight: 'bold',
                          }}
                        >
                          ✅ Aprobado
                        </span>
                      ) : doc?.estado_validacion === EstadoValidacion.PENDIENTE ? (
                        <span
                          style={{
                            backgroundColor: '#FFA500',
                            color: 'white',
                            padding: '6px 16px',
                            borderRadius: '12px',
                            fontSize: '13px',
                            fontWeight: 'bold',
                          }}
                        >
                          ⏳ Pendiente
                        </span>
                      ) : (
                        <span
                          style={{
                            backgroundColor: '#dc3545',
                            color: 'white',
                            padding: '6px 16px',
                            borderRadius: '12px',
                            fontSize: '13px',
                            fontWeight: 'bold',
                          }}
                        >
                          ❌ Falta
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div style={{ marginTop: '30px', textAlign: 'right' }}>
            <button
              onClick={() => setStep(2)}
              disabled={!cumpleGenerales && requerimientosGenerales.length > 0}
              style={{
                backgroundColor: colors.primary,
                color: 'white',
                padding: '12px 30px',
                borderRadius: '6px',
                border: 'none',
                cursor:
                  !cumpleGenerales && requerimientosGenerales.length > 0
                    ? 'not-allowed'
                    : 'pointer',
                opacity:
                  !cumpleGenerales && requerimientosGenerales.length > 0
                    ? 0.5
                    : 1,
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* Paso 2: Requisitos Específicos */}
      {step === 2 && (
        <div>
          <h3 style={{ color: colors.primary, marginBottom: '20px' }}>
            📎 Requisitos Específicos del Curso
          </h3>

          {requerimientosEspecificos.length === 0 ? (
            <div
              style={{
                backgroundColor: colors.background,
                padding: '20px',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ margin: 0, color: '#666' }}>
                ✅ Este curso no requiere documentos específicos.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {requerimientosEspecificos.map((req) => {
                const archivo = archivosEspecificos[req.id_requerimiento];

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
                    <h5 style={{ margin: '0 0 10px 0', color: colors.primary }}>
                      {req.nombre_requerimiento}
                    </h5>
                    {req.descripcion && (
                      <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#666' }}>
                        {req.descripcion}
                      </p>
                    )}

                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        handleFileChange(
                          req.id_requerimiento,
                          e.target.files?.[0] || null
                        )
                      }
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '10px',
                        border: `1px solid ${colors.primary}`,
                        borderRadius: '6px',
                      }}
                    />

                    {archivo && (
                      <p style={{ marginTop: '10px', fontSize: '13px', color: '#28a745' }}>
                        ✅ Archivo seleccionado: {archivo.name}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div
            style={{
              marginTop: '30px',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <button
              onClick={() => setStep(1)}
              style={{
                backgroundColor: '#6c757d',
                color: 'white',
                padding: '12px 30px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              ← Anterior
            </button>
            <button
              onClick={() => setStep(3)}
              style={{
                backgroundColor: colors.primary,
                color: 'white',
                padding: '12px 30px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* Paso 3: Confirmación */}
      {step === 3 && (
        <div>
          <h3 style={{ color: colors.primary, marginBottom: '20px' }}>
            ✅ Confirmación de Inscripción
          </h3>

          <div
            style={{
              backgroundColor: colors.background,
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '20px',
            }}
          >
            <h4 style={{ marginTop: 0 }}>Resumen:</h4>
            <p style={{ margin: '10px 0' }}>
              <strong>Curso:</strong> {evento?.nombre_evento}
            </p>
            <p style={{ margin: '10px 0' }}>
              <strong>Costo:</strong>{' '}
              {evento?.es_gratuito ? 'Gratuito' : `$${evento?.costo}`}
            </p>
            <p style={{ margin: '10px 0' }}>
              <strong>Requisitos generales:</strong>{' '}
              {requerimientosGenerales.length === 0
                ? 'Ninguno'
                : `${requerimientosGenerales.length} documentos (todos aprobados)`}
            </p>
            <p style={{ margin: '10px 0' }}>
              <strong>Requisitos específicos:</strong>{' '}
              {requerimientosEspecificos.length === 0
                ? 'Ninguno'
                : `${requerimientosEspecificos.length} documentos`}
            </p>
          </div>

          <div
            style={{
              marginTop: '30px',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <button
              onClick={() => setStep(2)}
              style={{
                backgroundColor: '#6c757d',
                color: 'white',
                padding: '12px 30px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              ← Anterior
            </button>
            <button
              onClick={handleInscripcion}
              disabled={loading}
              style={{
                backgroundColor: colors.accent,
                color: 'white',
                padding: '12px 30px',
                borderRadius: '6px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              {loading ? '⏳ Procesando...' : '✅ Confirmar Inscripción'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InscripcionConRequisitos;