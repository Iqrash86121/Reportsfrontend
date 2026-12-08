import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Renders element #id into a multi-page A4 PDF
export async function exportPdf(elementId, filename) {
  const el = document.getElementById(elementId);
  if (!el) throw new Error('Preview not found');
  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    onclone: (doc) => doc.querySelectorAll('.fit-inner').forEach((n) => (n.style.transform = 'none')),
  });
  const img = canvas.toDataURL('image/jpeg', 0.92);
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageW = 210, pageH = 297;
  const imgH = (canvas.height * pageW) / canvas.width;
  let left = imgH, pos = 0;
  pdf.addImage(img, 'JPEG', 0, pos, pageW, imgH);
  left -= pageH;
  while (left > 0.5) {
    pos -= pageH;
    pdf.addPage();
    pdf.addImage(img, 'JPEG', 0, pos, pageW, imgH);
    left -= pageH;
  }
  pdf.save(filename);
}
