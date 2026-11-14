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

  // --- Official Automatic Generation Notice & Space for Official Seal ---
  const noticeY = 250;
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(11, 40, 96);
  doc.text('AUTOMATIC SYSTEM GENERATED REPORT', marginX + 76, noticeY);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(71, 85, 105);
  const autoNoticeText =
    'This official Test Report Form (TRF) is generated automatically by BUBT TAFE Automatic Examination System. Valid without any signature.';
  const autoNoticeLines = doc.splitTextToSize(autoNoticeText, 60);
  doc.text(autoNoticeLines, marginX + 76, noticeY + 4.5);

  doc.setFont('times', 'italic');
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text('Verification: Room 703, Bldg 05 | tafe.bubt.edu.bd', marginX + 76, noticeY + 16.5);

  // Dedicated Space for Official Seal (Embossed stamp area)
  const sealW = 44;
  const sealH = 24;
  const sealX = rightX - sealW;
  const sealY = 246;

  // Draw dashed rounded box for official seal
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  (doc as any).setLineDashPattern([2, 1.5], 0);
  doc.roundedRect(sealX, sealY, sealW, sealH, 2.5, 2.5, 'S');
  (doc as any).setLineDashPattern([], 0);

  doc.setFont('times', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(11, 40, 96);
  doc.text('SPACE FOR OFFICIAL SEAL', sealX + sealW / 2, sealY + 7, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('[ Affix Embossed Stamp Here ]', sealX + sealW / 2, sealY + 12.5, { align: 'center' });
  doc.setFont('times', 'italic');
  doc.text('BUBT TAFE • Room 703', sealX + sealW / 2, sealY + 18, { align: 'center' });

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
 * Builds the official Candidate Submission Slip & Invoice Receipt PDF on top of
 * the BUBT TAFE A4 letterhead template using Times New Roman throughout.
 */
export function buildCandidateSubmissionSlipPdfDoc(candidate: Candidate, attempt: TestAttempt): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const rightX = pageWidth - marginX;

  // Apply Official BUBT A4 Letterhead with correct University Header & Footer
  applyBUBTLetterheadTemplate(doc);

  const invoiceNo = `INV-${attempt.id || candidate.id || 'BUBT-2026'}`;
  const submissionDateStr = formatTrfDate(attempt.completedAt);

  // --- Title & Reference Bar ---
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(11, 40, 96);
  doc.text('EXAMINATION SUBMISSION SLIP & RECEIPT', marginX, 46);

  doc.setFont('times', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Official Computer-Delivered IELTS Assessment • BUBT TAFE Language Center', marginX, 50.8);

  // Invoice / Slip No Badge on top right
  const tagW = 58;
  const tagH = 6.2;
  doc.setFillColor(11, 40, 96);
  doc.rect(rightX - tagW, 41, tagW, tagH, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`INVOICE NO: ${toTimesSafeText(invoiceNo)}`, rightX - tagW / 2, 45.2, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(`Date of Submission: ${submissionDateStr}`, rightX, 50.8, { align: 'right' });

  doc.setDrawColor(11, 40, 96);
  doc.setLineWidth(0.5);
  doc.line(marginX, 53.5, rightX, 53.5);

  // --- 1. MANDATORY OFFICE COLLECTION NOTICE BANNER ---
  const noticeY = 56.5;
  const noticeH = 22;
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(marginX, noticeY, contentWidth, noticeH, 2, 2, 'F');
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, noticeY, contentWidth, noticeH, 2, 2, 'S');

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(185, 28, 28);
  doc.text('CRITICAL NOTICE: OFFICIAL RESULT & TRF COLLECTION PROTOCOL', marginX + 4, noticeY + 5.5);

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(127, 29, 29);
  const noticeText =
    'Results will NOT be available instantly after completing the examination. Official Results and your printed Test Report Form (TRF) will be available after 2 working days. Candidates must collect their verified results and TRF directly from the BUBT TAFE Office: Room 703, Building 05, BUBT Permanent Campus, Mirpur-2, Dhaka. Please present this submission slip with your Candidate ID.';
  const noticeLines = doc.splitTextToSize(noticeText, contentWidth - 8);
  doc.text(noticeLines, marginX + 4, noticeY + 10.5);

  // --- 2. Candidate & Exam Particulars Box ---
  const candY = 82;
  const candH = 34;
  drawTranslucentCard(doc, marginX, candY, contentWidth, candH, [255, 255, 255], [148, 163, 184], 0.75);

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 40, 96);
  doc.text('CANDIDATE & EXAMINATION PARTICULARS', marginX + 4, candY + 5.5);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.line(marginX + 4, candY + 7.5, rightX - 4, candY + 7.5);

  const c1Lbl = marginX + 4;
  const c1Val = marginX + 32;
  const c2Lbl = marginX + 105;
  const c2Val = marginX + 130;
  let rY = candY + 12.5;

  const candFields = [
    { lLabel: 'Candidate Name:', lVal: candidate.name, rLabel: 'Candidate ID:', rVal: candidate.id, rColor: [220, 38, 38] as [number, number, number] },
    { lLabel: 'Institution / Dept:', lVal: candidate.university, rLabel: 'Contact Mobile:', rVal: candidate.mobile },
    { lLabel: 'Examination Taken:', lVal: attempt.testTitle, rLabel: 'Evaluation Status:', rVal: 'Sealed & Transmitted (Room 703)', rColor: [16, 185, 129] as [number, number, number] },
  ];

  candFields.forEach((item) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(item.lLabel, c1Lbl, rY);
    doc.setFont('times', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(toTimesSafeText(item.lVal.slice(0, 42)), c1Val, rY);

    doc.setFont('times', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(item.rLabel, c2Lbl, rY);
    doc.setFont('times', 'bold');
    if (item.rColor) {
      doc.setTextColor(item.rColor[0], item.rColor[1], item.rColor[2]);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(toTimesSafeText(item.rVal), c2Val, rY);
    rY += 7;
  });

  // --- 3. Test Modules Record Table ---
  autoTable(doc, {
    startY: 120,
    head: [['Module Name', 'Assessment Mode', 'Transmitted Answers', 'Official TRF Result']],
    body: [
      ['Listening Test', '40 Questions • Computer-Delivered', 'Recorded & Stored', 'Available in 2 Working Days (Room 703)'],
      ['Reading Test', '40 Questions • Passages 1, 2, 3', 'Recorded & Stored', 'Available in 2 Working Days (Room 703)'],
      ['Writing Assessment', 'Task 1 (Report) & Task 2 (Essay)', `${(attempt.scores.writing.task1WordCount || 0) + (attempt.scores.writing.task2WordCount || 0)} Words Stored`, 'Faculty Moderated (Room 703)'],
      ['Speaking Examination', 'Audio Voice Recording / Viva', 'Voice Speech Captured', 'Faculty Evaluated (Room 703)'],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [11, 40, 96],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      font: 'times',
      fontSize: 8.5,
    },
    styles: {
      font: 'times',
      fontSize: 8,
      textColor: [51, 65, 85],
      cellPadding: 2.5,
    },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: 'bold' },
      1: { cellWidth: 55 },
      2: { cellWidth: 38, textColor: [16, 185, 129], fontStyle: 'bold' },
      3: { cellWidth: 'auto', fontStyle: 'bold', textColor: [11, 40, 96] },
    },
    margin: { left: marginX, right: marginX },
  });

  // --- 4. PERSUASIVE IELTS COURSE PROMOTION SECTION ---
  const promoY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 4 : 154;
  const promoH = 46;

  doc.setFillColor(245, 248, 255);
  doc.roundedRect(marginX, promoY, contentWidth, promoH, 2.5, 2.5, 'F');
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, promoY, contentWidth, promoH, 2.5, 2.5, 'S');

  // Badge inside Promo Card
  doc.setFillColor(220, 38, 38);
  doc.roundedRect(marginX + 4, promoY + 4, 48, 4.5, 1, 1, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(255, 255, 255);
  doc.text('EXCLUSIVE EXAMINEE PRIVILEGE', marginX + 5.5, promoY + 7.2);

  doc.setFont('times', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(11, 40, 96);
  doc.text('FAST-TRACK YOUR BAND SCORE: BUBT TAFE IELTS MASTERCLASS', marginX + 55, promoY + 7.3);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  const promoP1 =
    'Did you know that over 82% of candidates miss their target band on their first attempt due to unguided mistakes in Writing coherence and Speaking fluency? You do not have to guess your weaknesses.';
  doc.text(doc.splitTextToSize(promoP1, contentWidth - 8), marginX + 4, promoY + 12.8);

  const promoP2 =
    'BUBT TAFE offers Cambridge & British Council accredited IELTS Preparation Masterclasses featuring 1-on-1 personalized speaking mock interviews, rigorous essay diagnosis by senior examiners, and unlimited computer lab access.';
  doc.text(doc.splitTextToSize(promoP2, contentWidth - 8), marginX + 4, promoY + 20.2);

  // Discount Offer Highlight Box (Properly wrapped to prevent overflow)
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(marginX + 4, promoY + 26.5, contentWidth - 8, 12, 1.5, 1.5, 'F');
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX + 4, promoY + 26.5, contentWidth - 8, 12, 1.5, 1.5, 'S');

  doc.setFont('times', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text('★ SPECIAL 15% TUITION CONCESSION FOR MOCK EXAMINEES:', marginX + 7, promoY + 30.5);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(120, 53, 15);
  const concessionOfferText =
    'Present this slip at BUBT TAFE Office (Room 703, Bldg 05) within 7 days of this mock exam to claim an instant 15% tuition concession on the upcoming IELTS executive batches!';
  const concessionLines = doc.splitTextToSize(concessionOfferText, contentWidth - 14);
  doc.text(concessionLines, marginX + 7, promoY + 34.2);

  doc.setFont('times', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(11, 40, 96);
  doc.text(
    'Inquire & Enroll: Room 703, Building 05, BUBT Campus  |  Hotline: 01827-459921  |  Email: tafe@bubt.edu.bd',
    marginX + 4,
    promoY + 42.5
  );

  // --- 5. QR Code and Official Desk Seal (Dynamically placed below Promo Card to eliminate overlap) ---
  const botY = Math.max(215, promoY + promoH + 6);
  const qrData = `BUBT-SLIP|${invoiceNo}|${candidate.id}|${candidate.name}|ROOM-703|2-DAYS`;
  drawQrMatrixOnPdf(doc, qrData, marginX, botY, 20);

  doc.setFont('times', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Scan with smartphone to verify digital registration', marginX + 22, botY + 8);
  doc.text(`Official Receipt Invoice: ${invoiceNo}`, marginX + 22, botY + 12);
  doc.setFont('times', 'bold');
  doc.text('Generated automatically by BUBT TAFE Automatic System • Valid without signature', marginX + 22, botY + 16.5);

  // Dedicated Space for Official Desk Seal
  const sealW = 46;
  const sealH = 22;
  const sealX = rightX - sealW;
  const sealY = botY - 1;

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  (doc as any).setLineDashPattern([2, 1.5], 0);
  doc.roundedRect(sealX, sealY, sealW, sealH, 2.5, 2.5, 'S');
  (doc as any).setLineDashPattern([], 0);

  doc.setFont('times', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(11, 40, 96);
  doc.text('OFFICIAL DESK SEAL', sealX + sealW / 2, sealY + 6.5, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('[ Collection Counter Stamp ]', sealX + sealW / 2, sealY + 11.5, { align: 'center' });
  doc.setFont('times', 'italic');
  doc.text('Room 703, Building 05', sealX + sealW / 2, sealY + 16.5, { align: 'center' });

  return doc;
}

/**
 * Generates and downloads the official Candidate Submission Slip & Invoice Receipt PDF.
 */
export function generateCandidateSubmissionSlipPdf(candidate: Candidate, attempt: TestAttempt): void {
  const doc = buildCandidateSubmissionSlipPdfDoc(candidate, attempt);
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
