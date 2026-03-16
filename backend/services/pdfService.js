const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");
const fs = require("fs-extra");
const path = require("path");
const { app } = require("electron");
const db = require("../database/db");

// Helper untuk format mata uang
function formatCurrency(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

// Helper untuk format tanggal Indonesia
function formatDate(dateStr) {
  if (!dateStr) return "-";
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const date = new Date(dateStr);
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Helper untuk terbilang
function terbilang(num) {
  const satuan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  if (num < 12) return satuan[num];
  if (num < 20) return satuan[num - 10] + " belas";
  if (num < 100) return satuan[Math.floor(num / 10)] + " puluh" + (num % 10 ? " " + satuan[num % 10] : "");
  if (num < 200) return "seratus" + (num % 100 ? " " + terbilang(num % 100) : "");
  if (num < 1000) return satuan[Math.floor(num / 100)] + " ratus" + (num % 100 ? " " + terbilang(num % 100) : "");
  if (num < 2000) return "seribu" + (num % 1000 ? " " + terbilang(num % 1000) : "");
  if (num < 1000000) return terbilang(Math.floor(num / 1000)) + " ribu" + (num % 1000 ? " " + terbilang(num % 1000) : "");
  if (num < 1000000000) return terbilang(Math.floor(num / 1000000)) + " juta" + (num % 1000000 ? " " + terbilang(num % 1000000) : "");
  if (num < 1000000000000) return terbilang(Math.floor(num / 1000000000)) + " miliar" + (num % 1000000000 ? " " + terbilang(num % 1000000000) : "");
  return terbilang(Math.floor(num / 1000000000000)) + " triliun" + (num % 1000000000000 ? " " + terbilang(num % 1000000000000) : "");
}

function wrapText(text, maxWidth, fontSize, font) {
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    
    if (width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

async function generateSppReport(sppId) {
  const spp = db.prepare(`SELECT * FROM spp WHERE id=?`).get(sppId);
  const kwitansi = db.prepare(`SELECT * FROM kwitansi WHERE spp_id=?`).all(sppId);
  const lampiran = db.prepare(`
    SELECT l.*, k.nomor_kwitansi FROM lampiran l
    JOIN kwitansi k ON l.kwitansi_id = k.id
    WHERE k.spp_id=?
  `).all(sppId);

  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 50;
  const contentWidth = pageWidth - (margin * 2);

  // Colors
  const black = rgb(0, 0, 0);
  const gray = rgb(0.4, 0.4, 0.4);
  const darkBlue = rgb(0.1, 0.2, 0.4);

  /* ========== PAGE 1: COVER / HEADER ========== */
  const page1 = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  // KOP SURAT
  page1.drawText("PEMERINTAH KABUPATEN MALANG", {
    x: margin,
    y: y,
    size: 11,
    font: fontBold,
    color: darkBlue,
  });
  y -= 18;

  page1.drawText("PEMERINTAH DESA SUMBERMANJING KULON", {
    x: margin,
    y: y,
    size: 14,
    font: fontBold,
    color: darkBlue,
  });
  y -= 18;

  page1.drawText("Alamat: Jl. Ahmad Yani No.24, Dusun Kerajan, Sumbermanjing Kulon, Kec. Pagak, Kabupaten Malang, Jawa Timur 65168", {
    x: margin,
    y: y,
    size: 9,
    font: fontRegular,
    color: gray,
  });
  y -= 25;

  // Garis bawah kop
  page1.drawLine({
    start: { x: margin, y: y },
    end: { x: pageWidth - margin, y: y },
    thickness: 2,
    color: darkBlue,
  });
  y -= 5;
  page1.drawLine({
    start: { x: margin, y: y },
    end: { x: pageWidth - margin, y: y },
    thickness: 0.5,
    color: darkBlue,
  });
  y -= 30;

  // JUDUL DOKUMEN
  const title = "SURAT PERMINTAAN PEMBAYARAN (SPP)";
  const titleWidth = fontBold.widthOfTextAtSize(title, 14);
  page1.drawText(title, {
    x: (pageWidth - titleWidth) / 2,
    y: y,
    size: 14,
    font: fontBold,
    color: black,
  });
  y -= 18;

  const subtitle = `Nomor: ${spp.nomor_spp}`;
  const subtitleWidth = fontRegular.widthOfTextAtSize(subtitle, 11);
  page1.drawText(subtitle, {
    x: (pageWidth - subtitleWidth) / 2,
    y: y,
    size: 11,
    font: fontRegular,
    color: black,
  });
  y -= 40;

  // DATA SPP - Table style
  const labelX = margin;
  const colonX = margin + 120;
  const valueX = margin + 130;
  const rowHeight = 22;

  const sppData = [
    { label: "Tahun Anggaran", value: spp.tahun_anggaran },
    { label: "Bidang", value: spp.bidang },
    { label: "Sub Bidang", value: spp.sub_bidang || "-" },
    { label: "Kegiatan", value: spp.kegiatan },
    { label: "Pelaksana Kegiatan", value: spp.pelaksana_kegiatan || "-" },
    { label: "Tanggal SPP", value: formatDate(spp.tanggal_spp) },
    { label: "Jumlah Diminta", value: formatCurrency(spp.jumlah_diminta) },
  ];

  if (spp.keperluan) {
    sppData.push({ label: "Keperluan", value: spp.keperluan });
  }

  for (const item of sppData) {
    page1.drawText(item.label, { x: labelX, y, size: 10, font: fontRegular, color: black });
    page1.drawText(":", { x: colonX, y, size: 10, font: fontRegular, color: black });
    
    // Wrap long values
    const lines = wrapText(item.value, contentWidth - 140, 10, fontRegular);
    for (let i = 0; i < lines.length; i++) {
      page1.drawText(lines[i], { x: valueX, y: y - (i * 14), size: 10, font: fontRegular, color: black });
    }
    y -= rowHeight + ((lines.length - 1) * 14);

    // Add terbilang below Jumlah Diminta
    if (item.label === "Jumlah Diminta") {
      const terbilangText = `(${terbilang(spp.jumlah_diminta)} rupiah)`;
      const terbilangLines = wrapText(terbilangText, contentWidth - 140, 9, fontItalic);
      
      for (let i = 0; i < terbilangLines.length; i++) {
        page1.drawText(terbilangLines[i], { 
          x: valueX, 
          y: y + 8 - (i * 12), // Adjust gap slightly up since we already subtracted rowHeight
          size: 9, 
          font: fontItalic, 
          color: gray 
        });
      }
      y -= (terbilangLines.length * 12) + 4; // Add extra space after terbilang
    }
  }

  y -= 20;

  /* ========== DAFTAR KWITANSI ========== */
  page1.drawText("DAFTAR KWITANSI", {
    x: margin,
    y: y,
    size: 12,
    font: fontBold,
    color: darkBlue,
  });
  y -= 5;

  // Garis bawah judul
  page1.drawLine({
    start: { x: margin, y: y },
    end: { x: pageWidth - margin, y: y },
    thickness: 1,
    color: darkBlue,
  });
  y -= 20;

  if (kwitansi.length === 0) {
    page1.drawText("Tidak ada kwitansi terkait.", {
      x: margin,
      y: y,
      size: 10,
      font: fontRegular,
      color: gray,
    });
    y -= 20;
  } else {
    // Table header
    const colNo = margin;
    const colNomor = margin + 20;
    const colUraian = margin + 95;
    const colSumber = margin + 215;
    const colTotal = margin + 280;
    const colPajak = margin + 360;
    const colNetto = margin + 440;

    page1.drawText("No", { x: colNo, y, size: 9, font: fontBold, color: black });
    page1.drawText("Nomor Kwitansi", { x: colNomor, y, size: 9, font: fontBold, color: black });
    page1.drawText("Uraian", { x: colUraian, y, size: 9, font: fontBold, color: black });
    page1.drawText("Sumber", { x: colSumber, y, size: 9, font: fontBold, color: black });
    page1.drawText("Jumlah", { x: colTotal, y, size: 9, font: fontBold, color: black });
    page1.drawText("Pot. Pajak", { x: colPajak, y, size: 9, font: fontBold, color: black });
    page1.drawText("Netto", { x: colNetto, y, size: 9, font: fontBold, color: black });
    y -= 5;

    page1.drawLine({
      start: { x: margin, y: y },
      end: { x: pageWidth - margin, y: y },
      thickness: 0.5,
      color: gray,
    });
    y -= 15;

    let totalBruto = 0;
    let totalPajak = 0;
    kwitansi.forEach((k, i) => {
      page1.drawText(String(i + 1), { x: colNo, y, size: 9, font: fontRegular, color: black });
      page1.drawText(k.nomor_kwitansi || "-", { x: colNomor, y, size: 9, font: fontRegular, color: black });
      
      // Truncate uraian if too long
      let uraian = k.uraian || "-";
      if (uraian.length > 20) uraian = uraian.substring(0, 17) + "...";
      page1.drawText(uraian, { x: colUraian, y, size: 9, font: fontRegular, color: black });
      
      page1.drawText(k.sumber_dana || "-", { x: colSumber, y, size: 9, font: fontRegular, color: black });
      page1.drawText(formatCurrency(k.total), { x: colTotal, y, size: 9, font: fontRegular, color: black });
      
      const pajak = k.potongan_pajak || 0;
      page1.drawText(pajak > 0 ? `-${formatCurrency(pajak)}` : "-", { x: colPajak, y, size: 9, font: fontRegular, color: pajak > 0 ? rgb(0.78, 0.16, 0.16) : gray });
      
      const netto = k.total - pajak;
      page1.drawText(formatCurrency(netto), { x: colNetto, y, size: 9, font: fontRegular, color: black });
      
      totalBruto += k.total;
      totalPajak += pajak;
      y -= 18;

      // Check page break
      if (y < 150) {
        // Would need to add new page logic here for many kwitansi
      }
    });

    // Total row
    page1.drawLine({
      start: { x: margin, y: y + 5 },
      end: { x: pageWidth - margin, y: y + 5 },
      thickness: 0.5,
      color: gray,
    });
    y -= 5;
    page1.drawText("TOTAL", { x: colSumber, y, size: 10, font: fontBold, color: black });
    page1.drawText(formatCurrency(totalBruto), { x: colTotal, y, size: 10, font: fontBold, color: black });
    page1.drawText(`-${formatCurrency(totalPajak)}`, { x: colPajak, y, size: 10, font: fontBold, color: rgb(0.78, 0.16, 0.16) });
    page1.drawText(formatCurrency(totalBruto - totalPajak), { x: colNetto, y, size: 10, font: fontBold, color: black });
    y -= 30;
  }

  /* ========== TANDA TANGAN ========== */
  y = Math.min(y, 200); // Ensure we have space

  const signDateText = `.................., ${formatDate(new Date().toISOString())}`;
  page1.drawText(signDateText, {
    x: pageWidth - margin - 200,
    y: y,
    size: 10,
    font: fontRegular,
    color: black,
  });
  y -= 20;

  page1.drawText("Kepala Desa,", {
    x: pageWidth - margin - 200,
    y: y,
    size: 10,
    font: fontRegular,
    color: black,
  });
  y -= 60;

  page1.drawText("_________________________", {
    x: pageWidth - margin - 200,
    y: y,
    size: 10,
    font: fontRegular,
    color: black,
  });
  y -= 12;

  page1.drawText("NIP. .......................", {
    x: pageWidth - margin - 200,
    y: y,
    size: 9,
    font: fontRegular,
    color: gray,
  });

  /* ========== HALAMAN LAMPIRAN ========== */
  for (const l of lampiran) {
    if (!l.file_path || !fs.existsSync(l.file_path)) continue;

    try {
      const imgBytes = fs.readFileSync(l.file_path);
      let img;
      
      const ext = path.extname(l.file_path).toLowerCase();
      if (ext === ".png") {
        img = await pdfDoc.embedPng(imgBytes);
      } else {
        img = await pdfDoc.embedJpg(imgBytes);
      }

      const imgPage = pdfDoc.addPage([pageWidth, pageHeight]);
      let imgY = pageHeight - margin;

      // Header lampiran
      imgPage.drawText("LAMPIRAN", {
        x: margin,
        y: imgY,
        size: 12,
        font: fontBold,
        color: darkBlue,
      });
      imgY -= 20;

      imgPage.drawText(`Jenis: ${l.jenis_lampiran}`, {
        x: margin,
        y: imgY,
        size: 10,
        font: fontRegular,
        color: black,
      });
      imgY -= 15;

      if (l.nomor_kwitansi) {
        imgPage.drawText(`Kwitansi: ${l.nomor_kwitansi}`, {
          x: margin,
          y: imgY,
          size: 10,
          font: fontRegular,
          color: gray,
        });
      }
      imgY -= 25;

      // Garis pemisah
      imgPage.drawLine({
        start: { x: margin, y: imgY },
        end: { x: pageWidth - margin, y: imgY },
        thickness: 0.5,
        color: gray,
      });
      imgY -= 20;

      // Calculate image dimensions to fit page
      const maxImgWidth = contentWidth;
      const maxImgHeight = imgY - margin - 50;
      
      const imgDims = img.scale(1);
      let scale = Math.min(maxImgWidth / imgDims.width, maxImgHeight / imgDims.height, 1);
      
      const scaledWidth = imgDims.width * scale;
      const scaledHeight = imgDims.height * scale;
      const imgX = (pageWidth - scaledWidth) / 2;

      imgPage.drawImage(img, {
        x: imgX,
        y: imgY - scaledHeight,
        width: scaledWidth,
        height: scaledHeight,
      });

    } catch (err) {
      console.error("Failed to embed image:", l.file_path, err);
    }
  }

  /* ========== SAVE PDF ========== */
  const outputDir = path.join(app.getPath("documents"), "SPPDesa", "laporan");
  fs.ensureDirSync(outputDir); // Create folder if not exists
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outputPath = path.join(outputDir, `Laporan_SPP_${spp.nomor_spp.replace(/[/\\]/g, "-")}_${timestamp}.pdf`);

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);

  return outputPath;
}

module.exports = { generateSppReport };
