"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  ExternalLink,
  PhoneCall,
  Sparkles,
  Award,
  BookOpen,
  CheckCircle2,
  Building,
  ArrowRight,
  X,
  Megaphone,
  ShieldCheck,
  Percent,
} from "lucide-react";

interface BubtUniversityAdmissionAdProps {
  lang?: "BN" | "EN";
  variant?: "section" | "banner" | "floating";
}

export function BubtUniversityAdmissionSection({ lang = "EN" }: { lang?: "BN" | "EN" }) {
  const [activeTab, setActiveTab] = useState<"UG" | "G">("UG");
  const [modalOpen, setModalOpen] = useState(false);

  const programsUG = [
    { name: "B.Sc. in Computer Science & Engineering (CSE)", badge: "IEB Accredited", fee: "Popular" },
    { name: "B.Sc. in Electrical & Electronic Engineering (EEE)", badge: "IEB Accredited", fee: "Engineering" },
    { name: "B.Sc. in Civil Engineering", badge: "IEB Accredited", fee: "Engineering" },
    { name: "B.Sc. in Textile Engineering", badge: "Specialized", fee: "Engineering" },
    { name: "Bachelor of Business Administration (BBA)", badge: "ACBSP Accredited", fee: "Business" },
    { name: "BA (Hons) in English", badge: "High Demand", fee: "Arts" },
    { name: "LL.B (Hons)  -  4 Years", badge: "Bar Council", fee: "Law" },
    { name: "B.Sc. in Information Technology (CSIT)", badge: "Tech & AI", fee: "IT" },
    { name: "BSS (Hons) in Economics", badge: "Analytics", fee: "Social Science" },
  ];

  const programsG = [
    { name: "Master of Business Administration (MBA)", badge: "Regular & Executive", fee: "Top Rated" },
    { name: "Executive MBA (EMBA)", badge: "Weekend Batch", fee: "Corporate" },
    { name: "MA in English (1 & 2 Years)", badge: "Literature & ELT", fee: "Arts" },
    { name: "LL.M (1 & 2 Years)", badge: "Judicial & Corporate", fee: "Law" },
    { name: "M.Sc. in Economics", badge: "Advanced Policy", fee: "Social Science" },
    { name: "M.Sc. in Mathematics", badge: "Research Track", fee: "Science" },
  ];

  return (
    <section className="w-full py-12 sm:py-16 bg-gradient-to-b from-slate-50 via-blue-50/30 to-white border-b border-slate-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Accreditations & Rankings Banner (Official Image Uploaded) */}
        <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-md p-3 sm:p-5 transition-all hover:shadow-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:w-3/5 overflow-hidden rounded-2xl border border-amber-200/70 bg-amber-50/40 p-1">
              <img
                src="/bubt-ranking-accreditation.jpg"
                alt="BUBT QS Asia Ranked 2026, Scimago #1 in Engineering, Scopus #11, UGC & Ministry of Education Approved"
                className="w-full h-auto object-contain rounded-xl hover:scale-[1.01] transition-transform duration-300"
              />
            </div>
            <div className="w-full md:w-2/5 space-y-2.5 text-center md:text-left px-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-extrabold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                <span>{lang === "BN" ? "আন্তর্জাতিক স্বীকৃতি ও রেটিং" : "Global Recognition & Ranking"}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight">
                {lang === "BN"
                  ? "সেরা মানের উচ্চশিক্ষায় বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT)"
                  : "Ranked Among Top Universities in Bangladesh & Asia"}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === "BN"
                  ? "QS এশিয়া ২০২৬ র‍্যাংকড, সাইম্যাগো ২০২৬ ইঞ্জিনিয়ারিং-এ বেসরকারি বিশ্ববিদ্যালয়ে ১ম এবং ইউজিসি ও শিক্ষা মন্ত্রণালয় অনুমোদিত স্থায়ী ক্যাম্পাস।"
                  : "QS Asia Ranked 2026, SCIMAGO #1 in Engineering among Private Universities in Bangladesh, and UGC approved permanent campus in Mirpur, Dhaka."}
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2">
                <a
                  href="https://admission.bubt.edu.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <span>{lang === "BN" ? "অনলাইনে ভর্তি আবেদন" : "Apply Online (BUBT)"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.bubt.edu.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <span>{lang === "BN" ? "মূল ওয়েবসাইট" : "Main Website"}</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Main University Admission Campaign Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-bubt-navy via-[#0b2860] to-slate-950 text-white p-6 sm:p-10 shadow-2xl border border-blue-900/60">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{lang === "BN" ? "ভর্তি চলছে" : "ADMISSION ONGOING"}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-300 border border-white/15 font-bold text-[11px] flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>{lang === "BN" ? "মেধাবৃত্তি: সর্বোচ্চ ১০০% পর্যন্ত ছাড়" : "Up to 100% Tuition Fee Waiver"}</span>
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
                  {lang === "BN"
                    ? "BUBT-তে স্নাতক ও স্নাতকোত্তর প্রোগ্রামে ভর্তি চলছে"
                    : "Undergraduate & Graduate Admissions Open at BUBT"}
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
                  {lang === "BN"
                    ? "ইঞ্জিনিয়ারিং, বিজনেস, ল', ইংরেজি এবং ইকোনমিক্স প্রোগ্রামে ইউজিসি অনুমোদিত বিশ্বমানের সিলেবাস, আধুনিক ল্যাব ও অভিজ্ঞ ফ্যাকাল্টি সদস্য দ্বারা পরিচালিত।"
                    : "Accelerate your academic career with world-class degree programs in Engineering, Business, Law, English, and Economics at BUBT's green permanent campus."}
                </p>
              </div>

              {/* Special TAFE Student Benefit Callout */}
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-amber-300 block">
                    {lang === "BN" ? "BUBT TAFE শিক্ষার্থীদের জন্য বিশেষ সুবিধা:" : "Special Advantage for BUBT TAFE Trainees:"}
                  </span>
                  <span className="text-slate-200">
                    {lang === "BN"
                      ? "TAFE সার্টিফিকেটধারীরা BUBT ডিগ্রি প্রোগ্রামে ১০% অতিরিক্ত ফি ছাড় এবং ক্রেডিট ট্রেইনিং সমন্বয়ের সুযোগ পাবেন।"
                      : "TAFE certified students receive an additional 10% waiver and institutional priority in degree admissions."}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://admission.bubt.edu.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-extrabold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <span>{lang === "BN" ? "সরাসরি ডিগ্রি প্রোগ্রামে আবেদন করুন" : "Apply for BUBT Degree Programs"}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <a
                  href="tel:+8801810033733"
                  className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs sm:text-sm transition-all flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-amber-300" />
                  <span>{lang === "BN" ? "ভর্তি হেল্পলাইন: 01810033733" : "Hotline: +8801810033733"}</span>
                </a>
              </div>
            </div>

            {/* Right Interactive Degree Programs Explorer */}
            <div className="lg:col-span-5 bg-white/5 backdrop-blur-xl border border-white/15 rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-sm text-white">
                    {lang === "BN" ? "অফারকৃত ডিগ্রি প্রোগ্রামসমূহ" : "Offered Degree Programs"}
                  </span>
                </div>
                <div className="flex bg-white/10 p-0.5 rounded-xl border border-white/10 text-[11px] font-bold">
                  <button
                    onClick={() => setActiveTab("UG")}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      activeTab === "UG" ? "bg-blue-600 text-white shadow-xs" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {lang === "BN" ? "স্নাতক (Undergraduate)" : "Undergraduate"}
                  </button>
                  <button
                    onClick={() => setActiveTab("G")}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      activeTab === "G" ? "bg-blue-600 text-white shadow-xs" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {lang === "BN" ? "স্নাতকোত্তর (Graduate)" : "Graduate"}
                  </button>
                </div>
              </div>

              {/* Scrollable Programs List */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {(activeTab === "UG" ? programsUG : programsG).map((prog, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="font-medium text-slate-200 truncate">{prog.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/20 text-blue-300 border border-blue-500/30 whitespace-nowrap shrink-0">
                      {prog.badge}
                    </span>
                  </div>
                ))}
              </div>

              {/* Fast Apply Link inside Card */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  {lang === "BN" ? "ক্যাম্পাস: রূপনগর, মিরপুর-২, ঢাকা" : "Campus: Rupnagar, Mirpur-2, Dhaka"}
                </span>
                <a
                  href="https://admission.bubt.edu.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-amber-300 hover:text-amber-200 hover:underline inline-flex items-center gap-1"
                >
                  <span>{lang === "BN" ? "ভর্তি ফরম পূরণ করুন" : "Online Form"}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BubtUniversityAdmissionTopBanner({ lang = "EN" }: { lang?: "BN" | "EN" }) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  return (
    <div className="w-full bg-gradient-to-r from-blue-700 via-indigo-700 to-bubt-navy text-white py-2 px-3 sm:px-4 text-xs font-medium border-b border-blue-800 shadow-sm relative z-30">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider shrink-0">
            <Megaphone className="w-3 h-3" />
            <span>BUBT ADMISSION</span>
          </span>
          <p className="truncate text-[11px] sm:text-xs text-slate-100">
            {lang === "BN" ? (
              <>
                <strong>বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT):</strong> স্নাতক ও স্নাতকোত্তর প্রোগ্রামে ভর্তি চলছে! এসএসসি/এইচএসসি জিপিএ-র ভিত্তিতে সর্বোচ্চ ১০০% পর্যন্ত ওয়েভার।
              </>
            ) : (
              <>
                <strong>Bangladesh University of Business and Technology (BUBT):</strong> Undergraduate &amp; Graduate Admissions Open! Up to 100% Waiver based on GPA.
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://admission.bubt.edu.bd"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-full bg-white hover:bg-slate-100 text-bubt-navy font-extrabold text-[11px] transition-all flex items-center gap-1 shadow-2xs whitespace-nowrap"
          >
            <span>{lang === "BN" ? "ভর্তি আবেদন" : "Apply Online"}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={() => setClosed(true)}
            className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
