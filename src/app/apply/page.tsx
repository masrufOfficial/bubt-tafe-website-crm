"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import { crmStore, normalizeCourseHours } from "../../lib/store";
import { Course, StudentApplication } from "../../lib/types";
import { formatBDT } from "../../lib/utils";
import { syncService } from "../../lib/syncService";
import {
  GraduationCap,
  ClipboardList,
  CheckCircle2,
  BookOpen,
  PhoneCall,
  User,
  Mail,
  ArrowRight,
  ShieldCheck,
  Copy,
  Check,
  MessageCircle,
  Briefcase,
  School,
  IdCard,
  MessageSquare,
  Building2,
  Laptop,
  Facebook,
  Languages,
  Award,
  Menu,
  X,
  ChevronRight,
  Home,
  ExternalLink,
  Users,
  Image as ImageIcon,
} from "lucide-react";

function ApplyFormContent() {
  const searchParams = useSearchParams();
  const initialCourseParam = searchParams.get("course");

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [lang, setLang] = useState<"EN" | "BN">("EN");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form Fields:
  // 1. Name
  // 2. Mobile (WhatsApp)
  // 3. Email
  // 4. Occupation [Student or other options]
  // 5. Institute
  // 6. BUBT ID [If any]
  // 7. Comment
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [occupation, setOccupation] = useState("Student");
  const [customOccupation, setCustomOccupation] = useState("");
  const [institute, setInstitute] = useState("");
  const [bubtStudentId, setBubtStudentId] = useState("");
  const [comment, setComment] = useState("");
  const [preferredBatch, setPreferredBatch] = useState("");

  // Submitted application result
  const [submittedApp, setSubmittedApp] = useState<StudentApplication | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const syncState = () => {
      setCourses(crmStore.courses);
      setLang(crmStore.currentLanguage || "EN");
    };
    syncState();

    if (crmStore.courses.length > 0) {
      if (initialCourseParam) {
        const found = crmStore.courses.find(
          (c) => c.id === initialCourseParam || c.code === initialCourseParam
        );
        if (found) {
          setSelectedCourseId(found.id);
          setPreferredBatch(found.schedule);
        } else {
          setSelectedCourseId(crmStore.courses[0].id);
          setPreferredBatch(crmStore.courses[0].schedule);
        }
      } else {
        setSelectedCourseId(crmStore.courses[0].id);
        setPreferredBatch(crmStore.courses[0].schedule);
      }
    }

    const unsub = crmStore.subscribe(syncState);
    const cleanupRealtime = syncService.initRealtimeListeners();

    return () => {
      unsub();
      if (cleanupRealtime) cleanupRealtime();
    };
  }, [initialCourseParam]);

  const handleToggleLanguage = () => {
    crmStore.toggleLanguage();
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const shareUrl = selectedCourse
        ? `${window.location.origin}/apply?course=${encodeURIComponent(selectedCourse.id)}`
        : window.location.href;

      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window !== "undefined" && selectedCourse) {
      const shareUrl = `${window.location.origin}/apply?course=${encodeURIComponent(selectedCourse.id)}`;
      const text =
        lang === "BN"
          ? `BUBT TAFE-এর ${selectedCourse.title} কোর্সের অফিসিয়াল ভর্তি ফর্ম: ${shareUrl}`
          : `Official BUBT TAFE Course Admission Form for ${selectedCourse.title}: ${shareUrl}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    setIsSubmitting(true);

    try {
      const finalOccupation =
        occupation === "Other" && customOccupation.trim() ? customOccupation.trim() : occupation;

      const newApp = crmStore.addApplication({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        occupation: finalOccupation,
        institute: institute.trim(),
        bubtStudentId: bubtStudentId.trim() || undefined,
        comment: comment.trim() || undefined,
        courseId: selectedCourse.id,
        courseName: selectedCourse.title,
        courseFee: selectedCourse.fees,
        preferredBatch: preferredBatch || selectedCourse.schedule,
        notes: comment.trim()
          ? comment.trim()
          : bubtStudentId.trim()
          ? `BUBT ID: ${bubtStudentId.trim()}`
          : undefined,
      });

      setSubmittedApp(newApp);

      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {}
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedApp(null);
    setFullName("");
    setPhone("");
    setEmail("");
    setOccupation("Student");
    setCustomOccupation("");
    setInstitute("");
    setBubtStudentId("");
    setComment("");
  };

  const occupationOptions =
    lang === "BN"
      ? [
          { id: "Student", label: "Student (শিক্ষার্থী)" },
          { id: "Job Holder", label: "Job Holder / চাকুরীজীবী" },
          { id: "Entrepreneur", label: "Business / উদ্যোক্তা" },
          { id: "Freelancer", label: "Freelancer / ফ্রিল্যান্সার" },
          { id: "Job Seeker", label: "Job Seeker (চাকরিপ্রার্থী)" },
          { id: "Other", label: "অন্যান্য (Other)" },
        ]
      : [
          { id: "Student", label: "Student" },
          { id: "Job Holder", label: "Job Holder" },
          { id: "Entrepreneur", label: "Business / Entrepreneur" },
          { id: "Freelancer", label: "Freelancer" },
          { id: "Job Seeker", label: "Job Seeker" },
          { id: "Other", label: "Other" },
        ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans selection:bg-blue-100 selection:text-bubt-navy">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="w-full bg-bubt-navy text-white py-1.5 sm:py-2 px-3 sm:px-4 text-xs font-medium border-b border-blue-950/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wide truncate">
              {lang === "BN" ? "অফিসিয়াল পোর্টাল" : "Official Portal"}
            </span>
            <span className="hidden md:inline text-xs text-slate-200 truncate font-bangla">
              {lang === "BN"
                ? "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT) — টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন ট্রেনিং সেন্টার"
                : "Bangladesh University of Business and Technology (BUBT) — Technical & Further Education Training Center"}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-slate-300 text-[11px] shrink-0">
            <a href="tel:+8801935734566" className="flex items-center gap-1 hover:text-white transition-colors">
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
              type="button"
              onClick={handleToggleLanguage}
              className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-amber-300 text-[10px] font-bold border border-white/20 flex items-center gap-1 transition-colors"
            >
              <Languages className="w-3 h-3" />
              <span>{lang === "BN" ? "English" : "বাংলা"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. FULL NAVIGATION HEADER */}
      <header className="w-full sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-20 gap-3">
            {/* Logo & Brand (shrink-0 prevents any overlap) */}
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

            {/* Desktop Navigation Links — Expandable Animated Icon Dock (Matches Home Page) */}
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
                className="group flex items-center px-3 py-2 rounded-xl text-indigo-700 hover:bg-indigo-600 hover:text-white hover:shadow-xs transition-all duration-300 font-bold"
                title={lang === "BN" ? "BUBT ডিগ্রি ভর্তি" : "BUBT Degree Admission"}
              >
                <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[180px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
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

              <Link
                href="/team"
                className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                title={lang === "BN" ? "আমাদের টিম" : "Our Team"}
              >
                <Users className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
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

            {/* Right Action Buttons — Animated Expandable Pills */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Language Switcher (Icon + hover expand on desktop, matches Home Page) */}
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

              {/* Copy Link (Icon pill that expands text on hover) */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="group hidden sm:inline-flex px-3.5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all duration-300 items-center border border-slate-200 font-bangla whitespace-nowrap shadow-2xs"
                title={lang === "BN" ? "লিংক কপি করুন" : "Copy Form Link"}
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="ml-1.5 text-emerald-700">{lang === "BN" ? "কপি হয়েছে!" : "Copied!"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[110px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300">
                      {lang === "BN" ? "লিংক কপি" : "Copy Link"}
                    </span>
                  </>
                )}
              </button>

              {/* WhatsApp Share */}
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="group hidden sm:inline-flex px-3.5 py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white text-xs font-bold transition-all duration-300 items-center border border-emerald-200 hover:border-emerald-600 whitespace-nowrap shadow-2xs"
                title="Share via WhatsApp"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-emerald-600 group-hover:text-white transition-colors" />
                <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[90px] group-hover:opacity-100 group-hover:ml-1.5 transition-all duration-300">
                  WhatsApp
                </span>
              </button>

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

        {/* Mobile / Tablet Dropdown Drawer */}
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
                className="p-2.5 rounded-xl hover:bg-indigo-50 text-indigo-700 flex items-center justify-between font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>{lang === "BN" ? "BUBT ডিগ্রি ভর্তি (Undergrad/Grad)" : "BUBT Degree Admission"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-indigo-400" />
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
              <Link
                href="/team"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>{lang === "BN" ? "আমাদের টিম (সকল সদস্য)" : "Our Team (All Members)"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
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

              <button
                type="button"
                onClick={() => {
                  handleToggleLanguage();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-center font-bold text-xs flex items-center justify-center gap-2 transition-colors font-bangla"
              >
                <Languages className="w-4 h-4 text-blue-600" />
                <span>{lang === "BN" ? "Switch to English" : "বাংলা ভাষায় দেখুন"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Form */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2 font-bangla">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-bubt-navy text-xs font-bold">
            <ClipboardList className="w-3.5 h-3.5 text-bubt-blue" />
            <span>
              {lang === "BN"
                ? "সরাসরি কোর্স ভর্তি ফরম — BUBT TAFE"
                : "Official Online Course Enrollment — BUBT TAFE"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {lang === "BN"
              ? "প্রফেশনাল কোর্স এডমিশন অ্যাপ্লিকেশন"
              : "Professional Course Admission Application"}
          </h1>

          <p className="text-xs text-slate-600">
            {lang === "BN"
              ? "আপনার সঠিক তথ্য দিয়ে ফরমটি পূরণ করুন। BUBT শিক্ষার্থীদের জন্য ১০% ফি ছাড় প্রযোজ্য।"
              : "Complete the official enrollment form below with accurate details. A 10% fee waiver applies for current BUBT students."}
          </p>
        </div>

        {/* Success View */}
        {submittedApp ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-500 shadow-xl max-w-2xl mx-auto text-center space-y-6 animate-in zoom-in-95 font-bangla">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                {lang === "BN"
                  ? "ভর্তির আবেদন সফলভাবে গ্রহণ করা হয়েছে"
                  : "Admission Application Successfully Received"}
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                {lang === "BN"
                  ? "অভিনন্দন! আবেদন সম্পন্ন হয়েছে"
                  : "Congratulations! Your Application is Submitted"}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === "BN"
                  ? "আপনার আবেদনটি BUBT TAFE এডমিশন ও একাউন্টস শাখায় সংরক্ষিত হয়েছে। দ্রুত আপনার সাথে যোগাযোগ করা হবে।"
                  : "Your application has been recorded with the BUBT TAFE Admissions & Accounts Office. Our team will contact you shortly."}
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-2.5 text-xs font-bangla">
              <div className="flex justify-between border-b border-slate-200 pb-2 font-bold">
                <span className="text-slate-500">
                  {lang === "BN" ? "আবেদন নম্বর:" : "Application ID:"}
                </span>
                <span className="font-mono text-bubt-navy text-sm font-sans font-black">
                  {submittedApp.applicationNo}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {lang === "BN" ? "শিক্ষার্থীর নাম:" : "Applicant Name:"}
                </span>
                <span className="font-bold text-slate-900">{submittedApp.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {lang === "BN" ? "মোবাইল (WhatsApp):" : "Mobile (WhatsApp):"}
                </span>
                <span className="font-bold text-emerald-700 font-sans">{submittedApp.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{lang === "BN" ? "ইমেইল:" : "Email:"}</span>
                <span className="font-medium text-slate-800 font-sans">{submittedApp.email}</span>
              </div>
              {submittedApp.occupation && (
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {lang === "BN" ? "পেশা (Occupation):" : "Occupation:"}
                  </span>
                  <span className="font-bold text-slate-800">{submittedApp.occupation}</span>
                </div>
              )}
              {submittedApp.institute && (
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {lang === "BN" ? "প্রতিষ্ঠান (Institute):" : "Institute / Organization:"}
                  </span>
                  <span className="font-bold text-slate-800">{submittedApp.institute}</span>
                </div>
              )}
              {submittedApp.bubtStudentId && (
                <div className="flex justify-between bg-blue-50/70 p-1.5 rounded-lg">
                  <span className="text-blue-800 font-bold">BUBT Student ID:</span>
                  <span className="font-mono font-bold text-bubt-navy font-sans">
                    {submittedApp.bubtStudentId}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {lang === "BN" ? "নির্বাচিত কোর্স:" : "Selected Course:"}
                </span>
                <span className="font-bold text-slate-900">{submittedApp.courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  {lang === "BN" ? "ক্লাসের সময়সূচি:" : "Class Schedule:"}
                </span>
                <span className="font-bold text-slate-900">{submittedApp.preferredBatch}</span>
              </div>
              {submittedApp.comment && (
                <div className="border-t border-slate-200 pt-2">
                  <span className="text-slate-500 block mb-0.5">
                    {lang === "BN" ? "মন্তব্য / নোট:" : "Comment / Note:"}
                  </span>
                  <span className="text-slate-700 italic bg-white p-2 rounded-lg border border-slate-100 block">
                    {submittedApp.comment}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span className="text-slate-500">
                  {lang === "BN" ? "কোর্স ফি:" : "Course Fee:"}
                </span>
                <span className="font-black text-bubt-navy text-sm font-sans">
                  {submittedApp.courseFee === 0
                    ? lang === "BN"
                      ? "বিনামূল্যে (Govt. Funded)"
                      : "Free (Govt. Funded)"
                    : formatBDT(submittedApp.courseFee)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 font-bangla">
              <button
                onClick={handleResetForm}
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
              >
                {lang === "BN" ? "আরেকটি ফরম পূরণ করুন" : "Submit Another Application"}
              </button>

              <Link
                href="/verify"
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow"
              >
                {lang === "BN"
                  ? "সার্টিফিকেট ভেরিফিকেশন পোর্টাল"
                  : "Certificate Verification Portal"}
              </Link>

              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-2.5 bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow"
              >
                {lang === "BN" ? "হোম পেইজ" : "Return to Home"}
              </Link>
            </div>
          </div>
        ) : (
          /* Form & Course Details */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-bangla">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
            >
              {/* Course Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-bubt-blue" />
                  <span>
                    {lang === "BN"
                      ? "কোর্স প্রোগ্রাম নির্বাচন করুন *"
                      : "Select Course Program *"}
                  </span>
                </label>
                <select
                  required
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    const sel = courses.find((c) => c.id === e.target.value);
                    if (sel) setPreferredBatch(sel.schedule);
                  }}
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      [{course.code}] {course.title} —{" "}
                      {course.fees === 0
                        ? lang === "BN"
                          ? "ফ্রি / সরকারি অনুদান"
                          : "Free / Govt. Funded"
                        : formatBDT(course.fees)}
                    </option>
                  ))}
                </select>
              </div>

              {/* 1. Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {lang === "BN"
                      ? "১. শিক্ষার্থীর পূর্ণ নাম (Name) *"
                      : "1. Full Name of Applicant *"}
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={
                    lang === "BN"
                      ? "যেমন: মোঃ সামিউল করিম / Md. Samiul Karim"
                      : "e.g. Md. Samiul Karim"
                  }
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* 2. Mobile (WhatsApp) & 3. Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {lang === "BN"
                        ? "২. মোবাইল (WhatsApp) *"
                        : "2. Mobile Number (WhatsApp) *"}
                    </span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-emerald-500 font-sans"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {lang === "BN" ? "WhatsApp যোগাযোগ নম্বর" : "Active WhatsApp contact number"}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      {lang === "BN" ? "৩. ইমেইল (Email) *" : "3. Email Address *"}
                    </span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-sans"
                  />
                </div>
              </div>

              {/* 4. Occupation */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {lang === "BN" ? "৪. পেশা (Occupation) *" : "4. Occupation *"}
                  </span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {occupationOptions.map((occ) => (
                    <label
                      key={occ.id}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        occupation === occ.id
                          ? "border-bubt-navy bg-blue-50/60 font-bold text-bubt-navy"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="occupationRadio"
                        value={occ.id}
                        checked={occupation === occ.id}
                        onChange={() => setOccupation(occ.id)}
                        className="text-bubt-navy"
                      />
                      <span className="text-[11px]">{occ.label}</span>
                    </label>
                  ))}
                </div>

                {occupation === "Other" && (
                  <div className="pt-1">
                    <input
                      type="text"
                      value={customOccupation}
                      onChange={(e) => setCustomOccupation(e.target.value)}
                      placeholder={
                        lang === "BN"
                          ? "আপনার পেশা নির্দিষ্ট করে লিখুন (যেমন: Teacher, Designer...)"
                          : "Specify your occupation (e.g. Teacher, Designer...)"
                      }
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3 py-2 font-bangla"
                    />
                  </div>
                )}
              </div>

              {/* 5. Institute */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <School className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {lang === "BN"
                      ? "৫. শিক্ষা প্রতিষ্ঠান / কর্মস্থল (Institute) *"
                      : "5. Educational Institute / Organization *"}
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={institute}
                  onChange={(e) => setInstitute(e.target.value)}
                  placeholder={
                    lang === "BN"
                      ? "যেমন: BUBT, ঢাকা বিশ্ববিদ্যালয়, অথবা আপনার প্রতিষ্ঠান/কলেজের নাম"
                      : "e.g. BUBT, University of Dhaka, or your organization name"
                  }
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* 6. BUBT ID [If any] */}
              <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-1.5">
                <label className="block text-xs font-bold text-bubt-navy flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <IdCard className="w-3.5 h-3.5 text-bubt-blue" />
                    <span>
                      {lang === "BN"
                        ? "৬. BUBT Student ID [যদি থাকে]"
                        : "6. BUBT Student ID (Optional)"}
                    </span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    {lang === "BN" ? "১০% ফি ছাড়" : "10% Fee Waiver"}
                  </span>
                </label>
                <input
                  type="text"
                  value={bubtStudentId}
                  onChange={(e) => setBubtStudentId(e.target.value)}
                  placeholder={
                    lang === "BN"
                      ? "যদি BUBT-র শিক্ষার্থী হন, আইডি লিখুন (যেমন: 21225103045)"
                      : "Enter your BUBT Student ID if applicable (e.g. 21225103045)"
                  }
                  className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-mono font-bold rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-bubt-blue font-sans"
                />
                <p className="text-[11px] text-slate-500">
                  {lang === "BN"
                    ? "* সাধারণ শিক্ষার্থী বা বাইরের শিক্ষার্থীদের জন্য এটি প্রযোজ্য নয় (ফাঁকা রাখুন)।"
                    : "* Leave blank if you are an external participant or non-BUBT student."}
                </p>
              </div>

              {/* 7. Comment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {lang === "BN"
                      ? "৭. মন্তব্য বা বিশেষ প্রশ্ন (Comment) [ঐচ্ছিক]"
                      : "7. Additional Comments or Questions (Optional)"}
                  </span>
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    lang === "BN"
                      ? "কোর্সের সময়সূচি, স্কলারশিপ বা কোনো বিশেষ অনুরোধ থাকলে এখানে লিখুন..."
                      : "Any questions regarding batch schedule, scholarship, or special requests..."
                  }
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 font-bangla">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-2xl bg-bubt-navy hover:bg-blue-900 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>
                    {lang === "BN"
                      ? "ভর্তির আবেদন নিশ্চিত করুন"
                      : "Confirm & Submit Application"}
                  </span>
                </button>
              </div>
            </form>

            {/* Course Information Box */}
            {selectedCourse && (
              <div className="lg:col-span-5 space-y-4 font-bangla">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-sans">
                        {selectedCourse.code}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-bubt-blue px-2 py-0.5 rounded font-sans">
                        {selectedCourse.category}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {selectedCourse.title}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {selectedCourse.description}
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">
                        {lang === "BN" ? "সময়সূচি:" : "Schedule:"}
                      </span>
                      <span className="font-bold text-slate-800">{selectedCourse.schedule}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">
                        {lang === "BN" ? "কোর্স ব্যাপ্তি:" : "Duration:"}
                      </span>
                      <span className="font-bold text-slate-800">
                        {normalizeCourseHours(selectedCourse.duration, selectedCourse.totalHours, selectedCourse.code)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-bubt-navy text-white rounded-2xl space-y-0.5">
                    <div className="text-[10px] uppercase font-bold text-blue-200">
                      {lang === "BN" ? "মোট কোর্স ফি" : "Total Course Fee"}
                    </div>
                    <div className="text-2xl font-black text-amber-300 font-sans">
                      {selectedCourse.fees === 0
                        ? lang === "BN"
                          ? "ফ্রি (Govt. Funded)"
                          : "Free (Govt. Funded)"
                        : formatBDT(selectedCourse.fees)}
                    </div>
                  </div>

                  {selectedCourse.syllabus && selectedCourse.syllabus.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        {lang === "BN" ? "সিলেবাসের মূল বিষয়সমূহ:" : "Core Syllabus Modules:"}
                      </h4>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {selectedCourse.syllabus.map((topic, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-bubt-blue font-bold">•</span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verification Banner Link */}
                  <div className="pt-3 border-t border-slate-100">
                    <Link
                      href="/verify"
                      className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <div>
                          <div className="text-xs font-bold text-emerald-950">
                            {lang === "BN"
                              ? "সার্টিফিকেট যাচাইকরণ ব্যবস্থা"
                              : "Certificate Verification Portal"}
                          </div>
                          <div className="text-[10px] text-emerald-700">
                            {lang === "BN"
                              ? "অফিসিয়াল সার্টিফিকেট ভেরিফাই করুন"
                              : "Verify official BUBT TAFE credentials"}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>

                  {/* BUBT Main University Degree Admission Ad Card */}
                  <div className="pt-3 border-t border-slate-100">
                    <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/90 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-bubt-navy font-bold text-xs">
                          <GraduationCap className="w-4 h-4 text-blue-600" />
                          <span>
                            {lang === "BN"
                              ? "BUBT বিশ্ববিদ্যালয় ডিগ্রি ভর্তি"
                              : "BUBT Degree Admissions (B.Sc / BBA / MBA / Law)"}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                          {lang === "BN" ? "ভর্তি চলছে" : "ADMISSION OPEN"}
                        </span>
                      </div>

                      <div className="overflow-hidden rounded-xl border border-amber-200 bg-white">
                        <img
                          src="/bubt-ranking-accreditation.jpg"
                          alt="BUBT QS Asia Ranked 2026, Scimago #1 Engineering Private University"
                          className="w-full h-auto object-contain"
                        />
                      </div>

                      <p className="text-[11px] text-slate-600 leading-snug">
                        {lang === "BN"
                          ? "মেধাবৃত্তি: সর্বোচ্চ ১০০% পর্যন্ত ছাড়। BUBT শিক্ষার্থীদের জন্য ১০% স্পেশাল ওয়েভার।"
                          : "Up to 100% Tuition Fee Waiver on GPA. Direct online admission open for Undergraduate & Graduate programs."}
                      </p>

                      <a
                        href="https://admission.bubt.edu.bd"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-2xs"
                      >
                        <span>{lang === "BN" ? "BUBT মূল ডিগ্রিতে আবেদন করুন" : "Apply for BUBT Degree Programs"}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 font-bangla">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
          <div>
            <strong>{lang === "BN" ? "BUBT TAFE ট্রেনিং সেন্টার" : "BUBT TAFE Training Center"}</strong>{" "}
            —{" "}
            {lang === "BN"
              ? "মিরপুর-২, ঢাকা-১২১৬ | ফোন: +8801935734566"
              : "Mirpur-2, Dhaka-1216 | Helpline: +8801935734566"}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-600 hover:text-bubt-navy font-semibold">
              {lang === "BN" ? "হোম পেইজ" : "Home"}
            </Link>
            <Link href="/ielts-portal" className="text-rose-600 hover:underline font-bold">
              {lang === "BN" ? "IELTS মক টেস্ট" : "CD-IELTS Portal"}
            </Link>
            <Link href="/verify" className="text-emerald-700 hover:underline font-bold">
              {lang === "BN" ? "সার্টিফিকেট ভেরিফিকেশন" : "Verify Certificate"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function StudentEnrollmentKioskPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">Loading BUBT TAFE Admission Form...</div>}>
      <ApplyFormContent />
    </Suspense>
  );
}
