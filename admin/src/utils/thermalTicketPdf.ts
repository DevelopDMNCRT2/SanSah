import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SANSAH_LOGO_B64 } from '@/utils/pdfBrand';

export interface TicketItem {
  nombre: string;
  variante?: string;
  sku?: string;
  serie?: string;
  cantidad: number;
  precio: number;
  subtotal: number;
}

export interface TicketPago {
  metodo: string;
  monto: number;
}

export interface TicketData {
  orderNum: string | number;
  fecha?: string;
  cliente?: string;
  metodoPago: string;
  pagos?: TicketPago[];
  recibido?: number | null;
  cambio?: number | null;
  canal?: string;
  items: TicketItem[];
  subtotal: number;
  impuestos?: number;
  total: number;
  nota?: string;
}

const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(val);
};

// Las impresoras térmicas no imprimen grises: los tramean y el texto sale borroso.
// Todo el ticket va en negro puro, con letra de 8 pt o más.
const INK: [number, number, number] = [0, 0, 0];

// Rollo de 80 mm: el área imprimible real es de ~72 mm. La página mide 72 mm para que
// el driver no tenga que escalarla (al escalar, el texto pierde nitidez).
const PAGE_WIDTH = 72;
const MARGIN_X = 2;

const dibujarTicket = (doc: jsPDF, data: TicketData): number => {
  const pageWidth = PAGE_WIDTH;
  const marginX = MARGIN_X;
  const contentWidth = pageWidth - marginX * 2;
  const centerX = pageWidth / 2;
  const colRight = pageWidth - marginX;
  let cursorY = 4;

  const texto = (size: number, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...INK);
  };
  const separador = () => {
    doc.setDrawColor(...INK);
    doc.setLineDashPattern([0.8, 0.8], 0);
    doc.setLineWidth(0.3);
    doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 4;
  };
  const fila = (izq: string, der: string, size = 8.5, bold = false) => {
    texto(size, bold);
    doc.text(izq, marginX, cursorY);
    doc.text(der, colRight, cursorY, { align: 'right' });
    cursorY += size * 0.45;
  };

  // 1. Logo institucional
  try {
    const logoWidth = 34;
    const logoHeight = 14;
    doc.addImage(SANSAH_LOGO_B64, 'PNG', (pageWidth - logoWidth) / 2, cursorY, logoWidth, logoHeight);
    cursorY += logoHeight + 4;
  } catch {
    cursorY += 2;
  }

  // 2. Encabezado comercial
  texto(12, true);
  doc.text('SANSAH BIKES', centerX, cursorY, { align: 'center' });
  cursorY += 4.5;
  texto(8);
  doc.text('Bicicletas, Refacciones y Taller', centerX, cursorY, { align: 'center' });
  cursorY += 3.8;
  doc.text('RFC: SAA-220101-000', centerX, cursorY, { align: 'center' });
  cursorY += 4;
  separador();

  // 3. Metadatos de la venta
  texto(10, true);
  doc.text(`TICKET: #${data.orderNum}`, marginX, cursorY);
  cursorY += 4.5;

  const fechaStr = data.fecha || new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
  texto(8.5);
  doc.text(`Fecha: ${fechaStr}`, marginX, cursorY);
  cursorY += 3.8;
  doc.text(`Canal: ${data.canal || 'POS / Mostrador'}`, marginX, cursorY);
  cursorY += 3.8;
  if (data.cliente && data.cliente.trim() !== '') {
    const lineas = doc.splitTextToSize(`Cliente: ${data.cliente}`, contentWidth);
    doc.text(lineas, marginX, cursorY);
    cursorY += 3.8 * lineas.length;
  }
  cursorY += 0.5;
  separador();
  cursorY -= 2;

  // 4. Artículos: descripción con variante, SKU y número de serie
  const tableRows = data.items.map((item) => {
    let desc = item.nombre;
    if (item.variante && item.variante.trim() !== '') desc += ` (${item.variante})`;
    if (item.sku) desc += `\nSKU: ${item.sku}`;
    if (item.serie) desc += `\nSerie: ${item.serie}`;
    return [String(item.cantidad), desc, formatCurrency(item.precio), formatCurrency(item.subtotal)];
  });

  autoTable(doc, {
    startY: cursorY,
    head: [['Cant', 'Descripción', 'P.Unit', 'Total']],
    body: tableRows,
    theme: 'plain',
    margin: { left: marginX, right: marginX },
    tableWidth: contentWidth,
    headStyles: {
      textColor: INK,
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
      cellPadding: { top: 1.2, bottom: 1.2, left: 0.4, right: 0.4 },
      lineWidth: { bottom: 0.3 },
      lineColor: INK,
    },
    styles: {
      font: 'helvetica',
      fontSize: 8,
      textColor: INK,
      cellPadding: { top: 1, bottom: 1, left: 0.4, right: 0.4 },
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 7, halign: 'center' },
      1: { cellWidth: 31, halign: 'left' },
      2: { cellWidth: 15, halign: 'right' },
      3: { cellWidth: 15, halign: 'right', fontStyle: 'bold' },
    },
  });

  cursorY = (doc as any).lastAutoTable.finalY + 2;
  separador();

  // 5. Totales
  fila('Subtotal:', formatCurrency(data.subtotal));
  const iva = data.impuestos ?? (data.total - data.subtotal > 0 ? data.total - data.subtotal : (data.total * 0.16) / 1.16);
  fila('IVA (16% incluido):', formatCurrency(iva));
  cursorY += 1.5;
  fila('TOTAL:', formatCurrency(data.total), 12, true);
  cursorY += 1.5;

  // 6. Pago: desglose (si fue dividido), recibido y cambio
  const pagos = (data.pagos || []).filter(p => p.monto > 0);
  if (pagos.length > 1) {
    texto(8.5, true);
    doc.text('Forma de pago:', marginX, cursorY);
    cursorY += 3.8;
    pagos.forEach(p => fila(`  ${p.metodo}`, formatCurrency(p.monto)));
  } else {
    fila('Forma de pago:', pagos[0]?.metodo || data.metodoPago);
  }
  if (data.recibido != null) fila('Efectivo recibido:', formatCurrency(data.recibido));
  if (data.cambio != null) fila('Cambio:', formatCurrency(data.cambio), 10, true);
  cursorY += 1;

  if (data.nota) {
    texto(8);
    const lineas = doc.splitTextToSize(`Nota: ${data.nota}`, contentWidth);
    doc.text(lineas, marginX, cursorY);
    cursorY += 3.6 * lineas.length + 1;
  }

  separador();

  // 7. Políticas de garantía y despedida
  texto(8, true);
  doc.text('POLÍTICAS DE GARANTÍA', centerX, cursorY, { align: 'center' });
  cursorY += 3.8;
  texto(7.5);
  [
    '1. Garantía de 30 días en defectos de fábrica.',
    '2. No aplica en cámaras, parches o desgaste normal.',
    '3. Presente este ticket para cualquier cambio.',
    '4. Servicio de taller: 7 días de garantía de ajuste.',
  ].forEach((linea) => {
    const lineas = doc.splitTextToSize(linea, contentWidth);
    doc.text(lineas, centerX, cursorY, { align: 'center' });
    cursorY += 3.4 * lineas.length;
  });
  cursorY += 2;

  texto(10, true);
  doc.text('¡GRACIAS POR SU COMPRA!', centerX, cursorY, { align: 'center' });
  cursorY += 4;
  texto(8);
  doc.text('www.sansahbikes.com', centerX, cursorY, { align: 'center' });
  cursorY += 6; // margen para el corte de papel

  return cursorY;
};

