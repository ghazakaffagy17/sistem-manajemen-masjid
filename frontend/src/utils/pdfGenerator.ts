import { jsPDF } from 'jspdf';
import autoTable, { type UserOptions } from 'jspdf-autotable';
import type { FinanceRecord, InventoryReport, Mosque } from '@/types';
import type { ZakatRecord, ZakatSummaryStats } from '@/lib/types/zakat';
import { formatCurrencyIDR, formatDateID } from '@/utils/formatters';

interface AutoTableDoc extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

// Helper to draw a crisp vector checkmark inside a table cell
function drawCheckmark(doc: jsPDF, x: number, y: number, width: number, height: number, color: [number, number, number] = [11, 81, 55]) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  doc.saveGraphicsState();
  doc.setDrawColor(color[0], color[1], color[2]);
  doc.setLineWidth(0.7);
  doc.line(centerX - 2.5, centerY, centerX - 0.7, centerY + 2.2);
  doc.line(centerX - 0.7, centerY + 2.2, centerX + 3.2, centerY - 2.2);
  doc.restoreGraphicsState();
}

/**
 * 1. LAPORAN INVENTARISASI BARANG (A4 Landscape)
 * Mengikuti format dokumen acuan INVENTARIS BDKM AL-GHOZALI
 */
export function generateInventoryReportPdf(
  report: InventoryReport,
  mosque: Mosque | null,
  options?: { combinedReports?: InventoryReport[] }
): jsPDF {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const reportsToRender = options?.combinedReports && options.combinedReports.length > 0
    ? options.combinedReports
    : [report];

  reportsToRender.forEach((rep, reportIndex) => {
    if (reportIndex > 0) {
      doc.addPage('a4', 'landscape');
    }

    const startY = 14;

    // Header Dokumen
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(11, 81, 55); // Emerald Green
    const mosqueName = (rep.mosque_name || mosque?.name || 'MASJID').toUpperCase();
    doc.text(mosqueName, pageWidth / 2, startY, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(23, 32, 51);
    doc.text('LAPORAN INVENTARISASI SARANA & PRASARANA', pageWidth / 2, startY + 6, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Sistem Tata Kelola Ekosistem Masjid Terpadu IMARUNA', pageWidth / 2, startY + 11, { align: 'center' });

    // Decorative Separator Line
    doc.setDrawColor(11, 81, 55);
    doc.setLineWidth(0.6);
    doc.line(14, startY + 14, pageWidth - 14, startY + 14);
    doc.setDrawColor(197, 161, 90); // Soft Gold
    doc.setLineWidth(0.3);
    doc.line(14, startY + 15, pageWidth - 14, startY + 15);

    // Identitas Laporan
    const identY = startY + 22;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(23, 32, 51);

    doc.text('Tempat / Lokasi', 14, identY);
    doc.setFont('helvetica', 'normal');
    doc.text(`:  ${rep.location}`, 52, identY);

    doc.setFont('helvetica', 'bold');
    doc.text('Tanggal Pemeriksaan', 14, identY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(`:  ${formatDateID(rep.inspection_date)}`, 52, identY + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Petugas Pemeriksa', pageWidth - 110, identY);
    doc.setFont('helvetica', 'normal');
    doc.text(`:  ${rep.inspector_name || 'Petugas Sarpras'}`, pageWidth - 65, identY);

    doc.setFont('helvetica', 'bold');
    doc.text('Status Laporan', pageWidth - 110, identY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(`:  ${rep.status === 'DRAFT' ? 'Draft Pemeriksaan' : 'Laporan Resmi (Final)'}`, pageWidth - 65, identY + 6);

    // Tabel Inventaris
    const items = rep.items || [];
    const tableBody = items.map((it, idx) => {
      return [
        String(idx + 1),
        it.item_name,
        it.quantity || '1',
        it.condition_status === 'baik' ? 'CHECK' : '',
        it.condition_status === 'rusak_ringan' ? 'CHECK' : '',
        it.condition_status === 'rusak_berat' ? 'CHECK' : '',
        it.notes || '-',
      ];
    });

    const checkmarkCells: Array<{ x: number; y: number; width: number; height: number; type: string }> = [];

    const tableOptions: UserOptions = {
      startY: identY + 12,
      margin: { left: 14, right: 14, bottom: 28 },
      head: [
        [
          { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
          { content: 'Barang / Sarana Prasarana', rowSpan: 2, styles: { halign: 'left', valign: 'middle' } },
          { content: 'Kuantitas', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
          { content: 'Kualitas / Kondisi Barang', colSpan: 3, styles: { halign: 'center' } },
          { content: 'Keterangan Kondisi & Lokasi Detail', rowSpan: 2, styles: { halign: 'left', valign: 'middle' } },
        ],
        [
          { content: 'Baik', styles: { halign: 'center' } },
          { content: 'Rusak Ringan', styles: { halign: 'center' } },
          { content: 'Rusak Berat', styles: { halign: 'center' } },
        ],
      ],
      body: tableBody.length > 0 ? tableBody : [['-', 'Belum ada data barang', '-', '', '', '', '-']],
      theme: 'grid',
      headStyles: {
        fillColor: [11, 81, 55],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
        lineWidth: 0.2,
        lineColor: [203, 213, 225],
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [23, 32, 51],
        lineWidth: 0.15,
        lineColor: [226, 232, 240],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 14, halign: 'center' },
        1: { cellWidth: 70, halign: 'left' },
        2: { cellWidth: 28, halign: 'center' },
        3: { cellWidth: 26, halign: 'center' },
        4: { cellWidth: 28, halign: 'center' },
        5: { cellWidth: 28, halign: 'center' },
        6: { cellWidth: 'auto', halign: 'left' },
      },
      willDrawCell: (data) => {
        if (data.section === 'body' && (data.column.index === 3 || data.column.index === 4 || data.column.index === 5)) {
          // Kosongkan teks agar tidak ada tulisan 'CHECK' yang tabrakan dengan centang vektor
          data.cell.text = [];
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'body' && (data.column.index === 3 || data.column.index === 4 || data.column.index === 5)) {
          if (data.cell.raw === 'CHECK') {
            checkmarkCells.push({
              x: data.cell.x,
              y: data.cell.y,
              width: data.cell.width,
              height: data.cell.height,
              type: data.column.index === 3 ? 'baik' : data.column.index === 4 ? 'rusak_ringan' : 'rusak_berat',
            });
          }
        }
      },
    };

    autoTable(doc, tableOptions);

    // Render all vector checkmarks
    checkmarkCells.forEach((c) => {
      const color: [number, number, number] = c.type === 'baik' ? [11, 81, 55] : c.type === 'rusak_ringan' ? [217, 119, 6] : [220, 38, 38];
      drawCheckmark(doc, c.x, c.y, c.width, c.height, color);
    });

    // Ringkasan Inventaris & Tanda Tangan
    let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : identY + 60;
    if (finalY > pageHeight - 48) {
      doc.addPage('a4', 'landscape');
      finalY = 16;
    }

    // Kotak Ringkasan Statistik Rapih & Proporsional (lebar 162 mm, tidak tumpah garis)
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, finalY, 162, 23, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(11, 81, 55);
    doc.text('RINGKASAN PEMERIKSAAN INVENTARIS:', 18, finalY + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);

    // Kolom 1 (x = 18): Total Jenis & Kuantitas
    doc.text(`• Total Jenis Barang   : ${rep.item_count} jenis`, 18, finalY + 11.5);
    doc.text(`• Total Kuantitas Unit : ${rep.total_quantity} unit`, 18, finalY + 17);

    // Kolom 2 (x = 72): Kondisi Baik & Rusak Ringan
    doc.text(`• Kondisi Baik         : ${rep.count_baik} jenis`, 72, finalY + 11.5);
    doc.text(`• Rusak Ringan         : ${rep.count_rusak_ringan} jenis`, 72, finalY + 17);

    // Kolom 3 (x = 122): Rusak Berat & Status (nyaman dalam batas box 176 mm)
    doc.text(`• Rusak Berat          : ${rep.count_rusak_berat} jenis`, 122, finalY + 11.5);
    doc.text(`• Status Pemeriksaan   : ${rep.status === 'FINAL' ? 'Resmi (Final)' : 'Draft'}`, 122, finalY + 17);

    // Tanda Tangan (Ketua Takmir & Petugas Inventaris)
    const signY = finalY;
    const signXLeft = pageWidth - 110;
    const signXRight = pageWidth - 45;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`${mosque?.city || 'Kota'}, ${formatDateID(rep.inspection_date)}`, signXLeft, signY + 3);

    doc.text('Mengetahui,', signXLeft, signY + 8);
    doc.text('Ketua Takmir Masjid', signXLeft, signY + 12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(23, 32, 51);
    doc.text(mosque?.takmir_leader || '...........................................', signXLeft, signY + 30);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Petugas Pemeriksa,', signXRight, signY + 8);
    doc.text('Divisi Sarana & Prasarana', signXRight, signY + 12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(23, 32, 51);
    doc.text(rep.inspector_name || '...........................................', signXRight, signY + 30);
  });

  // Footer di setiap halaman
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen Resmi Inventarisasi Masjid • IMARUNA — Ekosistem Digital Masjid`,
      14,
      pageHeight - 6
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  return doc;
}

/**
 * 2. LAPORAN REKAPITULASI KAS MASUK (A4 Portrait)
 */
export function generateCashIncomeReportPdf(
  records: FinanceRecord[],
  mosque: Mosque | null,
  periodLabel: string
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const startY = 16;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(11, 81, 55);
  const mosqueName = (mosque?.name || 'MASJID').toUpperCase();
  doc.text(mosqueName, pageWidth / 2, startY, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(23, 32, 51);
  doc.text('LAPORAN REKAPITULASI KAS MASUK (PEMASUKAN)', pageWidth / 2, startY + 6, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode Laporan: ${periodLabel}`, pageWidth / 2, startY + 11, { align: 'center' });

  doc.setDrawColor(11, 81, 55);
  doc.setLineWidth(0.5);
  doc.line(14, startY + 14, pageWidth - 14, startY + 14);

  // Filter info & Total Summary
  const incomeRecords = records.filter((r) => r.type === 'income');
  const totalIncome = incomeRecords.reduce((sum, r) => sum + r.amount, 0);

  const tableBody = incomeRecords.map((r, idx) => [
    String(idx + 1),
    formatDateID(r.date),
    r.category,
    r.description || '-',
    r.receipt_number || '-',
    formatCurrencyIDR(r.amount),
  ]);

  tableBody.push([
    { content: 'TOTAL KAS MASUK', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold', fillColor: [232, 244, 237] } },
    { content: formatCurrencyIDR(totalIncome), styles: { halign: 'right', fontStyle: 'bold', fillColor: [232, 244, 237], textColor: [11, 81, 55] } },
  ] as unknown as string[]);

  autoTable(doc, {
    startY: startY + 18,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Kategori', 'Deskripsi Transaksi', 'No. Kwitansi', 'Nominal (Rp)']],
    body: tableBody.length > 1 ? tableBody : [['-', '-', 'Belum ada transaksi pemasukan pada periode ini', '-', '-', 'Rp 0']],
    theme: 'grid',
    headStyles: {
      fillColor: [11, 81, 55],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [23, 32, 51],
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 26, halign: 'center' },
      2: { cellWidth: 32, halign: 'left' },
      3: { cellWidth: 'auto', halign: 'left' },
      4: { cellWidth: 28, halign: 'center' },
      5: { cellWidth: 30, halign: 'right' },
    },
  });

  // Tanda Tangan
  let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : startY + 60;
  if (finalY > pageHeight - 45) {
    doc.addPage('a4', 'portrait');
    finalY = 18;
  }

  const signXLeft = 25;
  const signXRight = pageWidth - 65;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Mengetahui,', signXLeft, finalY);
  doc.text('Ketua Takmir Masjid', signXLeft, finalY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text(mosque?.takmir_leader || '...........................................', signXLeft, finalY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Bendahara Masjid,', signXRight, finalY);
  doc.text('Pencatat Kas', signXRight, finalY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text('...........................................', signXRight, finalY + 24);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`IMARUNA — Rekapitulasi Kas Masuk Masjid`, 14, pageHeight - 6);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  return doc;
}

/**
 * 3. LAPORAN REKAPITULASI KAS KELUAR (A4 Portrait)
 */
export function generateCashExpenseReportPdf(
  records: FinanceRecord[],
  mosque: Mosque | null,
  periodLabel: string
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const startY = 16;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(185, 28, 28); // Deep Red
  const mosqueName = (mosque?.name || 'MASJID').toUpperCase();
  doc.text(mosqueName, pageWidth / 2, startY, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(23, 32, 51);
  doc.text('LAPORAN REKAPITULASI KAS KELUAR (PENGELUARAN)', pageWidth / 2, startY + 6, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode Laporan: ${periodLabel}`, pageWidth / 2, startY + 11, { align: 'center' });

  doc.setDrawColor(185, 28, 28);
  doc.setLineWidth(0.5);
  doc.line(14, startY + 14, pageWidth - 14, startY + 14);

  const expenseRecords = records.filter((r) => r.type === 'expense');
  const totalExpense = expenseRecords.reduce((sum, r) => sum + r.amount, 0);

  const tableBody = expenseRecords.map((r, idx) => [
    String(idx + 1),
    formatDateID(r.date),
    r.category,
    r.description || '-',
    r.receipt_number || '-',
    formatCurrencyIDR(r.amount),
  ]);

  tableBody.push([
    { content: 'TOTAL KAS KELUAR', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold', fillColor: [254, 242, 242] } },
    { content: formatCurrencyIDR(totalExpense), styles: { halign: 'right', fontStyle: 'bold', fillColor: [254, 242, 242], textColor: [185, 28, 28] } },
  ] as unknown as string[]);

  autoTable(doc, {
    startY: startY + 18,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Kategori', 'Deskripsi Transaksi', 'No. Bukti', 'Nominal (Rp)']],
    body: tableBody.length > 1 ? tableBody : [['-', '-', 'Belum ada transaksi pengeluaran pada periode ini', '-', '-', 'Rp 0']],
    theme: 'grid',
    headStyles: {
      fillColor: [185, 28, 28],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [23, 32, 51],
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: {
      fillColor: [254, 252, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 26, halign: 'center' },
      2: { cellWidth: 32, halign: 'left' },
      3: { cellWidth: 'auto', halign: 'left' },
      4: { cellWidth: 28, halign: 'center' },
      5: { cellWidth: 30, halign: 'right' },
    },
  });

  // Tanda Tangan
  let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : startY + 60;
  if (finalY > pageHeight - 45) {
    doc.addPage('a4', 'portrait');
    finalY = 18;
  }

  const signXLeft = 25;
  const signXRight = pageWidth - 65;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Mengetahui,', signXLeft, finalY);
  doc.text('Ketua Takmir Masjid', signXLeft, finalY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text(mosque?.takmir_leader || '...........................................', signXLeft, finalY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Bendahara Masjid,', signXRight, finalY);
  doc.text('Pencatat Kas', signXRight, finalY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text('...........................................', signXRight, finalY + 24);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`IMARUNA — Rekapitulasi Kas Keluar Masjid`, 14, pageHeight - 6);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  return doc;
}

/**
 * 4. LAPORAN GABUNGAN ARUS KAS & KEUANGAN MASJID (A4 Portrait)
 */
export function generateCombinedFinanceReportPdf(
  incomeRecords: FinanceRecord[],
  expenseRecords: FinanceRecord[],
  summary: { total_income: number; total_expense: number; balance: number },
  mosque: Mosque | null,
  periodLabel: string
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const startY = 16;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(11, 81, 55);
  const mosqueName = (mosque?.name || 'MASJID').toUpperCase();
  doc.text(mosqueName, pageWidth / 2, startY, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(23, 32, 51);
  doc.text('LAPORAN KEUANGAN & BUKU KAS MASJID', pageWidth / 2, startY + 6, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode Laporan: ${periodLabel}`, pageWidth / 2, startY + 11, { align: 'center' });

  doc.setDrawColor(11, 81, 55);
  doc.setLineWidth(0.6);
  doc.line(14, startY + 14, pageWidth - 14, startY + 14);

  // Ringkasan Keuangan Box (3 Kolom: Pemasukan, Pengeluaran, Saldo Kas)
  const boxY = startY + 18;
  const colWidth = (pageWidth - 28 - 8) / 3;

  // Box 1: Pemasukan
  doc.setDrawColor(209, 231, 221);
  doc.setFillColor(232, 244, 237);
  doc.roundedRect(14, boxY, colWidth, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(11, 81, 55);
  doc.text('TOTAL PEMASUKAN', 18, boxY + 5.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(formatCurrencyIDR(summary.total_income), 18, boxY + 13);

  // Box 2: Pengeluaran
  const col2X = 14 + colWidth + 4;
  doc.setDrawColor(248, 215, 218);
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(col2X, boxY, colWidth, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(185, 28, 28);
  doc.text('TOTAL PENGELUARAN', col2X + 4, boxY + 5.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(formatCurrencyIDR(summary.total_expense), col2X + 4, boxY + 13);

  // Box 3: Saldo Akhir
  const col3X = col2X + colWidth + 4;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(col3X, boxY, colWidth, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('SALDO KAS AKHIR', col3X + 4, boxY + 5.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(summary.balance >= 0 ? 15 : 185, summary.balance >= 0 ? 107 : 28, summary.balance >= 0 ? 72 : 28);
  doc.text(formatCurrencyIDR(summary.balance), col3X + 4, boxY + 13);

  // Section 1: Tabel Kas Masuk
  let currentY = boxY + 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 81, 55);
  doc.text('A. Rincian Kas Masuk (Pemasukan)', 14, currentY);

  const incomeBody = incomeRecords.map((r, idx) => [
    String(idx + 1),
    formatDateID(r.date),
    r.category,
    r.description || '-',
    r.receipt_number || '-',
    formatCurrencyIDR(r.amount),
  ]);

  incomeBody.push([
    { content: 'SUBTOTAL KAS MASUK', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold', fillColor: [232, 244, 237] } },
    { content: formatCurrencyIDR(summary.total_income), styles: { halign: 'right', fontStyle: 'bold', fillColor: [232, 244, 237], textColor: [11, 81, 55] } },
  ] as unknown as string[]);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Kategori', 'Deskripsi Transaksi', 'No. Bukti', 'Nominal (Rp)']],
    body: incomeBody.length > 1 ? incomeBody : [['-', '-', 'Belum ada transaksi masuk pada periode ini', '-', '-', 'Rp 0']],
    theme: 'grid',
    headStyles: {
      fillColor: [11, 81, 55],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [23, 32, 51],
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 26, halign: 'center' },
      2: { cellWidth: 32, halign: 'left' },
      3: { cellWidth: 'auto', halign: 'left' },
      4: { cellWidth: 28, halign: 'center' },
      5: { cellWidth: 30, halign: 'right' },
    },
  });

  // Section 2: Tabel Kas Keluar
  currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : currentY + 40;
  if (currentY > pageHeight - 50) {
    doc.addPage('a4', 'portrait');
    currentY = 16;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(185, 28, 28);
  doc.text('B. Rincian Kas Keluar (Pengeluaran)', 14, currentY);

  const expenseBody = expenseRecords.map((r, idx) => [
    String(idx + 1),
    formatDateID(r.date),
    r.category,
    r.description || '-',
    r.receipt_number || '-',
    formatCurrencyIDR(r.amount),
  ]);

  expenseBody.push([
    { content: 'SUBTOTAL KAS KELUAR', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold', fillColor: [254, 242, 242] } },
    { content: formatCurrencyIDR(summary.total_expense), styles: { halign: 'right', fontStyle: 'bold', fillColor: [254, 242, 242], textColor: [185, 28, 28] } },
  ] as unknown as string[]);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Kategori', 'Deskripsi Transaksi', 'No. Bukti', 'Nominal (Rp)']],
    body: expenseBody.length > 1 ? expenseBody : [['-', '-', 'Belum ada transaksi keluar pada periode ini', '-', '-', 'Rp 0']],
    theme: 'grid',
    headStyles: {
      fillColor: [185, 28, 28],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [23, 32, 51],
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: { fillColor: [254, 252, 252] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 26, halign: 'center' },
      2: { cellWidth: 32, halign: 'left' },
      3: { cellWidth: 'auto', halign: 'left' },
      4: { cellWidth: 28, halign: 'center' },
      5: { cellWidth: 30, halign: 'right' },
    },
  });

  // Tanda Tangan
  let finalSignY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : currentY + 40;
  if (finalSignY > pageHeight - 45) {
    doc.addPage('a4', 'portrait');
    finalSignY = 18;
  }

  const signXLeft = 25;
  const signXRight = pageWidth - 65;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Mengetahui,', signXLeft, finalSignY);
  doc.text('Ketua Takmir Masjid', signXLeft, finalSignY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text(mosque?.takmir_leader || '...........................................', signXLeft, finalSignY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Bendahara Masjid,', signXRight, finalSignY);
  doc.text('Pengelola Kas', signXRight, finalSignY + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 32, 51);
  doc.text('...........................................', signXRight, finalSignY + 24);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`IMARUNA — Laporan Keuangan & Buku Kas Masjid`, 14, pageHeight - 6);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  return doc;
}

/**
 * 3. LAPORAN REKAPITULASI ZAKAT FITRAH, MAL, FIDYAH & PENYALURAN (A4 Portrait)
 */
export function generateZakatReportPdf(
  records: ZakatRecord[],
  summary: ZakatSummaryStats,
  mosque: Mosque | null,
  options?: { periodLabel?: string },
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const mosqueName = (mosque?.name || 'MASJID').toUpperCase();
  const periodTitle = options?.periodLabel && options.periodLabel !== 'ALL'
    ? options.periodLabel
    : 'Semua Periode Zakat';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(11, 81, 55);
  doc.text(mosqueName, pageWidth / 2, 14, { align: 'center' });

  doc.setFontSize(11.5);
  doc.setTextColor(23, 32, 51);
  doc.text('LAPORAN UNIT PENGUMPUL ZAKAT (UPZ) & PENYALURAN MUSTAHIK', pageWidth / 2, 20, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Periode: ${periodTitle} • Dicetak pada ${formatDateID(new Date())}`, pageWidth / 2, 25, {
    align: 'center',
  });

  doc.setDrawColor(11, 81, 55);
  doc.setLineWidth(0.6);
  doc.line(14, 28.5, pageWidth - 14, 28.5);
  doc.setDrawColor(197, 161, 90);
  doc.setLineWidth(0.3);
  doc.line(14, 29.5, pageWidth - 14, 29.5);

  // Ringkasan KPI & Porsi Amil (12.5%) / Mustahik (87.5%)
  autoTable(doc, {
    startY: 34,
    margin: { left: 14, right: 14 },
    head: [['Indikator Utama Zakat', 'Nominal Uang (Rp)', 'Beras (Kg)', 'Keterangan']],
    body: [
      [
        'Total Penerimaan Terkumpul',
        formatCurrencyIDR(summary.totalCollectedIdr),
        `${summary.totalCollectedRiceKg.toFixed(1)} kg`,
        `${summary.muzakkiHouseholds} KK / ${summary.muzakkiSouls} Jiwa Muzakki`,
      ],
      [
        'Porsi Hak Mustahik (87,5% / 7 Asnaf)',
        formatCurrencyIDR(summary.mustahikShareIdr),
        `${summary.mustahikShareRiceKg.toFixed(1)} kg`,
        'Alokasi penyaluran utama kepada fakir, miskin & asnaf lainnya',
      ],
      [
        'Porsi Hak Amil (12,5% / 1/8)',
        formatCurrencyIDR(summary.amilShareIdr),
        `${summary.amilShareRiceKg.toFixed(1)} kg`,
        'Hak operasional pengurus amil zakat',
      ],
      [
        'Total Penyaluran Terealisasi',
        formatCurrencyIDR(summary.totalDistributedIdr),
        `${summary.totalDistributedRiceKg.toFixed(1)} kg`,
        `${summary.mustahikRecipients} Transaksi / ${summary.mustahikSouls} Jiwa Mustahik`,
      ],
      [
        'Sisa Saldo Siap Salur',
        formatCurrencyIDR(summary.balanceIdr),
        `${summary.balanceRiceKg.toFixed(1)} kg`,
        `Estimasi kemasan: ${summary.ricePacks25Kg} x 2,5kg atau ${summary.ricePacks5Kg} x 5kg`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [11, 81, 55],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [23, 32, 51],
    },
    columnStyles: {
      1: { halign: 'right', fontStyle: 'bold' },
      2: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const collectionRows = records.filter((r) => r.record_kind === 'COLLECTION');
  const distributionRows = records.filter((r) => r.record_kind === 'DISTRIBUTION');

  let currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : 95;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 81, 55);
  doc.text('A. Rincian Penerimaan Zakat (Muzakki)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Muzakki', 'Jiwa', 'Jenis', 'Uang (Rp)', 'Beras (Kg)', 'Amil']],
    body:
      collectionRows.length > 0
        ? collectionRows.map((r, i) => [
            String(i + 1),
            formatDateID(r.transaction_date),
            r.person_name,
            String(r.family_members),
            r.zakat_type,
            formatCurrencyIDR(r.amount_idr),
            `${r.rice_kg.toFixed(1)} kg`,
            r.officer_name || '-',
          ])
        : [['-', '-', 'Belum ada data penerimaan zakat pada periode ini', '-', '-', 'Rp 0', '0 kg', '-']],
    theme: 'grid',
    headStyles: { fillColor: [11, 81, 55], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [23, 32, 51] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      3: { cellWidth: 11, halign: 'center' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
  });

  currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : currentY + 40;
  if (currentY > pageHeight - 50) {
    doc.addPage('a4', 'portrait');
    currentY = 16;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(180, 83, 9);
  doc.text('B. Rincian Penyaluran Zakat (Mustahik 8 Asnaf)', 14, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: 14, right: 14, bottom: 25 },
    head: [['No', 'Tanggal', 'Mustahik', 'Asnaf', 'Sumber', 'Uang (Rp)', 'Beras (Kg)', 'Status']],
    body:
      distributionRows.length > 0
        ? distributionRows.map((r, i) => [
            String(i + 1),
            formatDateID(r.transaction_date),
            r.person_name,
            r.asnaf_category || '-',
            r.zakat_type,
            formatCurrencyIDR(r.amount_idr),
            `${r.rice_kg.toFixed(1)} kg`,
            r.distribution_status,
          ])
        : [['-', '-', 'Belum ada data penyaluran mustahik pada periode ini', '-', '-', 'Rp 0', '0 kg', '-']],
    theme: 'grid',
    headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [23, 32, 51] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('IMARUNA — Laporan Pengelolaan Zakat Masjid', 14, pageHeight - 6);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 14, pageHeight - 6, { align: 'right' });
  }

  return doc;
}
