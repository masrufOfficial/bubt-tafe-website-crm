'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Building2,
  Download,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Award,
  AlertTriangle,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Tag,
} from 'lucide-react';
import { Candidate, TestAttempt } from '@/ielts-portal/types';
import { generateCandidateSubmissionSlipPdf } from '@/ielts-portal/lib/pdf-generator';

interface SubmissionReceiptViewProps {
  candidate: Candidate;
  attempt: TestAttempt;
  onReturnHome: () => void;
}

export const SubmissionReceiptView: React.FC<SubmissionReceiptViewProps> = ({
  candidate,
  attempt,
  onReturnHome,
}) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#0b2860', '#dc2626', '#10b981', '#f59e0b'],
      });
    } catch {
      // SSR fallback
    }
  }, []);

  const invoiceNo = `INV-${attempt.id || candidate.id || 'BUBT-2026'}`;

  const handleDownloadSlip = () => {
    generateCandidateSubmissionSlipPdf(candidate, attempt);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 font-serif">
      {/* Top Success Announcement */}
      <div className="text-center space-y-2 font-sans">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2 shadow-lg shadow-emerald-500/10 animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="inline-block px-3 py-1 bg-blue-50 border border-blue-200 text-[#0b2860] rounded-full text-xs font-bold font-mono">
          Examination Logged &amp; Sealed
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0b2860] tracking-tight">
          Examination Successfully Submitted!
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto font-medium">
          Your answers across all modules have been stored and transmitted to the BUBT TAFE Faculty Board for official evaluation.
        </p>
      </div>

      {/* Official A4 Letterhead Slip Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-slate-300 shadow-2xl space-y-6 relative overflow-hidden text-slate-900">
        {/* Top Accent Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-[#0b2860] via-blue-700 to-red-600 absolute top-0 left-0" />

        {/* Letterhead Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between pb-5 border-b-2 border-slate-200 gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <img src="/logo.png" alt="BUBT Logo" className="w-16 h-16 object-contain shrink-0" />
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0b2860] uppercase tracking-tight">
                Bangladesh University of Business &amp; Technology (BUBT)
              </h2>
              <div className="text-xs font-bold text-red-600 uppercase tracking-wider font-sans">
                Technical &amp; Applied Further Education (TAFE) • IELTS Language Center
              </div>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5">
                Plot # 77-78, Main Campus, Rupnagar, Mirpur-2, Dhaka-1216 | Room 703, Building 05
              </p>
            </div>
          </div>

          <button
            onClick={handleDownloadSlip}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold font-sans rounded-xl shadow-md shadow-red-600/20 transition-all active:scale-95 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Official Slip (PDF)</span>
          </button>
        </div>

        {/* Title Bar & Invoice Number */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#0b2860]">
              Official Examination Submission Slip &amp; Office Receipt
            </h3>
            <p className="text-xs text-slate-500 italic">
              Computer-Delivered IELTS Assessment • Faculty Proctored Session
            </p>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-[#0b2860] text-white font-mono font-bold text-xs shadow-xs">
            INVOICE NO: {invoiceNo}
          </div>
        </div>

        {/* 1. MANDATORY OFFICE COLLECTION NOTICE (PROMINENT RED BANNER) */}
        <div className="p-5 rounded-2xl bg-red-50 border-2 border-red-300 space-y-2.5">
          <div className="flex items-center gap-2 text-red-800 font-bold text-xs uppercase tracking-wider font-sans">
            <Building2 className="w-4 h-4 text-red-600 shrink-0" />
            <span>MANDATORY NOTICE: OFFICIAL RESULT &amp; TRF COLLECTION PROTOCOL</span>
          </div>

          <div className="text-xs sm:text-sm text-red-950 leading-relaxed font-semibold space-y-1">
            <p>
              &bull; Results will <strong>NOT</strong> be available instantly after completing the examination.
            </p>
            <p>
              &bull; Official Results and your embossed Test Report Form (TRF) will be available after <strong>2 working days</strong>.
            </p>
            <p>
              &bull; Candidates must collect their verified results and TRF directly from the <strong>BUBT TAFE Office: Room 703, Building 05, BUBT Permanent Campus, Mirpur-2, Dhaka</strong>.
            </p>
            <p className="text-[11px] text-red-800 font-normal italic pt-1">
              Please present this physical or digital submission slip with your Candidate ID at Room 703 to collect your certified score report.
            </p>
          </div>
        </div>

        {/* 2. Candidate & Exam Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-sans">
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Candidate Full Name:
            </span>
            <strong className="text-slate-900 text-sm font-serif">{candidate.name}</strong>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Official Candidate ID:
            </span>
            <strong className="text-red-600 font-mono text-sm">{candidate.id}</strong>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Institution / Department:
            </span>
            <strong className="text-slate-900">{candidate.university}</strong>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Contact Mobile / WhatsApp:
            </span>
            <strong className="text-slate-900">{candidate.mobile}</strong>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Examination Stream:
            </span>
            <strong className="text-slate-900">{attempt.testTitle}</strong>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider text-[10px]">
              Submission Timestamp:
            </span>
            <strong className="text-slate-900 font-mono">
              {attempt.completedAt ? attempt.completedAt.replace('T', ' ').slice(0, 19) : 'Recorded on Server'}
            </strong>
          </div>
        </div>

        {/* 3. Examination Modules Status Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 font-sans text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0b2860] text-white text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3.5">Module Name</th>
                <th className="py-2.5 px-3.5">Assessment Mode</th>
                <th className="py-2.5 px-3.5">Transmitted Answers</th>
                <th className="py-2.5 px-3.5">Official TRF Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
              <tr>
                <td className="py-2.5 px-3.5 font-bold text-slate-900">Listening Test</td>
                <td className="py-2.5 px-3.5">Computer-Delivered (4 Audio Parts)</td>
                <td className="py-2.5 px-3.5 font-bold text-emerald-700">✓ Recorded &amp; Stored</td>
                <td className="py-2.5 px-3.5 font-semibold text-[#0b2860]">Available in 2 Days (Room 703)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3.5 font-bold text-slate-900">Academic Reading</td>
                <td className="py-2.5 px-3.5">3 Academic Passages (40 Questions)</td>
                <td className="py-2.5 px-3.5 font-bold text-emerald-700">✓ Recorded &amp; Stored</td>
                <td className="py-2.5 px-3.5 font-semibold text-[#0b2860]">Available in 2 Days (Room 703)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3.5 font-bold text-slate-900">Academic Writing</td>
                <td className="py-2.5 px-3.5">Task 1 (Report) &amp; Task 2 (Essay)</td>
                <td className="py-2.5 px-3.5 font-bold text-emerald-700">
                  ✓ {(attempt.scores.writing.task1WordCount || 0) + (attempt.scores.writing.task2WordCount || 0)} Words Transmitted
                </td>
                <td className="py-2.5 px-3.5 font-semibold text-[#0b2860]">Faculty Moderated (Room 703)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3.5 font-bold text-slate-900">IELTS Speaking</td>
                <td className="py-2.5 px-3.5">Parts 1, 2, 3 (Speech Voice Capture)</td>
                <td className="py-2.5 px-3.5 font-bold text-emerald-700">✓ Audio Voice Stored</td>
                <td className="py-2.5 px-3.5 font-semibold text-[#0b2860]">Faculty Evaluated (Room 703)</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4. PERSUASIVE IELTS COURSE PROMOTION SECTION */}
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-blue-50/90 via-sky-50/70 to-indigo-50 border-2 border-blue-400 space-y-3 font-sans">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Exclusive Examinee Privilege</span>
            </span>
            <span className="text-xs font-mono font-bold text-[#0b2860]">
              Validity: 7 Days from Mock Test
            </span>
          </div>

          <div>
            <h4 className="text-base sm:text-lg font-black text-[#0b2860] tracking-tight">
              FAST-TRACK YOUR IELTS SCORE: BUBT TAFE IELTS PREPARATION MASTERCLASS
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
              Did you know? <strong>Over 82% of examinees miss their desired Band 7.5+ or 8.0 on their first attempt</strong> due to unguided mistakes in Writing task coherence and Speaking fluency. You do not have to guess your weaknesses.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
              <strong className="text-[#0b2860] block font-bold">1-on-1 Speaking Clinics</strong>
              <span className="text-slate-600 text-[11px]">Direct mock interviews &amp; pronunciation correction with certified examiners.</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
              <strong className="text-[#0b2860] block font-bold">Writing Task Diagnostics</strong>
              <span className="text-slate-600 text-[11px]">Line-by-line grammar, vocabulary, and cohesion feedback on 20+ essays.</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
              <strong className="text-[#0b2860] block font-bold">Unlimited Lab Practice</strong>
              <span className="text-slate-600 text-[11px]">Free access to BUBT computer labs with full Cambridge software simulations.</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <strong className="text-amber-900 block font-bold">★ SPECIAL 15% TUITION DISCOUNT FOR THIS EXAMINEE:</strong>
              <span className="text-amber-800 text-[11px]">
                Present this slip at Room 703 within 7 days to claim an instant 15% discount on the upcoming IELTS executive batch!
              </span>
            </div>
            <a
              href="https://wa.me/8801827459921?text=Hello%20BUBT%20TAFE,%20I%20completed%20the%20IELTS%20Mock%20Test%20and%20want%20to%20claim%20my%2015%%20course%20discount."
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              Claim 15% Discount on WhatsApp &rarr;
            </a>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-between text-[11px] text-slate-500 border-t border-blue-200/80">
            <span>Inquire in person: Room 703, Building 05, BUBT Campus</span>
            <span>Hotline: 01827-459921 &bull; Email: tafe@bubt.edu.bd</span>
          </div>
        </div>

        {/* Automatic System Generated & Official Seal Notice */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans">
          <div className="space-y-1 text-center sm:text-left">
            <span className="font-bold text-[#0b2860] uppercase tracking-wider text-[11px] block">
              Official Automatic System Generated Document
            </span>
            <p className="text-slate-600 text-[11px]">
              This document is generated automatically by the BUBT TAFE Assessment System and is valid without physical signature.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-300 text-center shrink-0 bg-white">
            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">Space for Official Seal</span>
            <span className="text-[9px] text-slate-400 block">[ Room 703 Embossed Stamp ]</span>
          </div>
        </div>

        {/* Footer & Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans border-t border-slate-200">
          <button
            onClick={onReturnHome}
            className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-all"
          >
            &larr; Return to IELTS Portal Home
          </button>

          <div className="text-[11px] text-slate-400 text-center sm:text-right">
            <span>Product of BUBT TAFE &amp; Developed by </span>
            <a
              href="https://www.masrufrahman.info"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-[#0b2860] hover:text-red-600 underline"
            >
              Masruf Rahman
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
