"use client";

import { jsPDF } from "jspdf";
import { Invoice, StudentApplication } from "./types";
import { formatBDT, formatDate } from "./utils";
import {
  amountToBdtWords,
  applyBUBTLetterheadTemplate,
  drawQrMatrixOnPdf,
  drawTranslucentCard,
  toTimesSafeText,
} from "./letterheadPdfUtils";

/**
 * Builds the official BUBT TAFE Money Receipt & Admission Invoice PDF document
 * on top of the institutional A4 letterhead template using Times New Roman.
 */
export function buildInvoicePdfDoc(invoice: Invoice, studentApp?: StudentApplication): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const rightX = pageWidth - marginX;

  applyBUBTLetterheadTemplate(doc);

  // Document Title Strip (positioned cleanly below the letterhead header divider)
  doc.setFont("times", "bold");
  doc.setFontSize(15);
  doc.setTextColor(0, 43, 73);
  doc.text("OFFICIAL MONEY RECEIPT & ADMISSION INVOICE", pageWidth / 2, 46.5, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Issued by the Office of Technical and Further Education (BUBT TAFE)", pageWidth / 2, 51.5, {
    align: "center",
  });

  doc.setDrawColor(0, 43, 73);
  doc.setLineWidth(0.55);
  doc.line(marginX, 54.2, rightX, 54.2);

  // Unique Invoice Reference & Status Bar (Invoice No. only, no separate receipt serial)
  const metaBarY = 57.5;
  const metaBarH = 10.5;
  drawTranslucentCard(doc, marginX, metaBarY, contentWidth, metaBarH, [248, 250, 252], [148, 163, 184], 0.85);
  doc.setFillColor(0, 43, 73);
  doc.rect(marginX, metaBarY, 1.4, metaBarH, "F");

  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text("INVOICE NO:", marginX + 4.5, metaBarY + 6.7);

  doc.setFont("times", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(153, 27, 27);
  doc.text(toTimesSafeText(invoice.invoiceNumber), marginX + 27, metaBarY + 6.7);

  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text("DATE OF ISSUE:", marginX + 86, metaBarY + 6.7);

  doc.setTextColor(15, 23, 42);
  doc.text(toTimesSafeText(formatDate(invoice.issuedAt)), marginX + 114.5, metaBarY + 6.7);

  const statusLabel =
    invoice.status === "PAID"
      ? "PAID IN FULL"
      : invoice.status === "PARTIAL"
      ? "PARTIALLY PAID"
      : "UNPAID";
  const statusRgb: [number, number, number] =
    invoice.status === "PAID" ? [21, 128, 61] : invoice.status === "PARTIAL" ? [180, 83, 9] : [185, 28, 28];

  const badgeW = 31;
  const badgeH = 6.2;
  const badgeX = rightX - badgeW - 3.5;
  const badgeY = metaBarY + 2.15;
  doc.setFillColor(240, 253, 244);
  if (invoice.status !== "PAID") {
    doc.setFillColor(254, 242, 242);
  }
  doc.setDrawColor(statusRgb[0], statusRgb[1], statusRgb[2]);
  doc.setLineWidth(0.35);
  doc.rect(badgeX, badgeY, badgeW, badgeH, "FD");
  doc.setFont("times", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(statusRgb[0], statusRgb[1], statusRgb[2]);
  doc.text(statusLabel, badgeX + badgeW / 2, badgeY + 4.3, { align: "center" });

  // Two-Column Candidate & Billing Particulars
  const cardsY = 72;
  const cardGap = 5;
  const cardW = (contentWidth - cardGap) / 2;
  const cardH = 42;

  drawTranslucentCard(doc, marginX, cardsY, cardW, cardH, [255, 255, 255], [203, 213, 225], 0.74);
  drawTranslucentCard(doc, marginX + cardW + cardGap, cardsY, cardW, cardH, [255, 255, 255], [203, 213, 225], 0.74);

  // Left card heading
  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(0, 43, 73);
  doc.text("CANDIDATE / STUDENT PARTICULARS", marginX + 4, cardsY + 6);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.line(marginX + 4, cardsY + 8, marginX + cardW - 4, cardsY + 8);

  const leftRows: Array<[string, string, boolean?]> = [
    ["Student Name:", invoice.studentName, true],
    ["BUBT Student ID:", invoice.bubtStudentId || "External Applicant"],
    ["Mobile Number:", invoice.studentPhone || "N/A"],
    ["Email Address:", invoice.studentEmail || "N/A"],
    ["Mailing Address:", studentApp?.address || "Dhaka, Bangladesh"],
  ];
  leftRows.forEach(([label, val, boldVal], idx) => {
    const ry = cardsY + 13.5 + idx * 5.8;
    doc.setFont("times", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(label, marginX + 4, ry);

    doc.setFont("times", boldVal ? "bold" : "normal");
    doc.setTextColor(15, 23, 42);
    const clipped = doc.splitTextToSize(toTimesSafeText(val), cardW - 35)[0] || "";
    doc.text(clipped, marginX + 32, ry);
  });

  // Right card heading
  const rightCardX = marginX + cardW + cardGap;
  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(0, 43, 73);
  doc.text("PAYMENT & BILLING PARTICULARS", rightCardX + 4, cardsY + 6);
  doc.line(rightCardX + 4, cardsY + 8, rightCardX + cardW - 4, cardsY + 8);

  const rightRows: Array<[string, string, boolean?]> = [
    ["Invoice Number:", invoice.invoiceNumber, true],
    ["Payment Mode:", invoice.paymentMethod || "CASH"],
    ["Transaction Ref:", invoice.transactionId || "N/A (Office Counter)"],
    ["Batch Schedule:", studentApp?.preferredBatch || "Scheduled Cohort"],
    ["Issued By:", invoice.issuedBy || "Accounts Counter, Room 703"],
  ];
  rightRows.forEach(([label, val, boldVal], idx) => {
    const ry = cardsY + 13.5 + idx * 5.8;
    doc.setFont("times", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(label, rightCardX + 4, ry);

    doc.setFont("times", boldVal ? "bold" : "normal");
    doc.setTextColor(15, 23, 42);
    const clipped = doc.splitTextToSize(toTimesSafeText(val), cardW - 34)[0] || "";
    doc.text(clipped, rightCardX + 31, ry);
  });

  // Program Fee Breakdown Table
  const tableTitleY = 122;
  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(0, 43, 73);
  doc.text("PROGRAM FEE BREAKDOWN", marginX, tableTitleY);
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, tableTitleY + 1.8, rightX, tableTitleY + 1.8);

  const tblHeaderY = tableTitleY + 4;
  const tblHeaderH = 8;
  doc.setFillColor(0, 43, 73);
  doc.rect(marginX, tblHeaderY, contentWidth, tblHeaderH, "F");

  doc.setFont("times", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("SL", marginX + 5.5, tblHeaderY + 5.3, { align: "center" });
  doc.text("Program Title & Academic Particulars", marginX + 14, tblHeaderY + 5.3);
  doc.text("Schedule / Duration", marginX + 116, tblHeaderY + 5.3);
  doc.text("Fee (BDT)", rightX - 4, tblHeaderY + 5.3, { align: "right" });

  const tblBodyY = tblHeaderY + tblHeaderH;
  const tblBodyH = 18;
  drawTranslucentCard(doc, marginX, tblBodyY, contentWidth, tblBodyH, [255, 255, 255], [203, 213, 225], 0.78);
  // Column dividers
  doc.line(marginX + 11, tblBodyY, marginX + 11, tblBodyY + tblBodyH);
  doc.line(marginX + 113, tblBodyY, marginX + 113, tblBodyY + tblBodyH);
  doc.line(rightX - 33, tblBodyY, rightX - 33, tblBodyY + tblBodyH);

  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("01", marginX + 5.5, tblBodyY + 7.5, { align: "center" });

  const courseTitle = toTimesSafeText(`[${invoice.courseCode}] ${invoice.courseName}`);
  const wrappedTitle = doc.splitTextToSize(courseTitle, 95);
  doc.text(wrappedTitle.slice(0, 2), marginX + 14, wrappedTitle.length > 1 ? tblBodyY + 5.5 : tblBodyY + 7);

  doc.setFont("times", "italic");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    "Vocational & Academic Training Program | Office Registration",
    marginX + 14,
    wrappedTitle.length > 1 ? tblBodyY + 14.6 : tblBodyY + 12.6
  );

  doc.setFont("times", "normal");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  const scheduleStr = toTimesSafeText(studentApp?.preferredBatch || "Scheduled Batch");
  doc.text(doc.splitTextToSize(scheduleStr, 34)[0] || scheduleStr, marginX + 116, tblBodyY + 7);
  doc.setFont("times", "italic");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Room 703, Building 05", marginX + 116, tblBodyY + 12.2);

  doc.setFont("times", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(toTimesSafeText(formatBDT(invoice.courseFee)), rightX - 4, tblBodyY + 7.5, { align: "right" });

  // Amount in Words + QR (Left) and Fee Summary Ledger (Right)
  const summaryY = tblBodyY + tblBodyH + 7;
  const qrCardW = 94;
  const ledgerW = contentWidth - qrCardW - 5;
  const summaryH = 38;

  drawTranslucentCard(doc, marginX, summaryY, qrCardW, summaryH, [248, 250, 252], [203, 213, 225], 0.8);

  const verifyUrl = `https://tafe.bubt.edu.bd/verify?invoice=${encodeURIComponent(invoice.invoiceNumber)}`;
  drawQrMatrixOnPdf(doc, verifyUrl, marginX + 4, summaryY + 5, 22, [0, 43, 73]);

  doc.setFont("times", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text("Amount Paid (in words):", marginX + 29, summaryY + 9);

  doc.setFont("times", "italic");
  doc.setFontSize(8.6);
  doc.setTextColor(30, 41, 59);
  const wordsLines = doc.splitTextToSize(amountToBdtWords(invoice.paidAmount), qrCardW - 33);
  doc.text(wordsLines, marginX + 29, summaryY + 13.8);

  doc.setFont("times", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Verification Ref: SHA256-${toTimesSafeText(invoice.invoiceNumber)}`,
    marginX + 29,
    summaryY + 26.5
  );
  doc.setFont("times", "italic");
  doc.text("Scan QR code or verify via tafe.bubt.edu.bd", marginX + 29, summaryY + 31.2);

  // Right Ledger Box
  const ledgerX = marginX + qrCardW + 5;
  drawTranslucentCard(doc, ledgerX, summaryY, ledgerW, summaryH, [255, 255, 255], [148, 163, 184], 0.84);

  const ledgerRows: Array<{ label: string; value: string; bold?: boolean; bg?: boolean; color?: [number, number, number] }> = [
    { label: "Gross Program Fee", value: formatBDT(invoice.courseFee) },
    { label: "Waiver / Discount", value: `- ${formatBDT(invoice.discount)}`, color: [185, 28, 28] },
    { label: "Net Payable Amount", value: formatBDT(invoice.netPayable), bold: true },
    { label: "Total Paid (Received)", value: formatBDT(invoice.paidAmount), bold: true, bg: true, color: [21, 128, 61] },
    {
      label: "Balance Due",
      value: formatBDT(invoice.dueAmount),
      bold: true,
      color: invoice.dueAmount > 0 ? [185, 28, 28] : [15, 23, 42],
    },
  ];

  const rowH = summaryH / ledgerRows.length;
  ledgerRows.forEach((row, idx) => {
    const ry = summaryY + idx * rowH;
    if (row.bg) {
      doc.setFillColor(240, 253, 244);
      doc.rect(ledgerX + 0.2, ry + 0.2, ledgerW - 0.4, rowH - 0.4, "F");
    }
    if (idx > 0) {
      doc.setDrawColor(row.bg || idx === 4 ? 0 : 226, row.bg || idx === 4 ? 43 : 232, row.bg || idx === 4 ? 73 : 240);
      doc.setLineWidth(row.bg || idx === 4 ? 0.35 : 0.2);
      doc.line(ledgerX, ry, ledgerX + ledgerW, ry);
    }

    const colRgb = row.color || [15, 23, 42];
    doc.setFont("times", row.bold ? "bold" : "normal");
    doc.setFontSize(9);
    doc.setTextColor(colRgb[0], colRgb[1], colRgb[2]);
    doc.text(row.label, ledgerX + 3.5, ry + 5.1);
    doc.text(toTimesSafeText(row.value), ledgerX + ledgerW - 3.5, ry + 5.1, { align: "right" });
  });

  // Terms & Institutional Notes Box
  const termsY = summaryY + summaryH + 7;
  const termsH = 26;
  drawTranslucentCard(doc, marginX, termsY, contentWidth, termsH, [248, 250, 252], [203, 213, 225], 0.8);

  doc.setFont("times", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(0, 43, 73);
  doc.text("Terms & Institutional Notes:", marginX + 4, termsY + 5.8);

  doc.setFont("times", "normal");
  doc.setFontSize(8.4);
  doc.setTextColor(51, 65, 85);
  doc.text(
    "1. Tuition and registration fees once deposited are non-refundable and non-transferable after batch commencement.",
    marginX + 4,
    termsY + 11.2
  );
  doc.text(
    "2. Minimum 80% class attendance and completion of scheduled assessments are mandatory for official BUBT TAFE certification.",
    marginX + 4,
    termsY + 16.2
  );
  doc.text(
    "3. Please preserve this Invoice for seat confirmation, ID card issuance, and final TRF / certificate collection at Room 703, Building 05.",
    marginX + 4,
    termsY + 21.2
  );

  // Signatures & Official Seal (Cleanly above letterhead footer at ~281mm)
  const sigY = 262;
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.35);
  doc.line(marginX + 4, sigY, marginX + 58, sigY);
  doc.line(rightX - 58, sigY, rightX - 4, sigY);

  // Subtle dashed Official Seal circle in the center
  doc.setDrawColor(148, 163, 184);
  doc.setLineDashPattern([1.2, 1.2], 0);
  doc.circle(pageWidth / 2, sigY - 5, 10.5, "S");
  doc.setLineDashPattern([], 0);
  doc.setFont("times", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text("OFFICIAL", pageWidth / 2, sigY - 7.5, { align: "center" });
  doc.text("BUBT TAFE", pageWidth / 2, sigY - 4.3, { align: "center" });
  doc.text("SEAL", pageWidth / 2, sigY - 1.1, { align: "center" });

  doc.setFont("times", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("Candidate / Student Signature", marginX + 31, sigY + 4.8, { align: "center" });
  doc.text("Authorized Officer", rightX - 31, sigY + 4.8, { align: "center" });

  doc.setFont("times", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("Received Copy & Accepted Rules", marginX + 31, sigY + 8.8, { align: "center" });
  doc.text("Accounts & Admission, BUBT TAFE", rightX - 31, sigY + 8.8, { align: "center" });

  return doc;
}

export function generateInvoicePDF(invoice: Invoice, studentApp?: StudentApplication) {
  const doc = buildInvoicePdfDoc(invoice, studentApp);
  doc.save(`BUBT_TAFE_Invoice_${invoice.invoiceNumber}.pdf`);
}

export function generateExecutiveReportPDF(stats: {
  totalStudents: number;
  totalAdmitted: number;
  totalRevenue: number;
  activeCourses: number;
  totalTasks: number;
  completedTasks: number;
  attendanceRate: number;
  date: string;
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  applyBUBTLetterheadTemplate(doc);

  doc.setFont("times", "bold");
  doc.setFontSize(15);
  doc.setTextColor(0, 43, 73);
  doc.text("EXECUTIVE MANAGEMENT SUMMARY REPORT", pageWidth / 2, 47, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Operations, Admissions & Intern Productivity Report (${toTimesSafeText(stats.date)})`, pageWidth / 2, 52.5, {
    align: "center",
  });

  doc.setDrawColor(0, 43, 73);
  doc.setLineWidth(0.5);
  doc.line(14, 55.5, pageWidth - 14, 55.5);

  doc.setTextColor(0, 43, 73);
  doc.setFontSize(11);
  doc.setFont("times", "bold");
  doc.text("KEY PERFORMANCE METRICS (KPIs)", 14, 65);

  const kpis = [
    { label: "Total Course Inquiries", val: String(stats.totalStudents) },
    { label: "Confirmed Admissions", val: String(stats.totalAdmitted) },
    { label: "Total Tuition Collected", val: formatBDT(stats.totalRevenue) },
    { label: "Active Running Batches", val: String(stats.activeCourses) },
    { label: "Intern Tasks Completed", val: `${stats.completedTasks} / ${stats.totalTasks}` },
    { label: "Intern Attendance Rate", val: `${stats.attendanceRate}%` },
  ];

  const startY = 71;
  kpis.forEach((kpi, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 14 : pageWidth / 2 + 4;
    const y = startY + row * 24;

    drawTranslucentCard(doc, x, y, pageWidth / 2 - 18, 19, [248, 250, 252], [203, 213, 225], 0.8);

    doc.setFontSize(8.8);
    doc.setFont("times", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 5, y + 6.5);

    doc.setFontSize(13);
    doc.setFont("times", "bold");
    doc.setTextColor(0, 43, 73);
    doc.text(toTimesSafeText(kpi.val), x + 5, y + 14.5);
  });

  doc.save(`BUBT_TAFE_Executive_Report_${stats.date}.pdf`);
}
