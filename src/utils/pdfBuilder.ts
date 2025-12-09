import { jsPDF } from "jspdf";

// ... (tu interfaz CertificadoData existente) ...

export interface OrdenPagoData {
  institucion: string;
  logoUrl?: string;
  estudianteNombre: string;
  estudianteCedula: string; // O correo si no tienes cédula a mano
  eventoNombre: string;
  fechaInscripcion: string;
  costo: number;
  esGratuito: boolean;
  estadoPago: string;
}

export const generarOrdenPagoPDF = (data: OrdenPagoData) => {
  const doc = new jsPDF();

  // --- Encabezado ---
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(128, 0, 0); // Rojo UTA
  doc.text(data.institucion.toUpperCase(), 105, 20, { align: "center" });

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text("ORDEN DE PAGO / COMPROBANTE DE INSCRIPCIÓN", 105, 30, { align: "center" });

  // Línea divisoria
  doc.setLineWidth(0.5);
  doc.line(20, 35, 190, 35);

  // --- Datos del Estudiante ---
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("DATOS DEL PARTICIPANTE", 20, 50);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Nombre: ${data.estudianteNombre}`, 20, 60);
  doc.text(`Identificación/Correo: ${data.estudianteCedula}`, 20, 68);
  doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString()}`, 20, 76);

  // --- Datos del Evento ---
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("DETALLE DEL EVENTO", 20, 95);

  // Cuadro de detalle
  doc.rect(20, 100, 170, 30);
  
  doc.setFont("helvetica", "bold");
  doc.text("Evento", 25, 110);
  doc.text("Valor", 160, 110);

  doc.setFont("helvetica", "normal");
  // Usamos splitTextToSize para que el nombre del evento no se salga del margen si es muy largo
  const nombreEventoSplit = doc.splitTextToSize(data.eventoNombre, 130);
  doc.text(nombreEventoSplit, 25, 120);
  
  const valorTexto = data.esGratuito ? "$0.00" : `$${data.costo.toFixed(2)}`;
  doc.text(valorTexto, 160, 120);

  // --- Totales ---
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL A PAGAR:", 120, 145);
  doc.setFontSize(14);
  doc.text(valorTexto, 160, 145);

  // --- Estado y Pie de página ---
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  
  if (data.esGratuito) {
      doc.setTextColor(0, 128, 0); // Verde
      doc.text("ESTADO: INSCRIPCIÓN COMPLETADA (GRATUITO)", 105, 165, { align: "center" });
  } else {
      doc.setTextColor(200, 0, 0); // Rojo/Naranja
      doc.text("ESTADO: PENDIENTE DE PAGO - VALIDACIÓN REQUERIDA", 105, 165, { align: "center" });
      
      doc.setTextColor(0, 0, 0);
      doc.text("Nota: Por favor, suba su comprobante de pago en la sección 'Mis Eventos'.", 105, 175, { align: "center" });
  }

  // Descargar
  doc.save(`Orden_Pago_${data.eventoNombre.substring(0, 10)}.pdf`);
};

// ... (Mantén tu función generarCertificadoPDF aquí si ya existía) ...

interface CertificadoData {
  estudiante: string;
  evento: string;
  horas: number;
  fecha_fin: string;
}

export const generarCertificadoPDF = (data: CertificadoData) => {
  // Orientación Landscape (Horizontal)
  const doc = new jsPDF({ orientation: "landscape" });

  // --- Diseño Básico (Aquí puedes poner imágenes de fondo) ---
  
  // Borde
  doc.setLineWidth(3);
  doc.setDrawColor(128, 0, 0); // Rojo UTA
  doc.rect(10, 10, 277, 190);

  // Título
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.setTextColor(128, 0, 0);
  doc.text("CERTIFICADO DE APROBACIÓN", 148.5, 50, { align: "center" });

  // Cuerpo
  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  
  doc.text("Se otorga el presente reconocimiento a:", 148.5, 80, { align: "center" });

  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text(data.estudiante.toUpperCase(), 148.5, 95, { align: "center" });

  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  const texto = `Por haber aprobado satisfactoriamente el evento académico "${data.evento}" con una duración de ${data.horas} horas.`;
  doc.text(texto, 148.5, 120, { align: "center", maxWidth: 200 });

  // Fecha
  const fecha = new Date(data.fecha_fin).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.setFontSize(12);
  doc.text(`Dado en Ambato, el ${fecha}`, 148.5, 150, { align: "center" });

  // Descarga
  doc.save(`Certificado_${data.evento}.pdf`);
};