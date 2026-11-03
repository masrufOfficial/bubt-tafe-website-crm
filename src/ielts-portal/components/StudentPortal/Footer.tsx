'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Globe,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Building2,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Activity,
  Users,
} from 'lucide-react';
import { getVisitCount } from '@/ielts-portal/lib/storage';

export const StudentFooter: React.FC = () => {
  const [visitCount, setVisitCount] = useState<number>(1428);

  useEffect(() => {
    setVisitCount(getVisitCount());
  }, []);

  return (
    <footer className="mt-auto bg-[#050818]/95 backdrop-blur-2xl border-t border-white/10 text-slate-300 text-xs relative z-20 overflow-hidden">
      {/* Top subtle highlight gradient */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#D4614B]/70 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* â”€â”€ Top Header: Brand Crest, Accreditation & Engine Status â”€â”€ */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-8 border-b border-white/10 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D4614B]/20 text-[#D4614B] border border-[#D4614B]/30 flex items-center justify-center font-bold shadow-md">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-extrabold tracking-tight text-white font-editorial">
                    IELTS Academy
                  </span>
                  <span className="text-xl font-extrabold text-[#D4614B]">BUBT</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D4614B]/15 text-[#D4614B] border border-[#D4614B]/25">
                    TAFE Certified
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Bangladesh University of Business and Technology Â· Computer-Delivered Examination Portal
                </p>
              </div>
            </div>
          </div>

          {/* Engine Status Pill */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-slate-300 font-mono text-[11px] shrink-0 shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span>IELTS Engine: 99.98% SLA Online</span>
            <span className="text-slate-500">|</span>
            <span className="text-emerald-300 font-semibold">Room 307 Desk Active</span>
          </div>
        </div>

        {/* â”€â”€ 4 Architectural Columns â”€â”€ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Cambridge Archive */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider font-mono">
              <BookOpen className="w-3.5 h-3.5 text-[#D4614B]" />
              <span>Cambridge Testing Bank</span>
            </div>
            <ul className="space-y-2 text-slate-400 text-xs">
              <li>
                <Link href="/ielts-portal/tests?volume=c20-21" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Cambridge 21 (2026 Edition)</span>
                  <span className="text-[10px] font-mono text-[#D4614B]">Latest</span>
                </Link>
              </li>
              <li>
                <Link href="/ielts-portal/tests?volume=c20-21" className="hover:text-white transition-colors">
                  Cambridge 20 Academic Battery
                </Link>
              </li>
              <li>
                <Link href="/ielts-portal/tests?volume=c18-19" className="hover:text-white transition-colors">
                  Cambridge 18 &amp; 19 Papers
                </Link>
              </li>
              <li>
                <Link href="/ielts-portal/tests?volume=c14-17" className="hover:text-white transition-colors">
                  Cambridge 14 â€“ 17 Volume Archive
                </Link>
              </li>
              <li>
                <Link href="/ielts-portal/tests?volume=general" className="hover:text-white transition-colors">
                  General Training Test Series
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Academic Standards & Rubrics */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider font-mono">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span>Assessment Rubrics</span>
            </div>
            <ul className="space-y-2 text-slate-400 text-xs">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2F6FB5]" />
                <span>Listening: 40 Questions (100% Automated)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F8C79]" />
                <span>Reading: 3 Academic Passages (Automated)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C97A1E]" />
                <span>Writing: NLP Task 1 &amp; Task 2 Engine</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7C4DA8]" />
                <span>Speaking: Certified Room 307 Human Review</span>
              </li>
              <li className="text-[11px] text-slate-400 pt-1 font-mono">
                Official CEFR Mapping: B1 Â· B2 Â· C1 Â· C2
              </li>
            </ul>
          </div>

          {/* Col 3: Examination Headquarters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider font-mono">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Examination Desk</span>
            </div>
            <div className="space-y-2 text-slate-400 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <div className="text-white font-bold">Room 307, Building 01</div>
                <div className="text-slate-400 text-[11px]">
                  BUBT Permanent Campus, Rupnagar, Mirpur-2, Dhaka-1216
                </div>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed">
                Physical TRF collection desk open Sunday to Thursday (9:00 AM â€“ 5:00 PM).
              </div>
              <div className="pt-1">
                <Link
                  href="/ielts-portal/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4614B] hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Authorized Faculty Evaluator Portal â†’</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Col 4: Lead Architecture & Attribution */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider font-mono">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Engineering &amp; Credits</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-xs text-slate-300 leading-relaxed">
                System Architect &amp; Lead Engineer:<br />
                <strong className="text-white font-bold">Masruf Rahman</strong>
              </p>
              <a
                href="https://www.masrufrahman.info"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4614B] hover:underline"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>masrufrahman.info</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>Total Portal Visits:</span>
                <span className="text-white font-bold">{visitCount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* â”€â”€ Bottom Legal Bar â”€â”€ */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400 text-[11px]">
          <p>Â© 2026 IELTS Academy BUBT. Administered by BUBT TAFE Language Assessment Division.</p>
          <p className="font-mono text-slate-400 text-center md:text-right">
            Cambridge English &amp; British Council registered trademarks acknowledged.
          </p>
        </div>
      </div>
    </footer>
  );
};
