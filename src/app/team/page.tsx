"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { crmStore } from "../../lib/store";
import { LandingPageSettings, TeamMemberItem } from "../../lib/types";
import { syncService } from "../../lib/syncService";
import {
  Users,
  Search,
  X,
  Mail,
  ExternalLink,
  PhoneCall,
  Facebook,
  Languages,
  Award,
  ArrowRight,
  ChevronRight,
  Menu,
  BookOpen,
  GraduationCap,
  Building2,
  Laptop,
  Home,
  Image as ImageIcon,
  CheckCircle2,
  User,
  Briefcase,
  School,
  Sparkles,
} from "lucide-react";

export default function TeamDirectoryPage() {
  const [lang, setLang] = useState<"BN" | "EN">("EN");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [landingSettings, setLandingSettings] = useState<LandingPageSettings>(
    crmStore.landingSettings
  );

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | "OFFICIAL" | "INTERN" | "TRAINER"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState<TeamMemberItem | null>(null);

  useEffect(() => {
    const loadState = () => {
      setLang(crmStore.currentLanguage || "EN");
      setLandingSettings(crmStore.landingSettings);
    };
    loadState();
    const unsub = crmStore.subscribe(loadState);
    const cleanupRealtime = syncService.initRealtimeListeners();
    return () => {
      unsub();
      if (cleanupRealtime) cleanupRealtime();
    };
  }, []);

  const handleToggleLanguage = () => {
    const next = lang === "EN" ? "BN" : "EN";
    setLang(next);
    crmStore.setLanguage(next);
  };

  const teamConfig = landingSettings.team || {
    badge: "আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম",
    badge_en: "Meet Our Officials, Interns & Certified Trainers",
    title: "দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল",
    title_en: "Empowering Careers with Expert Leadership & Mentorship",
    subtitle: "BUBT TAFE Leadership, Operations & Mentorship Wing",
    subtitle_en:
      "Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence.",
    members: [],
  };

  const rawMembers: TeamMemberItem[] = teamConfig.members || [];

  const filteredMembers = rawMembers.filter((m) => {
    const matchesCategory =
      selectedCategory === "ALL" || m.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;
    const nameMatch =
      m.name?.toLowerCase().includes(query) ||
      m.name_bn?.toLowerCase().includes(query);
    const roleMatch =
      m.role?.toLowerCase().includes(query) ||
      m.role_bn?.toLowerCase().includes(query);
    const deptMatch =
      m.department?.toLowerCase().includes(query) ||
      m.department_bn?.toLowerCase().includes(query);
    const bioMatch =
      m.bio?.toLowerCase().includes(query) ||
      m.bio_bn?.toLowerCase().includes(query);
    return matchesCategory && (nameMatch || roleMatch || deptMatch || bioMatch);
  });

  const officialCount = rawMembers.filter((m) => m.category === "OFFICIAL").length;
  const internCount = rawMembers.filter((m) => m.category === "INTERN").length;
  const trainerCount = rawMembers.filter((m) => m.category === "TRAINER").length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. TOP ANNOUNCEMENT & CONTACT BAR */}
      <div className="w-full bg-bubt-navy text-white py-1.5 sm:py-2 px-3 sm:px-4 text-xs font-medium border-b border-blue-950/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wide truncate">
              {lang === "BN" ? "অফিসিয়াল পোর্টাল" : "OFFICIAL PORTAL"}
            </span>
            <span className="hidden md:inline text-xs text-slate-200 truncate font-bangla">
              {lang === "BN"
                ? "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT) — টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন"
                : "Bangladesh University of Business and Technology (BUBT) — Technical & Further Education"}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-slate-300 text-[11px] shrink-0">
            <a
              href="tel:+8801935734566"
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <PhoneCall className="w-3 h-3 text-amber-300 shrink-0" />
              <span>+8801935734566</span>
            </a>
            <span className="hidden sm:inline">•</span>
            <a
              href="https://www.facebook.com/bubttafe"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1 hover:text-white text-blue-300 transition-colors font-semibold"
            >
              <Facebook className="w-3 h-3 text-blue-400" />
              <span>fb.com/bubttafe</span>
            </a>
            <span className="hidden sm:inline">•</span>
            <button
              onClick={handleToggleLanguage}
              className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-amber-300 text-[10px] font-bold border border-white/20 flex items-center gap-1 transition-colors"
            >
              <Languages className="w-3 h-3" />
              <span>{lang === "BN" ? "English" : "বাংলা"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. FULL NAVIGATION HEADER (Matches Homepage & /apply) */}
      <header className="w-full sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-20 gap-2">
            {/* Logo & Brand (Clean Minimalist without boxed badge - shrink-0 prevents overlapping) */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 shrink-0 group">
              <img
                src="/logo.png"
                alt="BUBT TAFE Logo"
                className="w-9 h-9 sm:w-12 sm:h-12 object-contain group-hover:scale-105 transition-transform drop-shadow-xs shrink-0"
              />
              <div className="flex flex-col shrink-0">
                <div className="flex items-baseline gap-1 sm:gap-1.5">
                  <span className="font-black text-base sm:text-2xl text-slate-950 tracking-tight leading-none whitespace-nowrap">
                    BUBT
                  </span>
                  <span className="font-black text-base sm:text-2xl text-blue-600 tracking-tight leading-none whitespace-nowrap">
                    TAFE
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] text-slate-400 font-semibold mt-1 tracking-wide font-bangla whitespace-nowrap">
                  {lang === "BN"
                    ? "টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন"
                    : "Technical & Further Education"}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links — Expandable Animated Icon Dock */}
            <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/70 font-bangla shrink-0">
              <Link
                href="/"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "হোম পেইজ" : "Home"}
              >
                <Home className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[120px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "হোম পেইজ" : "Home"}
                </span>
              </Link>

              <Link
                href="/#courses"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}
              >
                <BookOpen className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}
                </span>
              </Link>

              <Link
                href="/#bubt-admission"
                className="group flex items-center px-3 py-2 rounded-xl text-indigo-600 hover:bg-indigo-600 hover:text-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "BUBT ডিগ্রি ভর্তি" : "BUBT Degree Admission"}
              >
                <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[170px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "BUBT ডিগ্রি ভর্তি" : "BUBT Degree Admission"}
                </span>
              </Link>

              <Link
                href="/#about"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Center"}
              >
                <Building2 className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Center"}
                </span>
              </Link>

              <Link
                href="/#showcase"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ল্যাব ও ক্যাম্পাস শোকেস" : "Labs & Campus Showcase"}
              >
                <ImageIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ল্যাব ও ক্যাম্পাস" : "Labs & Campus"}
                </span>
              </Link>

              {/* Active Our Team dock item */}
              <Link
                href="/team"
                className="group flex items-center px-3 py-2 rounded-xl text-blue-600 bg-blue-50/80 border border-blue-200/80 shadow-xs transition-all duration-300"
                title={lang === "BN" ? "আমাদের টিম" : "Our Team"}
              >
                <Users className="w-4 h-4 shrink-0 text-blue-600 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-extrabold whitespace-nowrap">
                  {lang === "BN" ? "আমাদের টিম" : "Our Team"}
                </span>
              </Link>

              <Link
                href="/#british-council"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}
              >
                <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}
                </span>
              </Link>

              <Link
                href="/ielts-portal"
                className="group flex items-center px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-600 hover:text-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "IELTS মক টেস্ট পোর্টাল" : "IELTS Mock Test Portal"}
              >
                <Laptop className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[175px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "IELTS মক টেস্ট পোর্টাল" : "IELTS Mock Test Portal"}
                </span>
              </Link>

              <a
                href="https://www.facebook.com/bubttafe"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center px-3 py-2 rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-xs transition-all duration-300"
                title="Facebook Page"
              >
                <Facebook className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[140px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  Facebook Page
                </span>
              </a>
            </nav>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Language Switcher */}
              <button
                type="button"
                onClick={handleToggleLanguage}
                className="group px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full bg-slate-100 hover:bg-slate-200/90 text-slate-800 text-[11px] sm:text-xs font-bold transition-all flex items-center border border-slate-200/90 font-bangla whitespace-nowrap shadow-2xs active:scale-95 shrink-0"
                title={lang === "BN" ? "Switch to English" : "বাংলা ভাষায় দেখুন"}
              >
                <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
                <span className="ml-1">{lang === "BN" ? "EN" : "বাং"}</span>
                <span className="hidden lg:inline max-w-0 overflow-hidden opacity-0 group-hover:max-w-[80px] group-hover:opacity-100 group-hover:ml-1 transition-all duration-300 text-[11px] text-slate-500 font-medium">
                  ({lang === "BN" ? "English" : "বাংলা"})
                </span>
              </button>

              {/* Verify Certificate Button */}
              <Link
                href="/verify"
                className="group hidden md:inline-flex px-3.5 py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-bold transition-all duration-300 items-center border border-emerald-200 hover:border-emerald-600 font-bangla whitespace-nowrap shadow-2xs"
                title={lang === "BN" ? "সার্টিফিকেট যাচাই" : "Verify Certificate"}
              >
                <Award className="w-4 h-4 shrink-0" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300">
                  {lang === "BN" ? "সার্টিফিকেট যাচাই" : "Verify Certificate"}
                </span>
              </Link>

              {/* Online Apply Button */}
              <Link
                href="/apply"
                className="px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-bold shadow-md shadow-blue-600/20 hover:shadow-lg transition-all flex items-center gap-1 sm:gap-1.5 font-bangla whitespace-nowrap shrink-0"
              >
                <span>{lang === "BN" ? "অনলাইন ভর্তি" : "Apply Online"}</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center justify-center shrink-0"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-slate-900" /> : <Menu className="w-5 h-5 text-slate-900" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 sm:px-6 py-4 space-y-3 animate-in slide-in-from-top-2 font-bangla shadow-xl">
            <nav className="flex flex-col space-y-1 text-sm font-semibold text-slate-700">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "হোম পেইজ" : "Home Page"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/#courses"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/#bubt-admission"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-indigo-50 text-indigo-700 flex items-center justify-between font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>{lang === "BN" ? "BUBT বিশ্ববিদ্যালয় ডিগ্রি ভর্তি" : "BUBT University Degree Admission"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-indigo-600" />
              </Link>

              <Link
                href="/#about"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Training Center"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/#showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ল্যাব ও ক্যাম্পাস শোকেস" : "Labs & Campus Showcase"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              {/* Active Team item */}
              <Link
                href="/team"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-between font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "আমাদের টিম (সকল সদস্য)" : "Our Team (All Members)"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-blue-600" />
              </Link>

              <Link
                href="/#british-council"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href="/ielts-portal"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-between font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <Laptop className="w-4 h-4" />
                  <span>{lang === "BN" ? "IELTS মক টেস্ট পোর্টাল" : "IELTS Mock Test Portal"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-rose-600" />
              </Link>
            </nav>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                href="/verify"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-center font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Award className="w-4 h-4 text-emerald-600" />
                <span>{lang === "BN" ? "সার্টিফিকেট যাচাই করুন" : "Verify Certificate"}</span>
              </Link>

              <Link
                href="/apply"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-center font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <span>{lang === "BN" ? "সরাসরি অনলাইন আবেদন" : "Apply Online Now"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 3. BREADCRUMBS & PAGE HEADER */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full space-y-8 font-bangla">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600 transition-colors flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>{lang === "BN" ? "হোম" : "Home"}</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-800">{lang === "BN" ? "আমাদের টিম" : "Our Team"}</span>
        </div>

        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-extrabold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5 text-indigo-600" />
            <span>
              {lang === "BN" ? teamConfig.badge : (teamConfig.badge_en || teamConfig.badge)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {lang === "BN" ? teamConfig.title : (teamConfig.title_en || teamConfig.title)}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {lang === "BN" ? teamConfig.subtitle : (teamConfig.subtitle_en || teamConfig.subtitle)}
          </p>
        </div>

        {/* Category Selector Tabs & Search Box */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          {/* Category Tabs */}
          <div className="w-full md:w-auto flex flex-wrap items-center justify-center gap-1.5">
            {[
              { key: "ALL", label_bn: "সকল সদস্য", label_en: "All Members", count: rawMembers.length },
              { key: "OFFICIAL", label_bn: "অফিসিয়াল টিম", label_en: "Officials", count: officialCount },
              { key: "INTERN", label_bn: "ইন্টার্ন স্কোয়াড", label_en: "Interns", count: internCount },
              { key: "TRAINER", label_bn: "প্রফেশনাল ট্রেইনার", label_en: "Trainers", count: trainerCount },
            ].map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-sm font-black"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900"
                  }`}
                >
                  <span>{lang === "BN" ? cat.label_bn : cat.label_en}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === "BN"
                  ? "নাম, পদবি বা বিভাগ দিয়ে খুঁজুন..."
                  : "Search by name, role, or department..."
              }
              className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-slate-50 focus:bg-white transition-all text-slate-900"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <div>
            {lang === "BN" ? (
              <span>মোট <strong>{filteredMembers.length}</strong> জন সদস্য প্রদর্শিত হচ্ছে</span>
            ) : (
              <span>Showing <strong>{filteredMembers.length}</strong> team members</span>
            )}
            {searchQuery && (
              <span className="ml-1 text-blue-600 font-semibold">
                (filter: &ldquo;{searchQuery}&rdquo;)
              </span>
            )}
          </div>

          {(selectedCategory !== "ALL" || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory("ALL");
                setSearchQuery("");
              }}
              className="text-blue-600 hover:underline font-bold text-xs"
            >
              {lang === "BN" ? "সব রিসেট করুন" : "Reset Filters"}
            </button>
          )}
        </div>

        {/* Full Team Grid */}
        {filteredMembers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMembers.map((member) => {
              const badgeColor =
                member.category === "OFFICIAL"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : member.category === "INTERN"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200";

              const categoryLabel =
                member.category === "OFFICIAL"
                  ? (lang === "BN" ? "অফিসিয়াল" : "Official")
                  : member.category === "INTERN"
                  ? (lang === "BN" ? "ইন্টার্ন" : "Intern")
                  : (lang === "BN" ? "ট্রেইনার" : "Trainer");

              const displayName =
                lang === "BN"
                  ? member.name_bn || member.name
                  : member.name || member.name_bn;
              const displayRole =
                lang === "BN"
                  ? member.role_bn || member.role
                  : member.role || member.role_bn;
              const displayDept =
                lang === "BN"
                  ? member.department_bn || member.department
                  : member.department || member.department_bn;
              const displayBio =
                lang === "BN"
                  ? member.bio_bn || member.bio
                  : member.bio || member.bio_bn;

              return (
                <div
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group hover:-translate-y-1 cursor-pointer"
                >
                  {/* Photo Header */}
                  <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                    <img
                      src={member.image || "/logo.png"}
                      alt={displayName}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/logo.png";
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shadow-xs backdrop-blur-md ${badgeColor}`}
                      >
                        {categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {displayName}
                      </h3>
                      <p className="text-xs font-semibold text-blue-600 line-clamp-2">
                        {displayRole}
                      </p>
                      {displayDept && (
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                          {displayDept}
                        </p>
                      )}
                      {displayBio && (
                        <p className="text-xs text-slate-600 leading-relaxed pt-1 line-clamp-3">
                          {displayBio}
                        </p>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div
                      className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 min-w-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {member.email ? (
                        <a
                          href={`mailto:${member.email}`}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-blue-600 transition-colors min-w-0 flex-1"
                          title={member.email}
                        >
                          <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate text-[11px] font-mono">{member.email}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">BUBT TAFE Team</span>
                      )}

                      {member.profileUrl && (
                        <a
                          href={member.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-all shrink-0"
                          title={
                            member.category === "OFFICIAL"
                              ? "View Official Profile"
                              : "View Announcement"
                          }
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 text-slate-500 space-y-3">
            <Users className="w-10 h-10 mx-auto text-slate-300" />
            <h3 className="text-base font-bold text-slate-800">
              {lang === "BN" ? "কোন টিম সদস্য খুঁজে পাওয়া যায়নি" : "No Team Members Found"}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {lang === "BN"
                ? "আপনার অনুসন্ধানের সাথে মিলে এমন কোন তথ্য পাওয়া যায়নি। অনুগ্রহ করে অন্য নাম বা ক্যাটাগরি দিয়ে চেষ্টা করুন।"
                : "No members matched your search query or selected category filter. Try clearing your filters or searching with a different term."}
            </p>
            <button
              onClick={() => {
                setSelectedCategory("ALL");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors"
            >
              {lang === "BN" ? "সকল ফিল্টার মুছুন" : "Clear All Filters"}
            </button>
          </div>
        )}

        {/* Back to Home Button */}
        <div className="pt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
          >
            <Home className="w-4 h-4 text-slate-600" />
            <span>{lang === "BN" ? "হোমপেইজে ফিরে যান" : "Back to Homepage"}</span>
          </Link>
        </div>
      </main>

      {/* 4. MEMBER DETAIL POPUP MODAL */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 font-bangla"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Image */}
            <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden shrink-0">
              <img
                src={selectedMember.image || "/logo.png"}
                alt={selectedMember.name}
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/logo.png";
                }}
              />
              <button
                onClick={() => setSelectedMember(null)}
                className="absolute top-3.5 right-3.5 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-3 left-3">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-white/95 text-slate-900 shadow-sm">
                  {selectedMember.category === "OFFICIAL"
                    ? (lang === "BN" ? "অফিসিয়াল টিম" : "Official Leadership")
                    : selectedMember.category === "INTERN"
                    ? (lang === "BN" ? "ইন্টার্ন স্কোয়াড" : "Intern Squad")
                    : (lang === "BN" ? "প্রফেশনাল ট্রেইনার" : "Certified Trainer")}
                </span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {lang === "BN"
                    ? selectedMember.name_bn || selectedMember.name
                    : selectedMember.name || selectedMember.name_bn}
                </h2>
                <p className="text-sm font-bold text-blue-600 mt-0.5">
                  {lang === "BN"
                    ? selectedMember.role_bn || selectedMember.role
                    : selectedMember.role || selectedMember.role_bn}
                </p>
                {selectedMember.department && (
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {lang === "BN"
                      ? selectedMember.department_bn || selectedMember.department
                      : selectedMember.department || selectedMember.department_bn}
                  </p>
                )}
              </div>

              {selectedMember.bio && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>{lang === "BN" ? "পরিচিতি ও বিবরণ" : "Profile & Responsibilities"}</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {lang === "BN"
                      ? selectedMember.bio_bn || selectedMember.bio
                      : selectedMember.bio || selectedMember.bio_bn}
                  </p>
                </div>
              )}

              {/* Contact info */}
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                {selectedMember.email && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{lang === "BN" ? "ইমেইল:" : "Email:"}</span>
                    <a
                      href={`mailto:${selectedMember.email}`}
                      className="font-mono text-blue-600 hover:underline font-bold"
                    >
                      {selectedMember.email}
                    </a>
                  </div>
                )}
                {selectedMember.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{lang === "BN" ? "ফোন:" : "Phone:"}</span>
                    <a
                      href={`tel:${selectedMember.phone}`}
                      className="font-mono text-emerald-700 hover:underline font-bold"
                    >
                      {selectedMember.phone}
                    </a>
                  </div>
                )}
              </div>

              {selectedMember.profileUrl && (
                <a
                  href={selectedMember.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>{lang === "BN" ? "অফিসিয়াল প্রোফাইল দেখুন" : "View Full Profile / Announcement"}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 font-bangla mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <div>
            <strong>BUBT TAFE Training Center</strong> —{" "}
            {lang === "BN"
              ? "মিরপুর-২, ঢাকা-১২১৬ | ফোন: +8801935734566"
              : "Mirpur-2, Dhaka-1216 | Helpline: +8801935734566"}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-600 hover:text-blue-600 font-semibold">
              {lang === "BN" ? "হোম পেইজ" : "Home"}
            </Link>
            <Link href="/#courses" className="text-slate-600 hover:text-blue-600 font-semibold">
              {lang === "BN" ? "কোর্সসমূহ" : "Courses"}
            </Link>
            <Link href="/verify" className="text-slate-600 hover:text-blue-600 font-semibold">
              {lang === "BN" ? "সার্টিফিকেট যাচাই" : "Verify Certificate"}
            </Link>
            <Link href="/apply" className="text-slate-600 hover:text-blue-600 font-semibold">
              {lang === "BN" ? "অনলাইন ভর্তি" : "Apply Online"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

