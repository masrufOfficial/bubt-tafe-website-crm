"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  Sparkles,
  Code2,
  Cpu,
  BrainCircuit,
  ExternalLink,
  Github,
  Linkedin,
  Facebook,
  Youtube,
  BookOpen,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Zap,
  ArrowRight,
  ChevronLeft,
  FileText,
  Boxes,
  Database,
  Award,
} from "lucide-react";

export default function DeveloperPage() {
  const socialLinks = [
    {
      name: "Google Scholar",
      url: "https://scholar.google.com/citations?hl=en&user=NYVFIMkAAAAJ",
      icon: BookOpen,
      color: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
      desc: "Research Citations & Publications",
    },
    {
      name: "GitHub",
      url: "https://github.com/masrufOfficial",
      icon: Github,
      color: "bg-slate-900 text-white hover:bg-slate-800",
      desc: "Open Source Code Repositories",
    },
    {
      name: "ORCID",
      url: "https://orcid.org/0009-0006-9990-0616",
      icon: Award,
      color: "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
      desc: "Researcher Identifier Profile",
    },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/masruf-rahman280/",
      icon: Linkedin,
      color: "bg-blue-600 text-white hover:bg-blue-700",
      desc: "Professional Network & Career",
    },
    {
      name: "Facebook",
      url: "https://facebook.com/masruf.official",
      icon: Facebook,
      color: "bg-blue-500 text-white hover:bg-blue-600",
      desc: "Official Social Profile",
    },
    {
      name: "YouTube",
      url: "https://youtube.com/@MasrufOfficial",
      icon: Youtube,
      color: "bg-red-600 text-white hover:bg-red-700",
      desc: "Tech & Educational Tutorials",
    },
  ];

  const productFeatures = [
    {
      title: "1-Click Admission & Automated PDF Invoicing",
      desc: "Processes student walk-in admissions, automatically calculates student discounts, and generates branded high-definition BUBT TAFE PDF Money Receipts with digital verification seals.",
      icon: FileText,
      tech: "jsPDF Vector Engine • Dynamic Hash Stamp",
    },
    {
      title: "Dual-Role Security & Workspaces",
      desc: "Complete architectural separation between Super Admin master controls and Intern execution workspace with PIN-protected authentication and no leaked credentials.",
      icon: ShieldCheck,
      tech: "Role-Based Access Control • PIN Gate",
    },
    {
      title: "AI Growth & Marketing Copilot (Bangla + English)",
      desc: "Integrated intelligent agent providing marketing strategy, Meta Ads ROI forecasting, course demand analytics, intern productivity audits, and candidate follow-up drafting.",
      icon: BrainCircuit,
      tech: "Interactive AI Analyst • Dual Language Engine",
    },
    {
      title: "Real-Time Punch Clock & Intern Task Delegation",
      desc: "Interactive check-in/out attendance timestamps, shift duration calculation, Kanban task progression (To Do, In Progress, Done), and daily work log submissions.",
      icon: Zap,
      tech: "Reactive Data Store • LocalStorage Persistence",
    },
    {
      title: "Deep-Linked Shareable Admission Form",
      desc: "Standalone kiosk registration form with URL parameter pre-selection (?course=...), 1-click link copying, and direct WhatsApp sharing.",
      icon: Boxes,
      tech: "Next.js App Router • Responsive Viewport",
    },
    {
      title: "Phase 2 Freelancing Training Center Integration",
      desc: "Pre-architected foundation ready to activate international marketplace freelancing tracks (Upwork, Fiverr) alongside traditional vocational offerings.",
      icon: Layers,
      tech: "Modular Multi-Portal Architecture",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-bubt-navy">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3 group">
              <img src="/logo.png" alt="BUBT TAFE" className="w-10 h-10 object-contain" />
              <div className="flex flex-col">
                <span className="font-black text-lg text-bubt-navy leading-none">BUBT TAFE</span>
                <span className="text-[10px] text-slate-500 font-medium">Enterprise CRM Engineering</span>
              </div>
            </Link>

            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 flex-1">
        {/* Developer Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-bubt-navy text-white text-[11px] font-extrabold uppercase px-4 py-1.5 rounded-bl-2xl">
            Lead Developer & AI Architect
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Developer Photo */}
            <div className="md:col-span-4 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 rounded-3xl blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-48 h-56 sm:w-56 sm:h-64 rounded-2xl overflow-hidden border-2 border-white shadow-2xl bg-slate-100">
                  <img
                    src="/masruf.png"
                    alt="Masruf Rahman"
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Developer Details & Biography */}
            <div className="md:col-span-8 space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-bubt-navy text-xs font-bold">
                <Code2 className="w-3.5 h-3.5 text-bubt-blue" />
                <span>Forward Deployed Engineer & AI Specialist</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Masruf Rahman
                </h1>
                <p className="text-sm sm:text-base text-bubt-blue font-extrabold mt-1">
                  B.Sc Engineer, Computer Science & Engineering (CSE)
                </p>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  Specialized in Artificial Intelligence, System Automation & Enterprise Cloud Software
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                Designed and architected the complete <strong>BUBT TAFE Enterprise CRM System</strong>, incorporating automated PDF money receipt dispatching, role-based workforce management, Bangla language preferences, and AI-driven growth forecasting.
              </p>

              {/* Social / Academic Links Grid */}
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {socialLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <a
                      key={link.name}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all shadow-2xs hover:shadow-sm ${link.color}`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span>{link.name}</span>
                      </div>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Product Architecture Details Section */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-bubt-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              System Specifications
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              BUBT TAFE CRM — Product Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              High-performance, secure, and modern vocational education management stack.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {productFeatures.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-bubt-navy flex items-center justify-center">
                      <Icon className="w-5 h-5 text-bubt-blue" />
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900">{feat.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-[11px] font-mono font-bold text-bubt-blue">
                    {feat.tech}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tech Stack Summary Card */}
        <div className="bg-gradient-to-r from-bubt-navy to-blue-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-amber-400 text-slate-900 font-extrabold px-3 py-0.5 rounded-full text-xs uppercase">
              Production Stack
            </div>
            <h3 className="text-xl sm:text-2xl font-black">
              Engineered with Modern Web Standards
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
              Built on Next.js 14, React 18, TypeScript, Tailwind CSS, Plus Jakarta Sans & Hind Siliguri typography, and Cloudflare Edge Network.
            </p>
          </div>

          <Link
            href="/"
            className="px-6 py-3.5 bg-white hover:bg-slate-100 text-bubt-navy font-black text-xs rounded-xl shadow transition-all flex items-center gap-2 flex-shrink-0"
          >
            <span>Launch CRM System</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>BUBT TAFE CRM</strong> — Engineered by <strong>Masruf Rahman</strong>
          </div>
          <div>
            Bangladesh University of Business and Technology (BUBT)
          </div>
        </div>
      </footer>
    </div>
  );
}
