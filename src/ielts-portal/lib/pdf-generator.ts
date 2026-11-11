'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Candidate, TestAttempt } from '@/ielts-portal/types';
import { getBandDescription } from './ielts-calculator';
import {
  applyBUBTLetterheadTemplate,
  BUBT_INSTITUTE_FULL_NAME,
  drawQrMatrixOnPdf,
  drawTranslucentCard,
  formatInstitutionName,
  toTimesSafeText,
} from '@/lib/letterheadPdfUtils';

function formatTrfDate(iso?: string): string {
  if (!iso) return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 10);
  return parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Builds the official Candidate IELTS TRF (Test Report Form) PDF on top of the
 * BUBT TAFE A4 letterhead template using Times New Roman throughout.
 */
export function buildCandidateTRFPdfDoc(candidate: Candidate, attempt: TestAttempt): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const rightX = pageWidth - marginX;

  applyBUBTLetterheadTemplate(doc);

  const trfNumber = `TRF-${attempt.id || 'BUBT-2026-01'}`;
  const issueDateStr = formatTrfDate(attempt.completedAt);

  // --- Title & Reference Bar (cleanly below letterhead divider at ~38.5mm) ---
  doc.setFont('times', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(11, 40, 96);
  doc.text('TEST REPORT FORM (TRF)', marginX, 46.5);

  doc.setFont('times', 'italic');
  doc.setFontSize(9.2);
  doc.setTextColor(71, 85, 105);
  doc.text('Official Computer-Delivered IELTS Mock Assessment | Academic Module', marginX, 51.5);

  // Right TRF Reference Tag & Centre Info
  const tagW = 54;
  const tagH = 6.2;
  doc.setFillColor(11, 40, 96);
  doc.rect(rightX - tagW, 41.2, tagW, tagH, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`TRF NO: ${toTimesSafeText(trfNumber)}`, rightX - tagW / 2, 45.4, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(`Centre Code: BUBT-703  |  Date: ${issueDateStr}`, rightX, 51.8, { align: 'right' });

  doc.setDrawColor(11, 40, 96);
  doc.setLineWidth(0.55);
  doc.line(marginX, 54.4, rightX, 54.4);

  // --- Candidate Particulars Box ---
  const candBoxY = 58;
  const candBoxH = 38;
  drawTranslucentCard(doc, marginX, candBoxY, contentWidth, candBoxH, [255, 255, 255], [148, 163, 184], 0.76);

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('CANDIDATE PARTICULARS', marginX + 4, candBoxY + 6);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.line(marginX + 4, candBoxY + 8, rightX - 4, candBoxY + 8);

  const col1Lbl = marginX + 4;
  const col1Val = marginX + 32;
  const col2Lbl = marginX + 109;
  const col2Val = marginX + 132;

  const instDisplay = toTimesSafeText(formatInstitutionName(candidate.university));
  const candRows: Array<{
    lLabel: string;
    lVal: string;
    lBold?: boolean;
    rLabel: string;
    rVal: string;
    rColor?: [number, number, number];
  }> = [
    {
      lLabel: 'Candidate Name:',
      lVal: candidate.name,
      lBold: true,
      rLabel: 'Candidate ID:',
      rVal: candidate.id,
      rColor: [153, 27, 27],
    },
    {
      lLabel: 'Institution / Dept.:',
      lVal: instDisplay,
      rLabel: 'Date of Test:',
      rVal: issueDateStr,
    },
    {
      lLabel: 'Email Address:',
      lVal: candidate.email || 'N/A',
      rLabel: 'Contact Mobile:',
      rVal: candidate.mobile || 'N/A',
    },
    {
      lLabel: 'Examination Set:',
      lVal: attempt.testTitle || 'IELTS Academic Full Mock Test',
      rLabel: 'Address:',
      rVal: candidate.address || 'Dhaka, Bangladesh',
    },
  ];

  candRows.forEach((row, idx) => {
    const ry = candBoxY + 14 + idx * 6.1;
    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(row.lLabel, col1Lbl, ry);

    doc.setFont('times', row.lBold ? 'bold' : 'normal');
    doc.setTextColor(15, 23, 42);
    const lClip = doc.splitTextToSize(toTimesSafeText(row.lVal), col2Lbl - col1Val - 3)[0] || '';
    doc.text(lClip, col1Val, ry);

    doc.setFont('times', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(row.rLabel, col2Lbl, ry);

    const rRgb = row.rColor || [15, 23, 42];
    doc.setFont('times', row.rColor ? 'bold' : 'normal');
    doc.setTextColor(rRgb[0], rRgb[1], rRgb[2]);
    const rClip = doc.splitTextToSize(toTimesSafeText(row.rVal), rightX - col2Val - 3)[0] || '';
    doc.text(rClip, col2Val, ry);
  });

  // --- Official Test Results & Band Scores ---
  const resultsTitleY = 104;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(11, 40, 96);
  doc.text('OFFICIAL TEST RESULTS & BAND SCORES', marginX, resultsTitleY);
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, resultsTitleY + 1.8, rightX, resultsTitleY + 1.8);

  const matrixY = resultsTitleY + 4.5;
  const boxGap = 3.2;
  const overallWidth = 42;
  const boxWidth = (contentWidth - overallWidth - boxGap * 4) / 4;
  const boxHeight = 27.5;

  const modules = [
    {
      label: 'LISTENING',
      score: attempt.scores.listening.bandScore.toFixed(1),
      sub: `Raw Score: ${attempt.scores.listening.rawScore} / 40`,
    },
    {
      label: 'READING',
      score: attempt.scores.reading.bandScore.toFixed(1),
      sub: `Raw Score: ${attempt.scores.reading.rawScore} / 40`,
    },
    {
      label: 'WRITING',
      score: attempt.scores.writing.bandScore.toFixed(1),
      sub: 'Task 1 & Task 2',
    },
    {
      label: 'SPEAKING',
      score: attempt.scores.speaking.bandScore.toFixed(1),
      sub: 'Parts 1, 2 & 3',
    },
  ];

  modules.forEach((mod, idx) => {
    const x = marginX + idx * (boxWidth + boxGap);
    drawTranslucentCard(doc, x, matrixY, boxWidth, boxHeight, [255, 255, 255], [148, 163, 184], 0.82);

    doc.setFillColor(241, 245, 249);
    doc.rect(x + 0.2, matrixY + 0.2, boxWidth - 0.4, 6.8, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(x, matrixY + 7, x + boxWidth, matrixY + 7);

    doc.setFont('times', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(51, 65, 85);
    doc.text(mod.label, x + boxWidth / 2, matrixY + 5, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(18.5);
    doc.setTextColor(11, 40, 96);
    doc.text(mod.score, x + boxWidth / 2, matrixY + 17.5, { align: 'center' });

    doc.setFont('times', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(71, 85, 105);
    doc.text(mod.sub, x + boxWidth / 2, matrixY + 24, { align: 'center' });
  });

  // Overall Band Score Card
  const overallX = marginX + 4 * (boxWidth + boxGap);
  doc.setFillColor(153, 27, 27);
  doc.setDrawColor(127, 29, 29);
  doc.setLineWidth(0.45);
  doc.rect(overallX, matrixY, overallWidth, boxHeight, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(254, 202, 202);
  doc.text('OVERALL BAND', overallX + overallWidth / 2, matrixY + 6, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text(attempt.overallBandScore.toFixed(1), overallX + overallWidth / 2, matrixY + 17.5, { align: 'center' });

  doc.setFillColor(105, 18, 18);
  doc.rect(overallX + 5.5, matrixY + 20, overallWidth - 11, 5.2, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(255, 255, 255);
  doc.text(`CEFR: ${toTimesSafeText(attempt.cefrLevel || 'C1 Advanced')}`, overallX + overallWidth / 2, matrixY + 23.7, {
    align: 'center',
  });

  // --- Band Descriptor & CEFR Competence Profile ---
  const descY = matrixY + boxHeight + 5.5;
  const bandDesc = toTimesSafeText(getBandDescription(attempt.overallBandScore));
  const splitDesc = doc.splitTextToSize(bandDesc, contentWidth - 10);
  const descH = Math.max(17, 10 + splitDesc.length * 4.3);

  drawTranslucentCard(doc, marginX, descY, contentWidth, descH, [248, 250, 252], [203, 213, 225], 0.82);
  doc.setFillColor(11, 40, 96);
  doc.rect(marginX, descY, 1.4, descH, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(11, 40, 96);
  doc.text('Band Descriptor & CEFR Competence Profile:', marginX + 4.5, descY + 5.6);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(splitDesc, marginX + 4.5, descY + 10.6);

  // --- Examiner Evaluation & Module Remarks Table ---
  const evalTitleY = descY + descH + 7;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(11, 40, 96);
  doc.text('EXAMINER EVALUATION & MODULE REMARKS', marginX, evalTitleY);
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, evalTitleY + 1.8, rightX, evalTitleY + 1.8);

  const listeningNotes = `Completed 4 sections (40 questions). Raw score: ${attempt.scores.listening.rawScore}/40. Demonstrates strong comprehension across social dialogues and academic lectures.`;
  const readingNotes = `Completed 3 Academic passages (40 questions). Raw score: ${attempt.scores.reading.rawScore}/40. Accurate inference, heading matching, and academic detail extraction.`;
  const writingNotes =
    attempt.scores.writing.feedback ||
    `Task 1 (${attempt.scores.writing.task1WordCount} words) & Task 2 (${attempt.scores.writing.task2WordCount} words). Clear coherence, appropriate academic register, and solid grammatical control.`;
  const speakingNotes =
    attempt.scores.speaking.feedback ||
    `Evaluated across Fluency & Coherence, Lexical Resource, Grammar, and Pronunciation by Room 703 IELTS Assessment Board.`;

  autoTable(doc, {
    startY: evalTitleY + 4,
    head: [['Module', 'Certified Examiner Remarks & Diagnostic Summary', 'Band']],
    body: [
      ['Listening', toTimesSafeText(listeningNotes), attempt.scores.listening.bandScore.toFixed(1)],
      ['Reading', toTimesSafeText(readingNotes), attempt.scores.reading.bandScore.toFixed(1)],
      ['Writing', toTimesSafeText(writingNotes), attempt.scores.writing.bandScore.toFixed(1)],
      ['Speaking', toTimesSafeText(speakingNotes), attempt.scores.speaking.bandScore.toFixed(1)],
    ],
    theme: 'grid',
    headStyles: {
      font: 'times',
      fillColor: [11, 40, 96],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.8,
      cellPadding: 2.6,
    },
    bodyStyles: {
      font: 'times',
      fillColor: false,
      textColor: [30, 41, 59],
      fontSize: 8.3,
      cellPadding: 2.8,
      lineColor: [203, 213, 225],
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { cellWidth: 25, fontStyle: 'bold', textColor: [15, 23, 42] },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 20, halign: 'center', fontStyle: 'bold', textColor: [153, 27, 27], fontSize: 9.5 },
    },
    margin: { left: marginX, right: marginX },
  });

  // --- Verification QR Seal & Academic Signatures (Cleanly above letterhead footer at ~281mm) ---
  const verifyY = 247;
  const qrCardW = 70;
  const qrCardH = 22.5;
  drawTranslucentCard(doc, marginX, verifyY, qrCardW, qrCardH, [248, 250, 252], [203, 213, 225], 0.84);

  const trfVerifyUrl = `https://tafe.bubt.edu.bd/verify?trf=${encodeURIComponent(trfNumber)}`;
  drawQrMatrixOnPdf(doc, trfVerifyUrl, marginX + 2.5, verifyY + 2.5, 17.5, [11, 40, 96]);

  doc.setFont('times', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(11, 40, 96);
  doc.text('DIGITAL VERIFICATION SEAL', marginX + 22, verifyY + 6.5);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(51, 65, 85);
  doc.text('BUBT TAFE Academic Board', marginX + 22, verifyY + 11.2);
  doc.setFont('times', 'bold');
  doc.text(`Ref: ${toTimesSafeText(candidate.id)}`, marginX + 22, verifyY + 15.5);
  doc.setFont('times', 'italic');
  doc.text('Verify: tafe.bubt.edu.bd', marginX + 22, verifyY + 19.8);

  // Signature 1: Certified IELTS Examiner
  const sigLineY = 263.5;
  doc.setDrawColor(11, 40, 96);
  doc.setLineWidth(0.35);
  doc.line(marginX + 76, sigLineY, marginX + 124, sigLineY);

  doc.setFont('times', 'bold');
  doc.setFontSize(8.6);
  doc.setTextColor(11, 40, 96);
  doc.text('Certified IELTS Examiner', marginX + 100, sigLineY + 4.5, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(71, 85, 105);
  doc.text('Language Assessment Board, Room 703', marginX + 100, sigLineY + 8.3, { align: 'center' });

  // Signature 2: Director (Acting), BUBT TAFE
  doc.line(rightX - 50, sigLineY, rightX - 2, sigLineY);

  doc.setFont('times', 'bold');
  doc.setFontSize(8.6);
  doc.setTextColor(11, 40, 96);
  doc.text('Director (Acting), BUBT TAFE', rightX - 26, sigLineY + 4.5, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(71, 85, 105);
  const instSigLines = doc.splitTextToSize(BUBT_INSTITUTE_FULL_NAME, 52);
  doc.text(instSigLines, rightX - 26, sigLineY + 8.3, { align: 'center' });

  return doc;
}

/**
 * Generate Official Candidate IELTS TRF (Test Report Form) PDF (FOR ADMIN / OFFICE USE ONLY)
 */
export function generateCandidateTRFPdf(candidate: Candidate, attempt: TestAttempt): void {
  const doc = buildCandidateTRFPdfDoc(candidate, attempt);
  const filename = `BUBT_IELTS_TRF_${candidate.id}_${candidate.name.replace(/\s+/g, '_')}.pdf`;
  doc.save(filename);
}

/**
 * Generate Student Examination Submission Slip PDF (NO SCORES DISPLAYED)
 * Students take this slip to Room 703, Building 05 to collect their official TRF.
 */
export function generateCandidateSubmissionSlipPdf(candidate: Candidate, attempt: TestAttempt): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Top Accent Bar (Royal Blue & Red)
  doc.setFillColor(11, 40, 96);
  doc.rect(0, 0, pageWidth, 6, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 6, pageWidth, 2, 'F');

  // Header
  doc.setTextColor(11, 40, 96);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('BANGLADESH UNIVERSITY OF BUSINESS AND TECHNOLOGY', pageWidth / 2, 18, { align: 'center' });

  doc.setTextColor(220, 38, 38);
  doc.setFontSize(13);
  doc.text('IELTS ACADEMY BUBT', pageWidth / 2, 24, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('Official Examination Submission Slip & Office Collection Receipt', pageWidth / 2, 30, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 34, pageWidth - 14, 34);

  // Notice Alert Banner
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(14, 38, pageWidth - 28, 22, 2, 2, 'F');
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(14, 38, pageWidth - 28, 22, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(185, 28, 28);
  doc.text('OFFICIAL NOTICE: TRF COLLECTION FROM BUBT TAFE OFFICE', 18, 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(127, 29, 29);
  const noticeLines = doc.splitTextToSize(
    'Your computer-delivered IELTS Mock Test has been successfully submitted and stored for examiner evaluation. As per academy regulations, verified band scores and the printed Test Report Form (TRF) must be collected in person from the BUBT TAFE Office Room (Room 703, Building 05). Please bring this slip with your Candidate ID.',
    pageWidth - 36
  );
  doc.text(noticeLines, 18, 49);

  // Candidate Details Box
  const boxY = 66;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, boxY, pageWidth - 28, 62, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, boxY, pageWidth - 28, 62, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 40, 96);
  doc.text('CANDIDATE & EXAMINATION RECORD', 18, boxY + 8);

  const col1 = 18;
  const col2 = 110;
  let row = boxY + 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  // Field 1
  doc.text('Candidate Name:', col1, row);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(candidate.name, col1 + 35, row);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Candidate ID:', col2, row);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text(candidate.id, col2 + 25, row);

  // Field 2
  row += 8;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('University / Dept:', col1, row);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(candidate.university, col1 + 35, row);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Contact Mobile:', col2, row);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(candidate.mobile, col2 + 25, row);

  // Field 3
  row += 8;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Test Title:', col1, row);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(attempt.testTitle, col1 + 35, row);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Submission Date:', col2, row);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(attempt.completedAt ? attempt.completedAt.slice(0, 10) : '2026-10-18', col2 + 25, row);

  // Field 4
  row += 8;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Evaluation Status:', col1, row);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text('Transmitted to Examiner Board', col1 + 35, row);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Office Room:', col2, row);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 40, 96);
  doc.text('Room 703, Building 05', col2 + 25, row);

  // Field 5
  row += 8;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Student Address:', col1, row);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(candidate.address, col1 + 35, row);

  // Examination Modules Taken Table
  autoTable(doc, {
    startY: boxY + 70,
    head: [['Module Name', 'Questions / Format', 'Status', 'Office TRF Availability']],
    body: [
      ['Listening Test', '40 Questions (4 Audio Sections)', 'Submitted & Stored', 'Printed on Official TRF'],
      ['Academic Reading', '40 Questions (3 Academic Passages)', 'Submitted & Stored', 'Printed on Official TRF'],
      ['Academic Writing', 'Task 1 (Report) & Task 2 (Essay)', 'Submitted & Stored', 'Printed on Official TRF'],
      ['IELTS Speaking', 'Parts 1, 2, 3 (Audio Recording / Interview)', 'Submitted & Stored', 'Printed on Official TRF'],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [11, 40, 96],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    styles: {
      fontSize: 7.5,
      textColor: [51, 65, 85],
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 35, fontStyle: 'bold' },
      1: { cellWidth: 65 },
      2: { cellWidth: 40, textColor: [16, 185, 129], fontStyle: 'bold' },
      3: { cellWidth: 'auto', fontStyle: 'bold', textColor: [11, 40, 96] },
    },
    margin: { left: 14, right: 14 },
  });

  // Verification & Instructions
  const insY = 180;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, insY, pageWidth - 28, 48, 2, 2, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, insY, pageWidth - 28, 48, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(11, 40, 96);
  doc.text('Collection Protocol & Next Steps:', 18, insY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const steps = [
    '1. Evaluation Timeline: Academic faculty evaluate writing essays and speaking recordings within 24 to 48 hours.',
    '2. Physical Collection: Visit BUBT TAFE Examination Center, Room 703, Building 05, Mirpur-2, Dhaka (Phone: 01827459921).',
    '3. Identity Verification: Display this digital or printed slip with Candidate ID: ' + candidate.id + '.',
    '4. TRF Handover: The duty coordinator will issue your embossed official IELTS Test Report Form.',
  ];
  steps.forEach((st, i) => {
    doc.text(st, 18, insY + 14 + i * 7);
  });

  // Footer
  doc.setFillColor(11, 40, 96);
  doc.rect(0, pageHeight - 9, pageWidth, 9, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(241, 245, 249);
  doc.text(
    'Product of BUBT TAFE & Developed by Masruf Rahman [www.masrufrahman.info]  |  Plot # 77-78, Rupnagar, Mirpur-2, Dhaka-1216',
    pageWidth / 2,
    pageHeight - 3.5,
    { align: 'center' }
  );

  doc.save(`BUBT_IELTS_Submission_Slip_${candidate.id}.pdf`);
}

/**
 * Generate Master Batch Summary PDF for Admin Dashboard
 */
export function generateBatchSummaryPdf(candidates: Candidate[], attempts: TestAttempt[]): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Top Accent Bar (Royal Blue & IELTS Red)
  doc.setFillColor(11, 40, 96);
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 5, pageWidth, 2, 'F');

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(11, 40, 96);
  doc.text('IELTS ACADEMY BUBT  -  MOCK TEST MASTER RESULT SHEET', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const exportDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  doc.text(`Official Candidates Batch Performance & Module Score Summary Report  |  Generated on: ${exportDate}`, 14, 21);

  // Calculate Batch Metrics
  const totalCount = candidates.length;
  const attemptsWithScores = attempts.filter((a) => a.overallBandScore > 0);
  const avgOverall = attemptsWithScores.length > 0
    ? (attemptsWithScores.reduce((acc, curr) => acc + curr.overallBandScore, 0) / attemptsWithScores.length).toFixed(2)
    : '0.0';
  const highestBand = attemptsWithScores.length > 0
    ? Math.max(...attemptsWithScores.map((a) => a.overallBandScore)).toFixed(1)
    : '0.0';
  const passRate = attemptsWithScores.length > 0
    ? Math.round((attemptsWithScores.filter((a) => a.overallBandScore >= 6.5).length / attemptsWithScores.length) * 100)
    : 0;

  // Executive KPI summary boxes
  const kpis = [
    { label: 'Total Candidates', value: `${totalCount}` },
    { label: 'Batch Average Band', value: `${avgOverall}` },
    { label: 'Highest Band Score', value: `${highestBand}` },
    { label: 'Target Rate (Band 6.5+)', value: `${passRate}%` },
  ];

  const boxW = 63;
  const boxH = 14;
  kpis.forEach((kpi, idx) => {
    const x = 14 + idx * (boxW + 6);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, 25, boxW, boxH, 1.5, 1.5, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, 25, boxW, boxH, 1.5, 1.5, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 4, 30);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(220, 38, 38);
    doc.text(kpi.value, x + 4, 36);
  });

  // Build Table Data
  const tableRows = candidates.map((candidate, idx) => {
    const attempt = attempts.find((a) => a.candidateId === candidate.id) || {
      scores: {
        listening: { bandScore: 0 },
        reading: { bandScore: 0 },
        writing: { bandScore: 0 },
        speaking: { bandScore: 0 },
      },
      overallBandScore: 0,
      cefrLevel: 'Pending',
      status: 'pending',
      completedAt: candidate.registeredAt,
    };

    return [
      idx + 1,
      candidate.id,
      candidate.name,
      candidate.university,
      candidate.mobile,
      attempt.scores.listening.bandScore > 0 ? attempt.scores.listening.bandScore.toFixed(1) : '-',
      attempt.scores.reading.bandScore > 0 ? attempt.scores.reading.bandScore.toFixed(1) : '-',
      attempt.scores.writing.bandScore > 0 ? attempt.scores.writing.bandScore.toFixed(1) : '-',
      attempt.scores.speaking.bandScore > 0 ? attempt.scores.speaking.bandScore.toFixed(1) : '-',
      attempt.overallBandScore > 0 ? attempt.overallBandScore.toFixed(1) : 'Pending',
      attempt.cefrLevel || '-',
      candidate.registeredAt ? candidate.registeredAt.slice(0, 10) : '2026-10-18',
    ];
  });

  autoTable(doc, {
    startY: 43,
    head: [[
      '#',
      'Candidate ID',
      'Candidate Name',
      'University / Department',
      'Mobile No',
      'L',
      'R',
      'W',
      'S',
      'Overall',
      'CEFR Level',
      'Registered',
    ]],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 40, 96], // BUBT Navy Blue
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
    },
    styles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 26, fontStyle: 'bold' },
      2: { cellWidth: 38, fontStyle: 'bold' },
      3: { cellWidth: 50 },
      4: { cellWidth: 28 },
      5: { cellWidth: 10, halign: 'center' },
      6: { cellWidth: 10, halign: 'center' },
      7: { cellWidth: 10, halign: 'center' },
      8: { cellWidth: 10, halign: 'center' },
      9: { cellWidth: 18, halign: 'center', fontStyle: 'bold', textColor: [220, 38, 38] },
      10: { cellWidth: 26, halign: 'center' },
      11: { cellWidth: 22, halign: 'center' },
    },
    margin: { left: 14, right: 14 },
  });

  // Footer
  doc.setFillColor(11, 40, 96);
  doc.rect(0, pageHeight - 8, pageWidth, 8, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(241, 245, 249);
  doc.text(
    'IELTS Academy BUBT Master Records  |  Product of BUBT TAFE & Developed by Masruf Rahman [www.masrufrahman.info]',
    pageWidth / 2,
    pageHeight - 2.8,
    { align: 'center' }
  );

  const filename = `BUBT_IELTS_Master_Batch_Summary.pdf`;
  doc.save(filename);
}

/**
 * Export Candidate Records to CSV Format
 */
export function exportBatchSummaryCsv(candidates: Candidate[], attempts: TestAttempt[]): void {
  const headers = [
    'Sl No',
    'Candidate ID',
    'Candidate Name',
    'Email',
    'Mobile',
    'University',
    'Address',
    'Listening Band',
    'Reading Band',
    'Writing Band',
    'Speaking Band',
    'Overall Band',
    'CEFR Level',
    'Registration Date',
  ];

  const rows = candidates.map((candidate, idx) => {
    const attempt = attempts.find((a) => a.candidateId === candidate.id);
    return [
      idx + 1,
      `"${candidate.id}"`,
      `"${candidate.name}"`,
      `"${candidate.email}"`,
      `"${candidate.mobile}"`,
      `"${candidate.university}"`,
      `"${candidate.address.replace(/"/g, '""')}"`,
      attempt?.scores.listening.bandScore || 0,
      attempt?.scores.reading.bandScore || 0,
      attempt?.scores.writing.bandScore || 0,
      attempt?.scores.speaking.bandScore || 0,
      attempt?.overallBandScore || 0,
      `"${attempt?.cefrLevel || 'Pending'}"`,
      `"${candidate.registeredAt}"`,
    ].join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `BUBT_IELTS_Candidates_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
