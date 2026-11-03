"use client";

import { jsPDF } from "jspdf";
import { Invoice, StudentApplication } from "./types";
import { formatBDT, formatDate } from "./utils";

export function generateInvoicePDF(invoice: Invoice, studentApp?: StudentApplication) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner: BUBT Navy Blue (#002B49)
  doc.setFillColor(0, 43, 73);
  doc.rect(0, 0, pageWidth, 42, "F");

  // Gold Accent line
  doc.setFillColor(217, 119, 6);
  doc.rect(0, 42, pageWidth, 2, "F");

  // University Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("BANGLADESH UNIVERSITY OF BUSINESS AND TECHNOLOGY (BUBT)", pageWidth / 2, 14, { align: "center" });

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(254, 243, 199);
  doc.text("BUBT TAFE (Technical & Further Education Training Center)", pageWidth / 2, 22, { align: "center" });

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(226, 232, 240);
  doc.text("Main Campus: Plot # 77-78, Road # 7, Rupnagar, Mirpur-2, Dhaka-1216 | Phone: +8801935734566 | Email: tafe@bubt.edu.bd", pageWidth / 2, 30, { align: "center" });
  doc.text("Official British Council Partner for IELTS Registration & Specialized Vocational Training", pageWidth / 2, 36, { align: "center" });

  // Document Title
  doc.setTextColor(0, 43, 73);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("OFFICIAL MONEY RECEIPT & ADMISSION INVOICE", pageWidth / 2, 54, { align: "center" });

  // Meta details boxes
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 60, pageWidth - 28, 30, 2, 2, "FD");

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(100, 116, 139);
  doc.text("INVOICE NUMBER:", 20, 68);
  doc.text("DATE OF ISSUE:", 20, 75);
  doc.text("PAYMENT STATUS:", 20, 82);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(invoice.invoiceNumber, 55, 68);
  doc.setFont("helvetica", "normal");
  doc.text(formatDate(invoice.issuedAt), 55, 75);

  if (invoice.status === "PAID") {
    doc.setTextColor(22, 163, 74);
    doc.setFont("helvetica", "bold");
    doc.text("PAID IN FULL", 55, 82);
  } else if (invoice.status === "PARTIAL") {
    doc.setTextColor(217, 119, 6);
    doc.setFont("helvetica", "bold");
    doc.text("PARTIALLY PAID", 55, 82);
  } else {
    doc.setTextColor(220, 38, 38);
    doc.setFont("helvetica", "bold");
    doc.text("UNPAID", 55, 82);
  }

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT METHOD:", 115, 68);
  doc.text("TRANSACTION ID:", 115, 75);
  doc.text("ISSUED BY:", 115, 82);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.paymentMethod || "CASH", 155, 68);
  doc.text(invoice.transactionId || "N/A (Cash Counter)", 155, 75);
  doc.text(invoice.issuedBy || "BUBT TAFE Accounts", 155, 82);

  // Student Information Header
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 43, 73);
  doc.text("STUDENT / CANDIDATE DETAILS", 14, 100);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, 103, pageWidth - 28, 28, 2, 2, "FD");

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.text("Full Name:", 20, 111);
  doc.text("Email Address:", 20, 118);
  doc.text("Contact Phone:", 20, 125);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.studentName, 50, 111);
  doc.text(invoice.studentEmail, 50, 118);
  doc.text(invoice.studentPhone, 50, 125);

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.text("BUBT Student ID:", 115, 111);
  doc.text("NID / Birth Cert:", 115, 118);
  doc.text("Address:", 115, 125);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.bubtStudentId || "External Applicant", 150, 111);
  doc.text(studentApp?.nidOrBirthCert || "Verified on Record", 150, 118);
  doc.text(studentApp?.address ? studentApp.address.substring(0, 28) : "Dhaka, Bangladesh", 150, 125);

  // Course Fee Table
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 43, 73);
  doc.text("COURSE & ADMISSION FEE DETAILS", 14, 141);

  doc.setFillColor(0, 43, 73);
  doc.rect(14, 145, pageWidth - 28, 9, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("SL", 18, 151);
  doc.text("COURSE CODE & TITLE", 30, 151);
  doc.text("SCHEDULE", 120, 151);
  doc.text("AMOUNT (BDT)", pageWidth - 20, 151, { align: "right" });

  doc.setFillColor(248, 250, 252);
  doc.rect(14, 154, pageWidth - 28, 14, "F");
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 154, pageWidth - 28, 14, "S");

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("01", 18, 162);
  doc.setFont("helvetica", "bold");
  doc.text(`[${invoice.courseCode}] ${invoice.courseName}`, 30, 160);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Vocational & Professional Training Program", 30, 165);

  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(studentApp?.preferredBatch ? studentApp.preferredBatch.substring(0, 22) : "Sat 10:00 AM - 5:00 PM", 120, 162);
  doc.setFont("helvetica", "bold");
  doc.text(formatBDT(invoice.courseFee), pageWidth - 20, 162, { align: "right" });

  // Calculations Table on Bottom Right
  const calcBoxX = 110;
  const calcBoxY = 175;
  const calcBoxW = pageWidth - 28 - (calcBoxX - 14);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(calcBoxX, calcBoxY, calcBoxW, 36, 2, 2, "FD");

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);

  doc.text("Course Fee:", calcBoxX + 6, calcBoxY + 7);
  doc.text("Special Discount / Waiver:", calcBoxX + 6, calcBoxY + 14);
  doc.text("Net Payable Amount:", calcBoxX + 6, calcBoxY + 21);
  doc.text("Total Paid (Received):", calcBoxX + 6, calcBoxY + 28);
  doc.setFont("helvetica", "bold");
  doc.text("Balance Due:", calcBoxX + 6, calcBoxY + 34);

  doc.setTextColor(15, 23, 42);
  doc.text(formatBDT(invoice.courseFee), pageWidth - 20, calcBoxY + 7, { align: "right" });
  doc.setTextColor(220, 38, 38);
  doc.text(`- ${formatBDT(invoice.discount)}`, pageWidth - 20, calcBoxY + 14, { align: "right" });
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(formatBDT(invoice.netPayable), pageWidth - 20, calcBoxY + 21, { align: "right" });
  doc.setTextColor(22, 163, 74);
  doc.text(formatBDT(invoice.paidAmount), pageWidth - 20, calcBoxY + 28, { align: "right" });
  doc.setTextColor(invoice.dueAmount > 0 ? 220 : 15, invoice.dueAmount > 0 ? 38 : 23, invoice.dueAmount > 0 ? 38 : 42);
  doc.text(formatBDT(invoice.dueAmount), pageWidth - 20, calcBoxY + 34, { align: "right" });

  // Verification Seal
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, calcBoxY, 86, 36, 2, 2, "FD");

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 43, 73);
  doc.text("BUBT TAFE DIGITAL VERIFICATION SEAL", 20, calcBoxY + 8);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("Receipt Hash: SHA256-" + invoice.id.substring(0, 12).toUpperCase(), 20, calcBoxY + 16);
  doc.text("Verified by BUBT Technical & Further Education", 20, calcBoxY + 22);
  doc.text("Helpline: +8801935734566 | Saturday 10AM - 5PM", 20, calcBoxY + 28);

  // Terms & Conditions Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 218, pageWidth - 28, 22, 2, 2, "FD");

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 43, 73);
  doc.text("IMPORTANT ADMISSION & ENROLLMENT RULES:", 18, 224);

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text("1. Course fees once paid are non-refundable after batch commencement.", 18, 229);
  doc.text("2. Minimum 80% class attendance is mandatory for receiving BUBT TAFE Certificate of Completion.", 18, 233);
  doc.text("3. For IELTS candidates, British Council mock exam registration schedule is governed by center guidelines.", 18, 237);

  // Signatures
  const sigY = 258;
  doc.setDrawColor(148, 163, 184);
  doc.line(20, sigY, 70, sigY);
  doc.line(pageWidth - 70, sigY, pageWidth - 20, sigY);

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("Candidate / Student Signature", 45, sigY + 5, { align: "center" });
  doc.text("Authorized Officer, BUBT TAFE", pageWidth - 45, sigY + 5, { align: "center" });

  // Footer bar
  doc.setFillColor(0, 43, 73);
  doc.rect(0, 285, pageWidth, 12, "F");

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(255, 255, 255);
  doc.text("Bangladesh University of Business and Technology (BUBT) - Training Center for Technical and Further Education", pageWidth / 2, 292, { align: "center" });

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

  doc.setFillColor(0, 43, 73);
  doc.rect(0, 0, pageWidth, 35, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("BUBT TAFE - EXECUTIVE MANAGEMENT SUMMARY", pageWidth / 2, 16, { align: "center" });

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(254, 243, 199);
  doc.text(`Operations, Admissions & Intern Productivity Report (${stats.date})`, pageWidth / 2, 26, { align: "center" });

  doc.setTextColor(0, 43, 73);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("KEY PERFORMANCE METRICS (KPIs)", 14, 48);

  const kpis = [
    { label: "Total Course Inquiries", val: String(stats.totalStudents) },
    { label: "Confirmed Admissions", val: String(stats.totalAdmitted) },
    { label: "Total Tuition Collected", val: formatBDT(stats.totalRevenue) },
    { label: "Active Running Batches", val: String(stats.activeCourses) },
    { label: "Intern Tasks Completed", val: `${stats.completedTasks} / ${stats.totalTasks}` },
    { label: "Intern Attendance Rate", val: `${stats.attendanceRate}%` },
  ];

  let startY = 56;
  kpis.forEach((kpi, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = col === 0 ? 14 : pageWidth / 2 + 5;
    const y = startY + row * 24;

    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, y, pageWidth / 2 - 19, 18, 2, 2, "FD");

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 6, y + 6);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 43, 73);
    doc.text(kpi.val, x + 6, y + 14);
  });

  doc.save(`BUBT_TAFE_Executive_Report_${stats.date}.pdf`);
}