export const generateThermalTicketDoc = (data: TicketData): jsPDF => {
  // Primero se dibuja en una página muy larga para medir, luego en una del alto exacto
  const medida = new jsPDF({ unit: 'mm', format: [PAGE_WIDTH, 2000], orientation: 'portrait' });
  const alto = Math.ceil(dibujarTicket(medida, data));

  const doc = new jsPDF({ unit: 'mm', format: [PAGE_WIDTH, Math.max(100, alto)], orientation: 'portrait' });
  dibujarTicket(doc, data);
  return doc;
};

// Fallback: abre el PDF en una pestaña nueva con auto-impresión (comportamiento anterior).
const printInNewWindow = (data: TicketData): void => {
  const doc = generateThermalTicketDoc(data);
  doc.autoPrint();
  const url = URL.createObjectURL(doc.output('blob'));
  const printWindow = window.open(url, '_blank');
  if (!printWindow) {
    doc.save(`ticket_${data.orderNum}.pdf`);
  }
};

/**
 * Issue #25 — Imprime el ticket sin abrir una pestaña nueva.
 *
 * El PDF se carga en un iframe oculto dentro de la misma pantalla y se manda a
 * imprimir desde ahí. El navegador sigue mostrando su diálogo de impresión,
 * salvo que Chrome/Edge se abra con `--kiosk-printing` (ver docs/IMPRESION_TICKETS.md),
 * en cuyo caso imprime directo a la impresora predeterminada.
 */
export const printThermalTicket = (data: TicketData): void => {
  const doc = generateThermalTicketDoc(data);
  const url = URL.createObjectURL(doc.output('blob'));

  // Quitar un iframe de una impresión anterior, si quedó
  document.getElementById('sansah-ticket-print-frame')?.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'sansah-ticket-print-frame';
  iframe.setAttribute('aria-hidden', 'true');
  Object.assign(iframe.style, {
    position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0', visibility: 'hidden',
  });

  let printed = false;
  iframe.onload = () => {
    if (printed) return;
    printed = true;
    // Pequeña espera para que el visor de PDF termine de renderizar
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        // Navegadores que no permiten imprimir PDFs en iframes (p. ej. Safari)
        console.warn('Impresión en iframe no disponible, abriendo pestaña', e);
        iframe.remove();
        printInNewWindow(data);
        return;
      }
      // Limpiar después de que se cierre el diálogo
      setTimeout(() => {
        iframe.remove();
        URL.revokeObjectURL(url);
      }, 60_000);
    }, 250);
  };

  iframe.src = url;
  document.body.appendChild(iframe);
};
