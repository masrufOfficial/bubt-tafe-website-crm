import type { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { LETTERHEAD_TEMPLATE_BASE64 } from "./letterhead-template-data";

export const BUBT_INSTITUTE_FULL_NAME = "Bangladesh University of Business & Technology(BUBT)";

/**
 * Normalizes university/institution labels referencing BUBT to the official full title.
 */
export function formatInstitutionName(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (
    !trimmed ||
    /^bubt$/i.test(trimmed) ||
    /^bangladesh university of business/i.test(trimmed)
  ) {
    return BUBT_INSTITUTE_FULL_NAME;
  }
  return trimmed;
}

/**
 * Sanitizes Unicode punctuation/currency symbols into WinAnsi-safe characters for PDF Times New Roman.
 */
export function toTimesSafeText(text?: string | number | null): string {
  return String(text ?? "")
    .replace(/\u09F3/g, "BDT ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "|")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ");
}

/**
 * Stamps the official BUBT TAFE A4 letterhead background and initializes Times New Roman font.
 */
export function applyBUBTLetterheadTemplate(doc: jsPDF): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.addImage(LETTERHEAD_TEMPLATE_BASE64, "JPEG", 0, 0, pageWidth, pageHeight, "bubt-letterhead", "FAST");
  doc.setFont("times", "normal");
}

/**
 * Draws a translucent filled rectangle with a crisp border so the center watermark remains softly visible.
 */
export function drawTranslucentCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fillRgb: [number, number, number] = [255, 255, 255],
  borderRgb: [number, number, number] = [203, 213, 225],
  opacity = 0.78
): void {
  const gStateCtor = (doc as unknown as { GState?: new (opts: { opacity: number }) => unknown }).GState;
  const setGState = (doc as unknown as { setGState?: (state: unknown) => void }).setGState;

  if (gStateCtor && setGState) {
    setGState.call(doc, new gStateCtor({ opacity }));
    doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
    doc.rect(x, y, w, h, "F");
    setGState.call(doc, new gStateCtor({ opacity: 1 }));
  } else {
    doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
    doc.rect(x, y, w, h, "F");
  }

  doc.setDrawColor(borderRgb[0], borderRgb[1], borderRgb[2]);
  doc.setLineWidth(0.3);
  doc.rect(x, y, w, h, "S");
}

/**
 * Renders a synchronous vector QR code directly into a jsPDF page.
 */
export function drawQrMatrixOnPdf(
  doc: jsPDF,
  payload: string,
  x: number,
  y: number,
  sizeMm: number,
  darkRgb: [number, number, number] = [0, 43, 73]
): void {
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.rect(x, y, sizeMm, sizeMm, "FD");

  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const count = qr.modules.size;
  const pad = 1.2;
  const cell = (sizeMm - pad * 2) / count;

  doc.setFillColor(darkRgb[0], darkRgb[1], darkRgb[2]);
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        doc.rect(x + pad + col * cell, y + pad + row * cell, cell + 0.03, cell + 0.03, "F");
      }
    }
  }
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function chunkToWords(num: number): string {
  if (num === 0) return "";
  if (num < 20) return ONES[num];
  if (num < 100) return TENS[Math.floor(num / 10)] + (num % 10 ? " " + ONES[num % 10] : "");
  return ONES[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + chunkToWords(num % 100) : "");
}

/**
 * Converts a BDT amount into formal English currency wording.
 */
export function amountToBdtWords(amount: number): string {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n === 0) return "Zero Taka Only.";

  const parts: string[] = [];
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const remainder = n % 1000;

  if (millions > 0) parts.push(`${chunkToWords(millions)} Million`);
  if (thousands > 0) parts.push(`${chunkToWords(thousands)} Thousand`);
  if (remainder > 0) parts.push(chunkToWords(remainder));

  return `${parts.join(" ")} Taka Only.`;
}

