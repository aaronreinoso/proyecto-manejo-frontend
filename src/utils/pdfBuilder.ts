import { jsPDF } from "jspdf";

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