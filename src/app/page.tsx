"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { crmStore, normalizeCourseHours } from "../lib/store";
import { Course, NoticeItem, LandingPageSettings } from "../lib/types";
import { formatBDT } from "../lib/utils";
import { syncService } from "../lib/syncService";
import StudentCounselorWidget from "../components/StudentCounselorWidget";
import { translations } from "../lib/translations";
import {
  BubtUniversityAdmissionSection,
} from "../components/BubtUniversityAdmissionAd";
import {
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Clock,
  Calendar,
  Award,
  PhoneCall,
  Mail,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Building2,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  Languages,
  Code2,
  Facebook,
  Bell,
  Megaphone,
  Target,
  Compass,
  Laptop,
  Info,
  Users,
  ChevronLeft,
  Play,
  Pause,
  Maximize2,
  ExternalLink,
  Image as ImageIcon,
  Search,
  UserCheck,
  Briefcase,
  Headphones,
  PenTool,
} from "lucide-react";

export default function PublicLandingPage() {
  const [courses, setCourses] = useState<Course[]>(crmStore.courses);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lang, setLang] = useState<"BN" | "EN">("EN");
  const [landingSettings, setLandingSettings] = useState<LandingPageSettings>(crmStore.landingSettings);
  const [notices, setNotices] = useState<NoticeItem[]>(crmStore.notices);
  const [selectedNoticeModal, setSelectedNoticeModal] = useState<NoticeItem | null>(null);
  const [isNoticeListModalOpen, setIsNoticeListModalOpen] = useState(false);
  const [showIeltsPopup, setShowIeltsPopup] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDismissed = sessionStorage.getItem("bubt_dismissed_ielts_popup");
    const popupConfig = landingSettings.ieltsPopup;
    if (popupConfig?.enabled !== false && !isDismissed) {
      const timer = setTimeout(() => {
        setShowIeltsPopup(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [landingSettings.ieltsPopup]);

  const handleDismissIeltsPopup = () => {
    setShowIeltsPopup(false);
    sessionStorage.setItem("bubt_dismissed_ielts_popup", "true");
  };

  // Showcase state
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string; category?: string; desc?: string } | null>(null);

  // Team state
  const [teamCategory, setTeamCategory] = useState<"ALL" | "OFFICIAL" | "INTERN" | "TRAINER">("ALL");
  const [teamSearchQuery, setTeamSearchQuery] = useState("");

  useEffect(() => {
    const loadLandingData = () => {
      setCourses([...crmStore.courses]);
      setLang(crmStore.currentLanguage || "EN");
      setLandingSettings({ ...crmStore.landingSettings });
      setNotices([...crmStore.notices]);
    };
    crmStore.reload();
    loadLandingData();
    const unsub = crmStore.subscribe(loadLandingData);
    const cleanupRealtime = syncService.initRealtimeListeners();
    const handlePageShow = () => {
      crmStore.reload();
      loadLandingData();
    };
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("popstate", handlePageShow);
    return () => {
      unsub();
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("popstate", handlePageShow);
      if (cleanupRealtime) cleanupRealtime();
    };
  }, []);

  const handleToggleLanguage = () => {
    crmStore.toggleLanguage();
  };

  const activeNotices = notices.filter((n) => n.isActive);

  const dict = translations[lang] || translations.EN;

  // Team & Showcase configurations with fallbacks
  const teamConfig = landingSettings.team || {
    badge: "আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম",
    badge_en: "Meet Our Officials, Interns & Certified Trainers",
    title: "দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল",
    title_en: "Empowering Careers with Expert Leadership & Mentorship",
    subtitle: "BUBT TAFE Leadership, Operations & Mentorship Wing",
    subtitle_en: "Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence.",
    members: [],
  };

  const showcaseConfig = landingSettings.showcase || {
    badge: "আমাদের আধুনিক ক্যাম্পাস ও হ্যান্ডস-অন ল্যাব শোকেস",
    badge_en: "State-of-the-Art Labs & Dynamic Campus Showcase",
    title: "বাস্তবমুখী প্রশিক্ষণ ল্যাব ও প্রাণবন্ত ক্যাম্পাস লাইফ",
    title_en: "Experience Our World-Class Labs, Campus & Highlights",
    subtitle: "High-Tech Facilities & Practical Student Training Highlights",
    subtitle_en: "Explore our dedicated computer facilities, authorized British Council exam rooms, and vibrant vocational bootcamp moments.",
    slides: [],
  };

  const rawSlides = showcaseConfig.slides || [];
  const filteredSlides = rawSlides;

  const safeSlideIdx = filteredSlides.length > 0 ? activeSlideIdx % filteredSlides.length : 0;
  const currentSlide = filteredSlides[safeSlideIdx];

  // Auto-play timer for showcase slides
  useEffect(() => {
    if (!isAutoPlaying || filteredSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % filteredSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoPlaying, filteredSlides.length]);

  const rawMembers = teamConfig.members || [];
  const filteredMembers = rawMembers.filter((m) => {
    const matchesCategory = teamCategory === "ALL" || m.category === teamCategory;
    const query = teamSearchQuery.toLowerCase().trim();
    if (!query) return matchesCategory;
    const nameMatch = m.name?.toLowerCase().includes(query) || m.name_bn?.toLowerCase().includes(query);
    const roleMatch = m.role?.toLowerCase().includes(query) || m.role_bn?.toLowerCase().includes(query);
    const deptMatch = m.department?.toLowerCase().includes(query) || m.department_bn?.toLowerCase().includes(query);
    return matchesCategory && (nameMatch || roleMatch || deptMatch);
  });

  const t = {
    officialBadge: dict.nav.officialBadge,
    universityName:
      lang === "BN"
        ? "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT) — টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন ট্রেনিং সেন্টার"
        : "Bangladesh University of Business and Technology (BUBT) — Technical & Further Education Training Center",
    wingBadge:
      (lang === "EN" ? landingSettings.heroBadge_en : landingSettings.heroBadge) ||
      dict.landing.heroBadge,
    heroTitle1:
      (lang === "EN" ? landingSettings.heroTitle1_en : landingSettings.heroTitle1) ||
      dict.landing.heroTitle1,
    heroTitle2:
      (lang === "EN" ? landingSettings.heroTitle2_en : landingSettings.heroTitle2) ||
      dict.landing.heroTitle2,
    heroDesc:
      (lang === "EN" ? landingSettings.heroDesc_en : landingSettings.heroDesc) ||
      dict.landing.heroDesc,
    applyBtn: dict.landing.applyBtn,
    exploreBtn: dict.landing.exploreBtn,
    stat1: dict.landing.stat1,
    stat2: dict.landing.stat2,
    stat3: dict.landing.stat3,
    coursesHeading: dict.landing.coursesHeading,
    coursesSub: dict.landing.coursesSub,
    schedule: dict.landing.schedule,
    fee: dict.landing.fee,
    seats: dict.landing.seats,
    applyCourseBtn: dict.landing.applyCourseBtn,
    ieltsTitle: dict.landing.ieltsTitle,
    ieltsDesc: dict.landing.ieltsDesc,
    campusTitle: dict.landing.campusTitle,
    campusAddress: dict.landing.campusAddress,
    hours: dict.landing.hours,
    staffLogin: dict.landing.staffLogin,
    enrollOnline: dict.nav.applyNow,
  };

  const aboutData = {
    badge: (lang === "EN" ? landingSettings.aboutTrainingCenter.badge_en : landingSettings.aboutTrainingCenter.badge) || dict.aboutCenter.badge,
    title: (lang === "EN" ? landingSettings.aboutTrainingCenter.title_en : landingSettings.aboutTrainingCenter.title) || dict.aboutCenter.title,
    subtitle: (lang === "EN" ? landingSettings.aboutTrainingCenter.subtitle_en : landingSettings.aboutTrainingCenter.subtitle) || dict.aboutCenter.subtitle,
    mainDescription: (lang === "EN" ? landingSettings.aboutTrainingCenter.mainDescription_en : landingSettings.aboutTrainingCenter.mainDescription) || dict.aboutCenter.mainDescription,
    secondaryDescription: (lang === "EN" ? landingSettings.aboutTrainingCenter.secondaryDescription_en : landingSettings.aboutTrainingCenter.secondaryDescription) || dict.aboutCenter.secondaryDescription,
    visionTitle: dict.aboutCenter.visionTitle,
    visionText: (lang === "EN" ? landingSettings.aboutTrainingCenter.vision_en : landingSettings.aboutTrainingCenter.vision) || dict.aboutCenter.visionText,
    missionTitle: dict.aboutCenter.missionTitle,
    missionText: (lang === "EN" ? landingSettings.aboutTrainingCenter.mission_en : landingSettings.aboutTrainingCenter.mission) || dict.aboutCenter.missionText,
    stats: (landingSettings.aboutTrainingCenter.stats || []).map((st) => ({
      value: (lang === "EN" && st.value_en) ? st.value_en : st.value,
      label: (lang === "EN" && st.label_en) ? st.label_en : st.label,
    })),
    facilities: (landingSettings.aboutTrainingCenter.facilities || []).map((fac, idx) => ({
      id: fac.id || `fac-${idx}`,
      title: (lang === "EN" && fac.title_en) ? fac.title_en : fac.title,
      description: (lang === "EN" && fac.description_en) ? fac.description_en : fac.description,
    })),
    ctaTitle: dict.aboutCenter.ctaTitle,
    ctaSub: dict.aboutCenter.ctaSub,
    ctaBtn: dict.aboutCenter.ctaBtn,
    coreHighlights: dict.aboutCenter.coreHighlights,
    highlightsBadge: dict.aboutCenter.highlightsBadge,
  };

  return (
    <div className="w-full min-h-screen bg-white font-sans selection:bg-blue-100 selection:text-bubt-navy overflow-x-hidden">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="w-full bg-bubt-navy text-white py-1.5 sm:py-2 px-3 sm:px-4 text-xs font-medium border-b border-blue-950/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wide truncate">
              {t.officialBadge}
            </span>
            <span className="hidden md:inline text-xs text-slate-200 truncate font-bangla">
              {t.universityName}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-slate-300 text-[11px] shrink-0">
            <a href="tel:+8801935734566" className="flex items-center gap-1 hover:text-white transition-colors">
              <PhoneCall className="w-3 h-3 text-amber-300 shrink-0" />
              <span>+8801935734566</span>
            </a>
            <span className="hidden sm:inline">•</span>
            {/* Facebook Link */}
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
            {/* Language Switcher */}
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

      {/* 2. NAVIGATION HEADER */}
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
                  {lang === "BN" ? "টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন" : "Technical & Further Education"}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links — Expandable Icon Dock (Icon visible, text expands on hover) */}
            <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/70 font-bangla shrink-0">
              <a
                href="#courses"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}
              >
                <BookOpen className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}
                </span>
              </a>

              <a
                href="#bubt-admission"
                className="group flex items-center px-3 py-2 rounded-xl text-indigo-600 hover:bg-indigo-600 hover:text-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "BUBT ডিগ্রি ভর্তি" : "BUBT Degree Admission"}
              >
                <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[170px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "BUBT ডিগ্রি ভর্তি" : "BUBT Degree Admission"}
                </span>
              </a>

              <a
                href="#about"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Center"}
              >
                <Building2 className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Center"}
                </span>
              </a>

              <a
                href="#showcase"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ল্যাব ও ক্যাম্পাস শোকেস" : "Labs & Campus Showcase"}
              >
                <ImageIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ল্যাব ও ক্যাম্পাস" : "Labs & Campus"}
                </span>
              </a>

              <a
                href="#team"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "আমাদের টিম" : "Our Team"}
              >
                <Users className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "আমাদের টিম" : "Our Team"}
                </span>
              </a>

              <a
                href="#british-council"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}
              >
                <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                  {lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}
                </span>
              </a>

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
              {/* Language Switcher (Icon + hover expand on desktop) */}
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

              {/* Verify Certificate Button (Icon pill that expands text on hover) */}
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
                <span>{t.enrollOnline}</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>

              {/* Hamburger Button (Visible below LG screens < 1024px) */}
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

        {/* Mobile / Tablet Dropdown Drawer (Below LG) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 sm:px-6 py-4 space-y-3 animate-in slide-in-from-top-2 font-bangla shadow-xl">
            <nav className="flex flex-col space-y-1 text-sm font-semibold text-slate-700">
              <a
                href="#courses"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="#bubt-admission"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-indigo-50 text-indigo-700 flex items-center justify-between font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>{lang === "BN" ? "BUBT ডিগ্রি ভর্তি (Undergrad/Grad)" : "BUBT Degree Admission"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-indigo-400" />
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Training Center"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="#showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ল্যাব ও ক্যাম্পাস শোকেস" : "Labs & Campus Showcase"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="#team"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span>{lang === "BN" ? "আমাদের টিম (কর্মকর্তা, ইন্টার্ন, ট্রেইনার)" : "Our Team (Officials, Interns, Trainers)"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
              <a
                href="#british-council"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "ব্রিটিশ কাউন্সিল IELTS" : "IELTS Partnership"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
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
              <a
                href="https://www.facebook.com/bubttafe"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl hover:bg-blue-50 text-blue-600 flex items-center justify-between font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <Facebook className="w-4 h-4" />
                  <span>Facebook Page</span>
                </span>
                <ChevronRight className="w-4 h-4 text-blue-600" />
              </a>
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
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-center font-bold text-xs shadow-md flex items-center justify-center gap-1.5"
              >
                <span>{t.applyBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Language Switcher in Mobile Drawer */}
              <button
                type="button"
                onClick={() => {
                  handleToggleLanguage();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-center font-bold text-xs flex items-center justify-center gap-2 transition-colors font-bangla"
              >
                <Languages className="w-4 h-4 text-blue-600" />
                <span>
                  {lang === "BN" ? "Switch Language: English" : "Switch Language: বাংলা"}
                </span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 3. HERO SECTION (Enlango Reference Design — Desktop & Mobile Optimized) */}
      <section className="w-full bg-white py-10 sm:py-16 lg:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-center">
            {/* Left Column: Editorial Typography, Pill CTA & Bottom Stats */}
            <div className="lg:col-span-6 min-w-0 space-y-5 sm:space-y-7 text-center lg:text-left">
              {/* Top Wing Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 shadow-2xs text-[11px] sm:text-xs font-semibold text-slate-700 font-bangla max-w-full">
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 shrink-0" />
                <span className="truncate">{t.wingBadge}</span>
              </div>

              {/* Clean Professional Headline */}
              <div>
                {lang === "BN" ? (
                  landingSettings.heroTitle1 &&
                  landingSettings.heroTitle1 !== "কর্মমুখী দক্ষতায় গড়ুন উজ্জ্বল ভবিষ্যৎ" ? (
                    <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-950 tracking-tight leading-[1.22] font-bangla">
                      <span className="block">{landingSettings.heroTitle1}</span>
                      <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                        {landingSettings.heroTitle2}
                      </span>
                    </h1>
                  ) : (
                    <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-950 tracking-tight leading-[1.22] font-bangla">
                      <span className="block">কর্মমুখী দক্ষতায় গড়ুন</span>
                      <span className="block">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                          উজ্জ্বল ভবিষ্যৎ
                        </span>{" "}
                        BUBT TAFE
                      </span>
                      <span className="block text-slate-950">ট্রেনিং সেন্টারে</span>
                    </h1>
                  )
                ) : (landingSettings.heroTitle1_en &&
                    landingSettings.heroTitle1_en !== "Master Industry Skills at") ||
                  (landingSettings.heroTitle1 &&
                    landingSettings.heroTitle1 !== "কর্মমুখী দক্ষতায় গড়ুন উজ্জ্বল ভবিষ্যৎ") ? (
                  <h1 className="text-[32px] sm:text-5xl lg:text-[56px] font-extrabold text-slate-950 tracking-[-0.03em] leading-[1.14]">
                    <span className="block">
                      {landingSettings.heroTitle1_en || landingSettings.heroTitle1}
                    </span>
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 mt-1">
                      {landingSettings.heroTitle2_en || landingSettings.heroTitle2}
                    </span>
                  </h1>
                ) : (
                  <h1 className="text-[32px] sm:text-5xl lg:text-[56px] font-extrabold text-slate-950 tracking-[-0.03em] leading-[1.14]">
                    <span className="block">Master Industry</span>
                    <span className="block my-0.5 sm:my-1">
                      <span>Skills at </span>
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600">
                        BUBT TAFE
                      </span>
                    </span>
                    <span className="block text-slate-950">Training Center</span>
                  </h1>
                )}
              </div>

              {/* Clean Subtitle */}
              <p className="text-slate-500 text-xs sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-bangla px-1 sm:px-0">
                {t.heroDesc}
              </p>

              {/* Pill Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1 font-bangla">
                <Link
                  href="/apply"
                  className="px-6 sm:px-7 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 transition-all flex items-center justify-center gap-2 group"
                >
                  <span>{lang === "BN" ? `${t.applyBtn} – ফ্রি কাউন্সেলিং` : "Get Started - Apply Now"}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href="/verify"
                  className="px-6 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200/90 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200/80 transition-all flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "সার্টিফিকেট যাচাই" : "Verify Certificate"}</span>
                </Link>
              </div>

              {/* Bottom 3 Clean Stats Row */}
              <div className="grid grid-cols-3 gap-2 sm:gap-10 pt-5 sm:pt-8 border-t border-slate-100 max-w-md mx-auto lg:mx-0 text-center lg:text-left font-bangla">
                <div>
                  <div className="text-xl sm:text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight font-sans">
                    100%
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
                    {t.stat1}
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight font-sans">
                    13+
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
                    {lang === "BN" ? "প্রফেশনাল কোর্স" : "Industry Courses"}
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl md:text-4xl font-extrabold text-slate-950 tracking-tight font-sans">
                    3.5K+
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1">
                    {lang === "BN" ? "সফল শিক্ষার্থী" : "Certified Students"}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Tall Rounded Portrait + Floating Interactive Glass/Blue Cards */}
            <div className="lg:col-span-6 min-w-0 flex items-center justify-center">
              <div className="relative w-full max-w-[440px] sm:max-w-[460px] sm:py-6 sm:px-6">
                {/* Soft Ambient Blue Glow Behind Image */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-blue-100/70 via-sky-50/40 to-transparent rounded-[40px] blur-2xl -z-10 pointer-events-none" />

                {/* Main Tall Rounded Image Frame */}
                <div className="relative rounded-[28px] sm:rounded-[32px] overflow-hidden bg-slate-100 border border-slate-200/70 shadow-2xl aspect-[4/4.6]">
                  <img
                    src={landingSettings.coverImage || "/hero-student.jpg"}
                    alt="BUBT TAFE Training Center"
                    className="w-full h-full object-cover object-[center_20%]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/hero-student.jpg";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent pointer-events-none" />

                  {/* Mobile-Only Top Badges inside image so they never clip on small screens */}
                  <div className="flex sm:hidden items-center justify-between gap-2 absolute top-3 inset-x-3 z-20 font-bangla">
                    <span className="bg-blue-600/95 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[11px] font-bold shadow-md">
                      100% Govt. &amp; BUBT Waiver
                    </span>
                    <span className="bg-white/95 backdrop-blur-md text-slate-900 px-3 py-1.5 rounded-full text-[11px] font-bold shadow-md flex items-center gap-1">
                      <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px]">✓</span>
                      <span>345+ Verified</span>
                    </span>
                  </div>

                  {/* Mobile-Only Bottom Overlay Card inside image */}
                  <div className="sm:hidden absolute bottom-3 inset-x-3 z-20 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-lg border border-slate-200/80 font-bangla">
                    <div className="text-xs font-bold text-slate-900 mb-2">
                      {lang === "BN" ? "আপনার পছন্দের স্কিল যুক্ত করুন" : "Add your career skills"}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Link
                        href="#courses"
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        + IELTS
                      </Link>
                      <Link
                        href="#courses"
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        + Python AI
                      </Link>
                      <Link
                        href="#courses"
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-300"
                      >
                        + Cyber &amp; IT
                      </Link>
                    </div>
                  </div>
                </div>

                {/* DESKTOP/TABLET FLOATING CARD 1: Top-Right Checkmark Pills */}
                <div className="hidden sm:flex flex-col gap-2 absolute top-10 -right-4 md:-right-8 z-20 animate-hero-float-1 font-bangla">
                  <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-full shadow-lg border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <span>{lang === "BN" ? "প্র্যাকটিক্যাল ল্যাব ব্যাচ" : "Practical Lab Batches"}</span>
                  </div>
                  <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-full shadow-lg border border-slate-200/80 flex items-center gap-2 text-xs font-bold text-slate-800">
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <span>{lang === "BN" ? "ওয়ান-টু-ওয়ান মেন্টরশিপ" : "One-to-One Mentorship"}</span>
                  </div>
                </div>

                {/* DESKTOP/TABLET FLOATING CARD 2: Mid-Left Blue Stat Badge */}
                <div className="hidden sm:block absolute top-[34%] -left-6 md:-left-10 z-20 bg-blue-600 text-white p-5 rounded-3xl shadow-xl shadow-blue-600/30 border border-blue-500 max-w-[180px] animate-hero-float-2 font-bangla">
                  <div className="text-3xl font-extrabold leading-none tracking-tight font-sans">
                    100%
                  </div>
                  <div className="text-xs text-blue-100 font-medium mt-1.5 leading-snug">
                    {lang === "BN"
                      ? "সরকারি ফ্রি কোর্স ও ১০% BUBT ওয়েভার"
                      : "Govt. Funded & BUBT Fee Waiver"}
                  </div>
                </div>

                {/* DESKTOP/TABLET FLOATING CARD 3: Bottom-Left White Card ("Add your career skills") */}
                <div className="hidden sm:block absolute bottom-12 -left-8 md:-left-12 z-20 bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-xl border border-slate-200/90 max-w-[265px] animate-hero-float-3 font-bangla">
                  <div className="text-sm font-bold text-slate-900 mb-2.5">
                    {lang === "BN" ? "আপনার পছন্দের স্কিল যুক্ত করুন" : "Add your career skills"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      href="#courses"
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-300 transition-colors"
                    >
                      + IELTS
                    </Link>
                    <Link
                      href="#courses"
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-300 transition-colors"
                    >
                      + Python AI
                    </Link>
                    <Link
                      href="#courses"
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-400 transition-colors"
                    >
                      + Cyber &amp; IT
                    </Link>
                  </div>
                </div>

                {/* DESKTOP/TABLET FLOATING CARD 4: Bottom-Right Blue Stat Badge */}
                <div className="hidden sm:block absolute -bottom-2 -right-4 md:-right-6 z-20 bg-blue-600 text-white p-5 rounded-3xl shadow-xl shadow-blue-600/30 border border-blue-500 max-w-[185px] animate-hero-float-1 font-bangla">
                  <div className="text-3xl font-extrabold leading-none tracking-tight font-sans">
                    345+
                  </div>
                  <div className="text-xs text-blue-100 font-medium mt-1.5 leading-snug">
                    {lang === "BN"
                      ? "অফিসিয়াল ভেরিফাইড সার্টিফিকেট"
                      : "Verified Student Certificates"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COURSES & BATCHES SECTION */}
      <section id="courses" className="w-full py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-2 font-bangla">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-bubt-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              {lang === "BN" ? "একাডেমিক প্রোগ্রামসমূহ" : "Academic Offerings"}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              {t.coursesHeading}
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">{t.coursesSub}</p>
          </div>

          {/* Course Cards Grid */}
          {(() => {
            const displayedCourses = showAllCourses ? courses : courses.slice(0, 6);
            return (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayedCourses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4 group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                            {course.code}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md ${
                              course.category === "GOVT"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-blue-50 text-bubt-blue"
                            }`}
                          >
                            {course.category === "GOVT"
                              ? (lang === "BN" ? "সরকারি স্কলারশিপ" : "Govt Funded")
                              : course.category}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-base sm:text-lg text-slate-900 group-hover:text-bubt-navy transition-colors leading-snug">
                          {course.title}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                          {course.description}
                        </p>

                        <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100 font-bangla">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{course.schedule}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span>{normalizeCourseHours(course.duration, course.totalHours, course.code)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase font-bangla">{t.fee}</div>
                            {course.fees === 0 ? (
                              <div className="text-sm sm:text-base font-black text-emerald-600">
                                {lang === "BN" ? "ফ্রি / সরকারি অনুদান" : "FREE (Govt. Funded)"}
                              </div>
                            ) : (
                              <div className="text-base sm:text-lg font-black text-slate-900">
                                {formatBDT(course.fees)}
                              </div>
                            )}
                          </div>

                          <div className="text-right">
                            <div className="text-[10px] text-slate-400 font-bold uppercase font-bangla">{t.seats}</div>
                            <div className="text-xs font-bold text-emerald-600">
                              {course.enrolledCount} / {course.seats}
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/apply?course=${encodeURIComponent(course.id)}`}
                          className="w-full py-2.5 sm:py-3 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 font-bangla"
                        >
                          <span>{t.applyCourseBtn}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* See More Courses Button (when > 6 courses) */}
                {courses.length > 6 && (
                  <div className="mt-12 flex justify-center font-bangla">
                    <button
                      type="button"
                      onClick={() => setShowAllCourses(!showAllCourses)}
                      className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-bubt-navy hover:bg-blue-900 text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-xl transition-all cursor-pointer group"
                    >
                      <span>
                        {showAllCourses
                          ? (lang === "BN" ? "কম কোর্স দেখুন" : "Show Fewer Courses")
                          : (lang === "BN" ? `সব কোর্স দেখুন (${courses.length}টি)` : `See More Courses (${courses.length} Total)`)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-amber-300 transition-transform duration-300 ${
                          showAllCourses ? "rotate-180" : "group-hover:translate-y-0.5"
                        }`}
                      />
                    </button>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </section>

      {/* 4.5 BUBT MAIN UNIVERSITY DEGREE ADMISSION & RANKINGS ACCREDITATION SHOWCASE */}
      <div id="bubt-admission">
        <BubtUniversityAdmissionSection lang={lang} />
      </div>

      {/* 5. ABOUT TRAINING CENTER SECTION */}
      <section id="about" className="w-full py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-2 font-bangla">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-bubt-blue bg-blue-50 px-3 py-1 rounded-full border border-blue-200 inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-bubt-blue" />
              <span>{aboutData.badge}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              {aboutData.title}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-semibold">
              {aboutData.subtitle}
            </p>
          </div>

          {/* Overview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Narrative Column */}
            <div className="lg:col-span-6 space-y-6 font-bangla">
              <div className="space-y-4 text-slate-600 text-xs sm:text-sm leading-relaxed">
                <p className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 font-medium text-slate-800">
                  {aboutData.mainDescription}
                </p>
                <p>
                  {aboutData.secondaryDescription}
                </p>
              </div>

              {/* Mission & Vision Dual Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-200/80 space-y-2 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-bubt-navy text-amber-300 flex items-center justify-center font-bold">
                    <Target className="w-4 h-4" />
                  </div>
                  <h4 className="font-extrabold text-sm text-bubt-navy">{aboutData.visionTitle}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {aboutData.visionText}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/40 border border-amber-200/80 space-y-2 shadow-2xs">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                    <Compass className="w-4 h-4" />
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900">{aboutData.missionTitle}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {aboutData.missionText}
                  </p>
                </div>
              </div>

              {/* Training Center Key Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
                {aboutData.stats.map((st, i) => (
                  <div key={i} className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200/60">
                    <div className="text-lg sm:text-xl font-black text-bubt-navy">{st.value}</div>
                    <div className="text-[10px] text-slate-500 font-bold mt-0.5">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Facilities & Pillars Column */}
            <div className="lg:col-span-6 space-y-4 font-bangla">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {aboutData.coreHighlights}
                </span>
                <span className="text-[11px] font-bold text-bubt-blue bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  {aboutData.highlightsBadge}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {aboutData.facilities.map((fac, idx) => (
                  <div
                    key={fac.id || idx}
                    className="p-5 rounded-2xl border border-slate-200/90 hover:border-bubt-blue/50 hover:shadow-md transition-all bg-white group space-y-2.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-bubt-navy group-hover:bg-bubt-navy group-hover:text-amber-300 transition-colors flex items-center justify-center font-bold text-sm">
                      {idx === 0 ? (
                        <Laptop className="w-4 h-4" />
                      ) : idx === 1 ? (
                        <Award className="w-4 h-4" />
                      ) : idx === 2 ? (
                        <Code2 className="w-4 h-4" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" />
                      )}
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-bubt-navy transition-colors">
                      {fac.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {fac.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Call-to-action box */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-bubt-navy text-white flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 shadow-md">
                <div>
                  <div className="font-black text-sm">
                    {aboutData.ctaTitle}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    {aboutData.ctaSub}
                  </div>
                </div>
                <Link
                  href="/apply"
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow whitespace-nowrap"
                >
                  <span>{aboutData.ctaBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CAMPUS, LABS & TRAINING HIGHLIGHTS SHOWCASE SLIDES */}
      <section id="showcase" className="w-full py-16 sm:py-24 bg-slate-900 text-white relative overflow-hidden">
        {/* Background ambient glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-extrabold uppercase tracking-wider">
              <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>
                {lang === "BN" ? showcaseConfig.badge : (showcaseConfig.badge_en || showcaseConfig.badge)}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {lang === "BN" ? showcaseConfig.title : (showcaseConfig.title_en || showcaseConfig.title)}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {lang === "BN" ? showcaseConfig.subtitle : (showcaseConfig.subtitle_en || showcaseConfig.subtitle)}
            </p>
          </div>

          {/* Interactive Slideshow Carousel */}
          {filteredSlides.length > 0 ? (
            <div className="space-y-4">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl group">
                {/* Main Slide Image */}
                <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden bg-slate-950">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Dark subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-transparent to-transparent hidden sm:block" />

                  {/* Top Bar Controls Inside Slide */}
                  <div className="absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 flex items-center justify-between z-10 gap-2">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      {(currentSlide.badge || currentSlide.badge_en) && (
                        <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-slate-900/80 text-amber-300 border border-amber-400/30 text-[10px] sm:text-[11px] font-bold backdrop-blur-md truncate max-w-[200px] sm:max-w-none">
                          {lang === "BN" ? (currentSlide.badge || currentSlide.badge_en) : (currentSlide.badge_en || currentSlide.badge)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      {/* Play/Pause Toggle */}
                      <button
                        onClick={() => setIsAutoPlaying((prev) => !prev)}
                        className="p-1.5 sm:p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 backdrop-blur-md transition-all"
                        title={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
                      >
                        {isAutoPlaying ? <Pause className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> : <Play className="w-3 sm:w-3.5 h-3 sm:h-3.5" />}
                      </button>

                      {/* Zoom Lightbox */}
                      <button
                        onClick={() =>
                          setLightboxImage({
                            src: currentSlide.image,
                            title: lang === "BN" ? currentSlide.title : (currentSlide.title_en || currentSlide.title),
                            category: currentSlide.category,
                            desc: lang === "BN" ? currentSlide.description : (currentSlide.description_en || currentSlide.description),
                          })
                        }
                        className="p-1.5 sm:p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 backdrop-blur-md transition-all flex items-center gap-1.5 text-xs font-semibold"
                        title="View Fullscreen"
                      >
                        <Maximize2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                        <span className="hidden sm:inline text-[11px]">{lang === "BN" ? "বড় করে দেখুন" : "Fullscreen"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Left & Right Navigation Arrows */}
                  {filteredSlides.length > 1 && (
                    <>
                      <button
                        onClick={() => setActiveSlideIdx((prev) => (prev - 1 + filteredSlides.length) % filteredSlides.length)}
                        className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-md border border-slate-700/80 shadow-lg transition-all opacity-80 sm:opacity-90 group-hover:opacity-100 z-10"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        onClick={() => setActiveSlideIdx((prev) => (prev + 1) % filteredSlides.length)}
                        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-900/80 hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-md border border-slate-700/80 shadow-lg transition-all opacity-80 sm:opacity-90 group-hover:opacity-100 z-10"
                        aria-label="Next slide"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}

                  {/* Bottom Content Banner Inside Slide */}
                  <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-8 z-10 space-y-1 sm:space-y-2 max-w-3xl">
                    <h3 className="text-base sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight line-clamp-1 sm:line-clamp-none">
                      {lang === "BN" ? currentSlide.title : (currentSlide.title_en || currentSlide.title)}
                    </h3>
                    <p className="text-[11px] sm:text-sm text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none font-bangla">
                      {lang === "BN" ? currentSlide.description : (currentSlide.description_en || currentSlide.description)}
                    </p>
                  </div>
                </div>

                {/* Progress bar across bottom of main slide */}
                {isAutoPlaying && filteredSlides.length > 1 && (
                  <div className="w-full bg-slate-800 h-1 overflow-hidden">
                    <div
                      key={safeSlideIdx}
                      className="bg-blue-500 h-full w-full animate-[progress_4.5s_linear]"
                    />
                  </div>
                )}
              </div>

              {/* Thumbnail Strip / Slide Selectors */}
              {filteredSlides.length > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto py-2 px-1">
                  {filteredSlides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`relative rounded-xl overflow-hidden shrink-0 transition-all border-2 ${
                        idx === safeSlideIdx
                          ? "border-blue-500 scale-105 shadow-md shadow-blue-500/20"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                      style={{ width: "80px", height: "48px" }}
                      title={s.title}
                    >
                      <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-sm">
              {lang === "BN" ? "এই ক্যাটাগরিতে কোন স্লাইড যুক্ত করা হয়নি।" : "No slides found for this category."}
            </div>
          )}
        </div>
      </section>

      {/* 7. OUR TEAM (OFFICIALS, INTERNS, TRAINERS) */}
      <section id="team" className="w-full py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 font-bangla">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-extrabold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              <span>
                {lang === "BN" ? teamConfig.badge : (teamConfig.badge_en || teamConfig.badge)}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {lang === "BN" ? teamConfig.title : (teamConfig.title_en || teamConfig.title)}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === "BN" ? teamConfig.subtitle : (teamConfig.subtitle_en || teamConfig.subtitle)}
            </p>

            {/* Category Selector Tabs & Search */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 w-full">
              <div className="w-full sm:w-auto flex flex-wrap items-center justify-center p-1 sm:p-1.5 rounded-2xl bg-slate-100 border border-slate-200 gap-1 sm:gap-1.5">
                {[
                  { key: "ALL", label_bn: "সকল সদস্য", label_en: "All Members" },
                  { key: "OFFICIAL", label_bn: "অফিসিয়াল টিম", label_en: "Officials" },
                  { key: "INTERN", label_bn: "ইন্টার্ন স্কোয়াড", label_en: "Interns" },
                  { key: "TRAINER", label_bn: "প্রফেশনাল ট্রেইনার", label_en: "Trainers" },
                ].map((cat) => {
                  const count = cat.key === "ALL" ? rawMembers.length : rawMembers.filter((m) => m.category === cat.key).length;
                  const active = teamCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      onClick={() => setTeamCategory(cat.key as any)}
                      className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 ${
                        active
                          ? "bg-white text-blue-700 shadow-xs font-extrabold ring-1 ring-slate-200"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                      }`}
                    >
                      <span>{lang === "BN" ? cat.label_bn : cat.label_en}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${active ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600"}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={teamSearchQuery}
                  onChange={(e) => setTeamSearchQuery(e.target.value)}
                  placeholder={lang === "BN" ? "নাম বা পদবি দিয়ে খুঁজুন..." : "Search by name or role..."}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-slate-50 focus:bg-white transition-all text-slate-900"
                />
                {teamSearchQuery && (
                  <button
                    onClick={() => setTeamSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Members Cards Grid */}
          {filteredMembers.length > 0 ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMembers.slice(0, 8).map((member) => {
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

                  const displayName = lang === "BN" ? (member.name_bn || member.name) : (member.name || member.name_bn);
                  const displayRole = lang === "BN" ? (member.role_bn || member.role) : (member.role || member.role_bn);
                  const displayDept = lang === "BN" ? (member.department_bn || member.department) : (member.department || member.department_bn);
                  const displayBio = lang === "BN" ? (member.bio_bn || member.bio) : (member.bio || member.bio_bn);

                  return (
                    <div
                      key={member.id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group hover:-translate-y-1"
                    >
                      {/* Top Image Banner */}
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
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shadow-xs backdrop-blur-md ${badgeColor}`}>
                            {categoryLabel}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 font-bangla">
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

                        {/* Card Footer Actions */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 min-w-0">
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
                              title={member.category === "OFFICIAL" ? "View BUBT Profile" : "View Announcement"}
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

              {/* Show More Button linking to the complete /team page */}
              <div className="pt-4 text-center font-bangla">
                <Link
                  href="/team"
                  className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-300 group cursor-pointer"
                >
                  <span>
                    {lang === "BN"
                      ? "সকল টিম সদস্য ও পূর্ণাঙ্গ বিবরণ দেখুন (Show More)"
                      : "View All Team Members & Full Profiles (Show More)"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-mono font-bold">
                    {rawMembers.length}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 space-y-2">
              <Users className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-sm font-semibold">
                {lang === "BN" ? "কোন টিম সদস্য খুঁজে পাওয়া যায়নি।" : "No team members found matching your search."}
              </p>
              {teamSearchQuery && (
                <button
                  onClick={() => setTeamSearchQuery("")}
                  className="text-xs text-blue-600 hover:underline font-bold"
                >
                  {lang === "BN" ? "অনুসন্ধান ফিল্টার মুছুন" : "Clear search filter"}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 8. BRITISH COUNCIL IELTS PARTNERSHIP & OFFICIAL IELTS MOCK TEST PORTAL */}
      <section id="british-council" className="w-full py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Dedicated IELTS Mock Test Portal Showcase Card */}
          <div className="relative overflow-hidden rounded-3xl bg-[#080e22] text-white p-6 sm:p-10 lg:p-12 shadow-2xl border border-slate-800">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#D4614B]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Content */}
              <div className="lg:col-span-7 space-y-5 text-center lg:text-left font-bangla">
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#D4614B] text-white font-extrabold text-[11px] uppercase tracking-wider">
                    {lang === "BN" ? "কম্পিউটার-ডেলিভারড মক পোর্টাল" : "Computer-Delivered Exam Portal"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-amber-300 border border-white/15 font-bold text-[11px]">
                    {t.stat3}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white">
                  {lang === "BN"
                    ? "IELTS Academy BUBT — অফিসিয়াল মক টেস্ট ও সিমুলেশন পোর্টাল"
                    : "IELTS Academy BUBT — Official Mock Test & Examination Portal"}
                </h2>

                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  {lang === "BN"
                    ? "বিইউবিটি তাফে ট্রেনিং সেন্টারের নিজস্ব কম্পিউটার-ডেলিভারড IELTS মক টেস্ট পোর্টালে (Cambridge 10–21 Archive) অংশগ্রহণ করুন। Listening, Reading, Writing (Automated NLP Evaluation) ও Speaking মডিউলে পূর্ণাঙ্গ পরীক্ষা দিয়ে অফিসিয়াল Test Report Form (TRF) সংগ্রহ করুন।"
                    : "Experience authentic computer-delivered IELTS mock examinations powered by BUBT TAFE. Practice with the complete Cambridge IELTS 10–21 Archive across Listening, Reading, Writing (instant NLP band scoring), and Speaking with certified faculty evaluation and physical Test Report Form (TRF) certification at Room 703, Building 05."}
                </p>

                {/* 4 Skill Module Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-left">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs font-extrabold text-sky-400">Listening</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">40 Qs · Auto-Scored</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs font-extrabold text-emerald-400">Reading</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">3 Passages · Academic/GT</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs font-extrabold text-amber-400">Writing</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Task 1 &amp; 2 · AI Rubric</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs font-extrabold text-purple-400">Speaking</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Audio Lab &amp; Room 703</div>
                  </div>
                </div>

                {/* Action Redirect Buttons to 2nd Website */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-2">
                  <Link
                    href="/ielts-portal"
                    className="px-7 py-3.5 rounded-full bg-[#D4614B] hover:bg-[#BF5340] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-[#D4614B]/30 transition-all flex items-center justify-center gap-2 group"
                  >
                    <span>
                      {lang === "BN"
                        ? "IELTS মক টেস্ট পোর্টালে প্রবেশ করুন"
                        : "Launch IELTS Mock Test Portal"}
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/ielts-portal/tests"
                    className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm border border-white/15 transition-all flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4 text-amber-300" />
                    <span>
                      {lang === "BN" ? "Cambridge 10–21 আর্কাইভ" : "Cambridge 10–21 Archive"}
                    </span>
                  </Link>
                </div>
              </div>

              {/* Right Interactive Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/15 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-[#D4614B] font-bold">
                        IELTS Academy BUBT
                      </div>
                      <div className="text-base font-extrabold text-white mt-0.5">
                        Cambridge CD-IELTS Simulator
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                      LIVE PORTAL
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-300">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                      <span>Cambridge Volumes Available</span>
                      <span className="font-mono font-bold text-white">Vol. 10 – Vol. 21</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                      <span>Instant Band Calculator &amp; Essay AI</span>
                      <span className="font-mono font-bold text-emerald-400">Included Free</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                      <span>Official Sealed TRF Collection</span>
                      <span className="font-mono font-bold text-amber-300">Room 703, Bldg 05</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <Link
                      href="/ielts-portal"
                      className="flex-1 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span>{lang === "BN" ? "মক টেস্ট দিন" : "Start Free Mock Test"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/apply?course=course-1"
                      className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span>{lang === "BN" ? "IELTS কোর্সে ভর্তি" : "Enroll in IELTS Course"}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT & LOCATION FOOTER */}
      <footer id="contact" className="w-full bg-slate-950 text-slate-300 border-t border-slate-800/80 font-bangla">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1: Brand & Institutional Identity (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
                  <img src="/logo.png" alt="BUBT TAFE Logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-extrabold text-lg text-white tracking-tight">BUBT</span>
                    <span className="font-extrabold text-lg text-blue-400 tracking-tight">TAFE</span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">
                    {lang === "BN" ? "টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন" : "Technical & Further Education"}
                  </div>
                </div>
              </div>

              <p className="text-slate-400 leading-relaxed text-xs max-w-sm">
                {lang === "BN"
                  ? "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT)-এর অফিসিয়াল ভোকেশনাল, আইটি এবং ব্রিটিশ কাউন্সিল অনুমোদিত IELTS ট্রেনিং সেন্টার।"
                  : "The official vocational, IT, and British Council partnered IELTS training wing of Bangladesh University of Business and Technology (BUBT)."}
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href="https://www.facebook.com/bubttafe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 text-xs font-semibold text-slate-200 hover:text-white transition-all"
                >
                  <Facebook className="w-3.5 h-3.5 text-blue-400" />
                  <span>fb.com/bubttafe</span>
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{lang === "BN" ? "ব্রিটিশ কাউন্সিল পার্টনার" : "British Council Partner"}</span>
                </span>
              </div>
            </div>

            {/* Column 2: Quick Portals & Links (3 cols) */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="font-bold text-white uppercase text-[11px] tracking-widest">
                {lang === "BN" ? "পোর্টাল ও নেভিগেশন" : "Portals & Navigation"}
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <a href="#courses" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "কোর্স ও ব্যাচসমূহ" : "Courses & Batches"}</span>
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "ট্রেনিং সেন্টার পরিচিতি" : "About Training Center"}</span>
                  </a>
                </li>
                <li>
                  <a href="#showcase" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "ল্যাব ও ক্যাম্পাস শোকেস" : "Labs & Campus Showcase"}</span>
                  </a>
                </li>
                <li>
                  <a href="#team" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "আমাদের টিম (অফিসিয়াল, ইন্টার্ন ও ট্রেইনার)" : "Our Team (Officials, Interns, Trainers)"}</span>
                  </a>
                </li>
                <li>
                  <Link href="/ielts-portal" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "IELTS মক টেস্ট পোর্টাল (CD-IELTS)" : "IELTS Mock Test Portal (CD-IELTS)"}</span>
                  </Link>
                </li>
                <li>
                  <Link href="/verify" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "সার্টিফিকেট ভেরিফিকেশন পোর্টাল" : "Certificate Verification Portal"}</span>
                  </Link>
                </li>
                <li>
                  <Link href="/apply" className="hover:text-white transition-colors inline-flex items-center gap-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                    <span>{lang === "BN" ? "অনলাইন ভর্তির আবেদন" : "Online Admission Portal"}</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Featured Tracks (2 cols) */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="font-bold text-white uppercase text-[11px] tracking-widest">
                {lang === "BN" ? "প্রধান ট্র্যাকসমূহ" : "Key Tracks"}
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link href="/ielts-portal/tests" className="hover:text-white transition-colors">
                    Cambridge IELTS 10–21
                  </Link>
                </li>
                <li>
                  <a href="#courses" className="hover:text-white transition-colors">
                    Python &amp; AI Automation
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-white transition-colors">
                    Cyber Security &amp; IT
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-white transition-colors">
                    Data Analytics &amp; BI
                  </a>
                </li>
                <li>
                  <a href="#courses" className="hover:text-white transition-colors">
                    Creative Media &amp; Design
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Campus Office & Helpline (3 cols) */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="font-bold text-white uppercase text-[11px] tracking-widest">
                {lang === "BN" ? "ক্যাম্পাস অফিস ও যোগাযোগ" : "Campus Office & Contact"}
              </h4>
              <div className="space-y-2.5 text-xs text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{t.campusAddress}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4 text-blue-400 shrink-0" />
                  <a href="tel:+8801935734566" className="hover:text-white transition-colors">
                    +8801935734566
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <a href="mailto:tafe@bubt.edu.bd" className="hover:text-white transition-colors">
                    tafe@bubt.edu.bd
                  </a>
                </div>
                <div className="flex items-center gap-2.5 pt-1 text-slate-300 font-medium">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{t.hours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright & Developer Attribution */}
          <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-3">
            <div>
              &copy; 2026 Bangladesh University of Business and Technology (BUBT). All Rights Reserved.
            </div>
            <div className="flex items-center gap-4">
              <Link href="/developer" className="text-slate-400 hover:text-white transition-colors">
                {lang === "BN" ? "সিস্টেম আর্কিটেকচার" : "System Architecture"}
              </Link>
              <span className="text-slate-700">•</span>
              <span>
                Developed by{" "}
                <Link href="/developer" className="text-slate-200 font-semibold hover:text-blue-400 transition-colors">
                  Masruf Rahman
                </Link>
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* NOTICE DETAIL MODAL */}
      {selectedNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 font-bangla">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-bubt-blue text-[11px] font-black uppercase">
                  {selectedNoticeModal.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {selectedNoticeModal.date}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNoticeModal(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-lg font-black text-slate-900 leading-snug">
              {selectedNoticeModal.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line p-4 rounded-2xl bg-slate-50 border border-slate-100">
              {selectedNoticeModal.content}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              {selectedNoticeModal.link && (
                <Link
                  href={selectedNoticeModal.link}
                  onClick={() => setSelectedNoticeModal(null)}
                  className="px-5 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs shadow transition-all flex items-center gap-1.5"
                >
                  <span>{lang === "BN" ? "বিস্তারিত দেখুন / আবেদন করুন" : "Open Link"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setSelectedNoticeModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                {lang === "BN" ? "বন্ধ করুন" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALL NOTICES LIST MODAL */}
      {isNoticeListModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full border border-slate-200 shadow-2xl space-y-4 max-h-[85vh] flex flex-col font-bangla">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {lang === "BN" ? "BUBT TAFE ট্রেনিং সেন্টার নোটিশ বোর্ড" : "Training Center Notice Board"}
                  </h3>
                  <div className="text-[11px] text-slate-400">
                    {lang === "BN" ? "সর্বশেষ বিজ্ঞপ্তি ও গুরুত্বপূর্ণ ঘোষণাসমূহ" : "Latest Announcements & Notices"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNoticeListModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {activeNotices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all space-y-2 cursor-pointer"
                  onClick={() => {
                    setSelectedNoticeModal(n);
                    setIsNoticeListModalOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-50 text-bubt-navy">
                      {n.category}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">{n.date}</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900">{n.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{n.content}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsNoticeListModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                {lang === "BN" ? "বন্ধ করুন" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX ZOOM MODAL FOR SHOWCASE */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col font-bangla animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  {lightboxImage.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-black flex items-center justify-center">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>
            {lightboxImage.desc && (
              <div className="p-4 sm:p-5 bg-slate-950/80 border-t border-slate-800/80">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {lightboxImage.desc}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── IELTS MOCK TEST PROMOTIONAL POPUP MODAL ── */}
      {showIeltsPopup && landingSettings.ieltsPopup?.enabled !== false && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300"
          onClick={handleDismissIeltsPopup}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Graphic Banner */}
            <div className="relative bg-gradient-to-br from-[#070b1e] via-[#0b2860] to-[#800000] p-6 text-white overflow-hidden">
              <div className="absolute -right-8 -top-8 w-36 h-36 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
              <button
                type="button"
                onClick={handleDismissIeltsPopup}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {landingSettings.ieltsPopup?.badge ||
                    (lang === "BN" ? "অফিসিয়াল ক্যামব্রিজ সিমুলেশন" : "Official CD-IELTS Simulation")}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {lang === "BN"
                  ? landingSettings.ieltsPopup?.title || "আইইএলটিএস মক টেস্ট দিন বিইউবিটি টেইফ ল্যাবে"
                  : landingSettings.ieltsPopup?.title_en ||
                    landingSettings.ieltsPopup?.title ||
                    "Take Computer-Delivered IELTS Mock Test"}
              </h3>

              <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed">
                {lang === "BN"
                  ? landingSettings.ieltsPopup?.description ||
                    "আসল পরীক্ষার মতো স্প্লিট-স্ক্রিন, হেডফোনে লিসেনিং, অটোমেটেড স্কোরিং ও এক্সামিনার স্পিকিং ইভালুয়েশন।"
                  : landingSettings.ieltsPopup?.description_en ||
                    landingSettings.ieltsPopup?.description ||
                    "Experience authentic British Council test environment with mobile QR mic sync, split-screen reading & certified faculty TRF moderation."}
              </p>
            </div>

            {/* Feature Highlights Grid */}
            <div className="p-6 space-y-4 bg-slate-50">
              <div className="grid grid-cols-2 gap-2.5 text-left text-xs font-semibold text-slate-800">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <span>Real Audio Labs</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <span>Highlighter &amp; Notes</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    <PenTool className="w-4 h-4" />
                  </div>
                  <span>Visual Chart Tasks</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <span>Room 703 TRF Slip</span>
                </div>
              </div>

              {/* Course Promo Banner */}
              <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 flex items-center justify-between">
                <span className="font-bold">
                  🎓 Enrolling for IELTS? Mock test examinees get 15% discount on full preparation courses!
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <Link
                  href={landingSettings.ieltsPopup?.ctaUrl || "/ielts-portal"}
                  onClick={handleDismissIeltsPopup}
                  className="w-full sm:flex-1 py-3 px-5 rounded-xl bg-[#800000] hover:bg-[#600000] text-white font-bold text-xs sm:text-sm text-center shadow-md shadow-red-900/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>
                    {landingSettings.ieltsPopup?.ctaText ||
                      (lang === "BN" ? "মক টেস্ট শুরু করুন →" : "Start Mock Test Portal →")}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleDismissIeltsPopup}
                  className="w-full sm:w-auto py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all cursor-pointer"
                >
                  {lang === "BN" ? "পরে দেখব" : "Dismiss"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. 24/7 AI STUDENT COUNSELOR COPILOT */}
      <StudentCounselorWidget />
    </div>
  );
}
