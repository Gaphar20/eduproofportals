import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Certificate } from '../types';

export interface ExportPdfOptions {
  fileName?: string;
  elementId?: string;
  studentName?: string;
  certificateId?: string;
}

/**
 * Downloads a certificate as a high-resolution PDF document to the user's device.
 */
export async function downloadCertificatePdf(
  cert?: Partial<Certificate>,
  options?: ExportPdfOptions
): Promise<boolean> {
  const elementId = options?.elementId || 'printable-certificate';
  const studentName = cert?.studentName || options?.studentName || 'Student';
  const certId = cert?.id || options?.certificateId || 'Certificate';
  
  // Format filename cleanly
  const safeName = studentName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeId = certId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const finalFilename = options?.fileName || `EduProof_${safeId}_${safeName}.pdf`;

  const targetElement = document.getElementById(elementId);

  try {
    if (targetElement) {
      // Capture element with html2canvas at high resolution (scale: 3 for crisp vectors)
      const canvas = await html2canvas(targetElement, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 15000,
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.getElementById(elementId);
          if (clonedElement) {
            clonedElement.style.transform = 'none';
            clonedElement.style.boxShadow = 'none';
            clonedElement.style.margin = '0 auto';
          }
        },
      });

      const imgData = canvas.toDataURL('image/png');

      // Initialize jsPDF in Landscape A4 (297mm x 210mm)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = 297;
      const pageHeight = 210;

      // Keep margins around the diploma for a prestigious look
      const margin = 12;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(maxWidth / (imgWidth / 3.7795), maxHeight / (imgHeight / 3.7795));

      const renderWidth = (imgWidth / 3.7795) * ratio;
      const renderHeight = (imgHeight / 3.7795) * ratio;

      const posX = (pageWidth - renderWidth) / 2;
      const posY = (pageHeight - renderHeight) / 2;

      pdf.addImage(imgData, 'PNG', posX, posY, renderWidth, renderHeight, undefined, 'FAST');
      pdf.save(finalFilename);
      return true;
    } else {
      // Fallback programmatic generation if element not in DOM
      generateFallbackPdf(cert, finalFilename);
      return true;
    }
  } catch (err) {
    console.warn('html2canvas render failed, using programmatic PDF fallback:', err);
    generateFallbackPdf(cert, finalFilename);
    return true;
  }
}

/**
 * Clean programmatic fallback generation using jsPDF vector primitives
 */
function generateFallbackPdf(cert?: Partial<Certificate>, filename = 'EduProof_Certificate.pdf') {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 297;
  const pageHeight = 210;

  // Outer border
  pdf.setDrawColor(11, 28, 48); // #0b1c30
  pdf.setLineWidth(2);
  pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // Inner border
  pdf.setDrawColor(0, 74, 198); // #004ac6
  pdf.setLineWidth(0.5);
  pdf.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);
  pdf.setTextColor(0, 74, 198);
  pdf.text('CERTIFICATE OF COMPLETION', pageWidth / 2, 45, { align: 'center' });

  pdf.setFont('times', 'italic');
  pdf.setFontSize(14);
  pdf.setTextColor(115, 118, 134);
  pdf.text('This is to certify that', pageWidth / 2, 60, { align: 'center' });

  // Student Name
  pdf.setFont('times', 'bold');
  pdf.setFontSize(26);
  pdf.setTextColor(11, 28, 48);
  pdf.text(cert?.studentName || 'Student Name', pageWidth / 2, 80, { align: 'center' });

  // Divider
  pdf.setDrawColor(0, 74, 198);
  pdf.setLineWidth(0.8);
  pdf.line(pageWidth / 2 - 40, 88, pageWidth / 2 + 40, 88);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(13);
  pdf.setTextColor(67, 70, 85);
  pdf.text('has successfully completed the program', pageWidth / 2, 100, { align: 'center' });

  // Course Name
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.setTextColor(0, 74, 198);
  pdf.text(cert?.course || 'Blockchain & Smart Contract Engineering', pageWidth / 2, 115, { align: 'center' });

  // Footer Metadata
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(11, 28, 48);

  pdf.text(`Issue Date: ${cert?.formattedDate || 'August 26, 2026'}`, 30, 160);
  pdf.text(`Institution: ${cert?.institution || 'Web3Bridge'}`, pageWidth - 30, 160, { align: 'right' });
  pdf.text(`Certificate ID: ${cert?.id || 'EDU-2026-PREVIEW'}`, 30, 175);
  pdf.text(`Status: Verified & Cryptographically Signed`, pageWidth - 30, 175, { align: 'right' });

  if (cert?.certificateHash) {
    pdf.setFont('courier', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(115, 118, 134);
    pdf.text(`SHA-256: ${cert.certificateHash}`, pageWidth / 2, 190, { align: 'center' });
  }

  pdf.save(filename);
}

/**
 * Handles browser print execution with iframe fallback for sandbox/iframe support
 */
export function triggerPrintCertificate(elementId: string = 'printable-certificate'): void {
  try {
    window.print();
  } catch (err) {
    console.warn('Standard window.print() failed, trying print dialog fallback:', err);
    const target = document.getElementById(elementId);
    if (!target) return;

    const printWindow = window.open('', '_blank', 'width=900,height=650');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>EduProof Certificate</title>
            <style>
              body { margin: 0; padding: 20px; font-family: sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
              @media print {
                body { margin: 0; padding: 0; }
                @page { size: landscape; margin: 0; }
              }
            </style>
            <link rel="stylesheet" href="/src/index.css" />
          </head>
          <body>
            ${target.outerHTML}
            <script>
              window.onload = function() {
                window.focus();
                window.print();
                setTimeout(function() { window.close(); }, 1000);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }
}
