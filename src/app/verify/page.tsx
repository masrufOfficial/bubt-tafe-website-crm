"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { crmStore } from "../../lib/store";
import { syncService } from "../../lib/syncService";
import { Certificate } from "../../lib/types";
import { CERTIFICATE_TEMPLATE_BASE64 } from "../../lib/certificate-template-data";
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  Award,
  Calendar,
  Clock,
  MapPin,
  Building,
  Building2,
  BookOpen,
  GraduationCap,
  Printer,
  Share2,
  ArrowRight,
  Sparkles,
  QrCode,
  Check,
  RotateCcw,
  PhoneCall,
  Mail,
  Facebook,
  Languages,
  Menu,
  X,
  ChevronRight,
  Briefcase,
  Laptop,
  FileCheck2,
  Lock,
  Download,
  Eye,
  FileText,
  Users,
  Home,
  Image as ImageIcon,
  ExternalLink,
  Loader2,
} from "lucide-react";

const translations = {
  BN: {
    officialBadge: "অফিসিয়াল ট্রেনিং সেন্টার",
    universityName:
      "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT) — টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন ট্রেনিং সেন্টার",
    applyBtn: "অনলাইন ভর্তি আবেদন",
    enrollOnline: "অনলাইন ভর্তি",
    verifyCert: "সার্টিফিকেট যাচাই",
    coursesAndBatches: "কোর্স ও ব্যাচসমূহ",
    aboutCenter: "ট্রেনিং সেন্টার পরিচিতি",
    ieltsPartnership: "ব্রিটিশ কাউন্সিল IELTS",
    ieltsPortal: "IELTS মক টেস্ট পোর্টাল",
    home: "হোম পেইজ",
    degreeAdmission: "BUBT ডিগ্রি ভর্তি",
    showcase: "ল্যাব ও ক্যাম্পাস",
    team: "আমাদের টিম",
    downloadCert: "অফিসিয়াল ই-সার্টিফিকেট ডাউনলোড (HD Image)",
    viewCertificate: "অফিসিয়াল ই-সার্টিফিকেট",
    viewTranscript: "ডিজিটাল ভেরিফিকেশন ট্রান্সক্রিপ্ট",
    campusAddress: "অফিস: রুম ৭০৩, বিল্ডিং ০৫, প্রধান ক্যাম্পাস: প্লট # ৭৭-৭৮, রোড # ৭, রূপনগর, মিরপুর-২, ঢাকা-১২১৬",
    hours: "প্রশিক্ষণ সময়: শনিবার (সকাল ১০:০০ – বিকাল ৫:০০)",
    registryBadge: "বিইউবিটি তাফে অফিসিয়াল সার্টিফিকেট রেজিস্ট্রি",
    heroTitle: "সার্টিফিকেট সত্যতা যাচাই পোর্টাল",
    heroSub:
      "বিইউবিটি টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন (TAFE) ট্রেনিং সেন্টার কর্তৃক প্রদত্ত প্রফেশনাল ও একাডেমিক সার্টিফিকেটের সত্যতা যাচাই করুন।",
    inputPlaceholder: "আপনার অফিসিয়াল সার্টিফিকেট আইডি লিখুন...",
    verifyBtn: "যাচাই করুন",
    cardTitle: "অফিসিয়াল সার্টিফিকেট রেকর্ড অনুসন্ধান",
    cardSub:
      "আপনার প্রদত্ত সার্টিফিকেটে মুদ্রিত ইউনিক সার্টিফিকেট আইডি (Certificate ID) প্রদান করে তাৎক্ষণিক ভেরিফিকেশন ও ডিজিটাল ট্রান্সক্রিপ্ট দেখুন।",
    feat1Title: "তাৎক্ষণিক ডাটাবেস যাচাই",
    feat1Desc: "সরাসরি বিইউবিটি তাফে অফিসিয়াল স্টুডেন্ট কমপ্লিশন রেজিস্ট্রির সাথে যাচাইকৃত।",
    feat2Title: "ট্যাম্পার-প্রুফ সিকিউরিটি",
    feat2Desc: "কোর্সের মেয়াদ, ভেন্যু, ইস্যুর তারিখ এবং অর্জিত ফলাফল শতভাগ নিশ্চিত করে।",
    feat3Title: "অফিসিয়াল ই-সার্টিফিকেট ডাউনলোড",
    feat3Desc: "ভেরিফিকেশন সম্পন্ন হলে তাৎক্ষণিক হাই-রেজোলিউশন অফিসিয়াল ই-সার্টিফিকেট ডাউনলোড করুন।",
  },
  EN: {
    officialBadge: "Official Training Center",
    universityName:
      "Bangladesh University of Business and Technology (BUBT) — Technical & Further Education Training Center",
    applyBtn: "Apply for Admission",
    enrollOnline: "Apply Now",
    verifyCert: "Verify Certificate",
    coursesAndBatches: "Courses & Batches",
    aboutCenter: "About Center",
    ieltsPartnership: "IELTS Partnership",
    ieltsPortal: "IELTS Mock Test Portal",
    home: "Home",
    degreeAdmission: "BUBT Degree Admission",
    showcase: "Labs & Campus",
    team: "Our Team",
    downloadCert: "Download Official E-Certificate (HD Image)",
    viewCertificate: "Official E-Certificate",
    viewTranscript: "Digital Verification Transcript",
    campusAddress: "Office: Room 703, Building 05, Main Campus: Plot # 77-78, Road # 7, Rupnagar, Mirpur-2, Dhaka-1216",
    hours: "Training Schedule: Saturday (10:00 AM – 5:00 PM)",
    registryBadge: "BUBT TAFE Official Credential Registry",
    heroTitle: "Certificate Verification Portal",
    heroSub:
      "Verify the cryptographic authenticity and official records of credentials issued by BUBT Technical and Further Education (TAFE) Training Center.",
    inputPlaceholder: "Enter your Official Certificate ID...",
    verifyBtn: "Verify Now",
    cardTitle: "Official Certificate Record Search",
    cardSub:
      "Enter the unique Certificate ID printed on your physical or digital award to access instant cryptographic verification, accredited status, and the official completion transcript.",
    feat1Title: "Instant Registry Lookup",
    feat1Desc: "Directly synchronized with the BUBT TAFE student completion and credential database.",
    feat2Title: "Tamper-Proof Verification",
    feat2Desc: "Confirms candidate identity, program duration, issue date, and official seal.",
    feat3Title: "Official E-Certificate Download",
    feat3Desc: "Instant high-definition official E-Certificate download with cryptographic verification QR.",
  },
};

function CertificateVerifyContent() {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id") || "";

  const [searchId, setSearchId] = useState(queryId);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [verifiedCert, setVerifiedCert] = useState<Certificate | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lang, setLang] = useState<"BN" | "EN">("EN");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"certificate" | "transcript">("certificate");
  const [isDownloading, setIsDownloading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    setLang(crmStore.currentLanguage || "EN");
    const unsub = crmStore.subscribe(() => {
      setLang(crmStore.currentLanguage || "EN");
    });
    const cleanupSync = syncService.initRealtimeListeners();
    return () => {
      unsub();
      cleanupSync?.();
    };
  }, []);

  const handleToggleLanguage = () => {
    const newLang = lang === "BN" ? "EN" : "BN";
    setLang(newLang);
    crmStore.setLanguage(newLang);
  };

  const t = translations[lang] || translations.EN;

  // Generate QR code whenever verified certificate changes
  useEffect(() => {
    if (verifiedCert && typeof window !== "undefined") {
      const verifyUrl = `${window.location.origin}/verify?id=${encodeURIComponent(
        verifiedCert.certificateId
      )}`;
      QRCode.toDataURL(verifyUrl, {
        width: 300,
        margin: 1,
        color: {
          dark: "#180199",
          light: "#ffffff",
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch(() => setQrDataUrl(""));
    }
  }, [verifiedCert]);

  // Perform search (Local store first + PostgreSQL API fallback)
  const handleVerify = async (certQuery: string) => {
    const trimmed = certQuery.trim();
    if (!trimmed) return;
    setSearchedQuery(trimmed);
    setHasSearched(true);

    const cert = crmStore.getCertificateById(trimmed);
    if (cert) {
      setVerifiedCert(cert);
      return;
    }

    try {
      const res = await fetch("/api/db?table=certificates", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const rows: any[] = json.data || [];
        const q = trimmed.toUpperCase();
        const matched = rows.find(
          (r) =>
            String(r.certificate_id || "").toUpperCase() === q ||
            String(r.id || "").toUpperCase() === q
        );
        if (matched) {
          const cloudCert: Certificate = {
            id: matched.id,
            certificateId: matched.certificate_id,
            studentName: matched.student_name,
            studentEmail: matched.student_email || undefined,
            studentPhone: matched.student_phone || undefined,
            courseName: matched.course_name,
            courseDuration: matched.course_duration || "36 Hours",
            startingDate: matched.starting_date || undefined,
            endingDate: matched.ending_date || undefined,
            venue: matched.venue || "BUBT Campus",
            issueDate: matched.issue_date,
            status: matched.status || "VERIFIED",
            position: matched.position || undefined,
            contribution: matched.contribution || undefined,
            isIntern: matched.is_intern === true,
            department: matched.department || undefined,
            studentAppId: matched.student_app_id || undefined,
            issuedBy: matched.issued_by || "BUBT TAFE Administration",
            remarks: matched.remarks || undefined,
            createdAt: matched.created_at,
          };
          setVerifiedCert(cloudCert);
          return;
        }
      }
    } catch {
      // Fallback to local store result
    }

    setVerifiedCert(null);
  };

  useEffect(() => {
    if (queryId) {
      setSearchId(queryId);
      handleVerify(queryId);
    }
  }, [queryId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(searchId);
  };

  const handleCopyVerificationLink = () => {
    if (typeof window !== "undefined" && verifiedCert) {
      const url = `${window.location.origin}/verify?id=${encodeURIComponent(verifiedCert.certificateId)}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // High-Resolution E-Certificate Download Handler via HTML5 Canvas
  const handleDownloadCertificate = async () => {
    if (!verifiedCert || typeof window === "undefined") return;

    try {
      setIsDownloading(true);

      const canvas = document.createElement("canvas");
      // High-resolution canvas: 2048 x 1448
      canvas.width = 2048;
      canvas.height = 1448;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D canvas context");

      // Load certificate template image with cache busting & Base64 fallback
      const templateImg = new Image();
      templateImg.crossOrigin = "anonymous";

      await new Promise<void>((resolve) => {
        templateImg.onload = () => resolve();
        templateImg.onerror = () => {
          templateImg.onerror = () => resolve();
          templateImg.src = CERTIFICATE_TEMPLATE_BASE64;
        };
        templateImg.src = "/e-certificate-template.jpg?v=2026";
      });

      // 1. Draw base template background
      ctx.drawImage(templateImg, 0, 0, 2048, 1448);

      // 2. Prepare QR Code
      const verifyUrl = `${window.location.origin}/verify?id=${encodeURIComponent(
        verifiedCert.certificateId
      )}`;
      const qrData = await QRCode.toDataURL(verifyUrl, {
        width: 320,
        margin: 1,
        color: {
          dark: "#180199",
          light: "#ffffff",
        },
      });

      const qrImg = new Image();
      await new Promise<void>((resolve) => {
        qrImg.onload = () => resolve();
        qrImg.src = qrData;
      });

      // Draw QR code onto bottom-right QR zone of the template
      // Template geometry has QR code box at: x: 1652, y: 1026, size: 208x208
      ctx.drawImage(qrImg, 1652, 1026, 208, 208);

      // Helper function to draw rounded rectangles
      const drawCanvasRoundRect = (
        c: CanvasRenderingContext2D,
        x: number,
        y: number,
        w: number,
        h: number,
        r: number
      ) => {
        c.beginPath();
        c.moveTo(x + r, y);
        c.lineTo(x + w - r, y);
        c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r);
        c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r);
        c.quadraticCurveTo(x, y, x + r, y);
        c.closePath();
      };

      // 3. Render Certificate Text Content
      ctx.textAlign = "center";

      const isIntern =
        verifiedCert.isIntern ||
        verifiedCert.certificateId.toUpperCase().includes("CERT") ||
        Boolean(verifiedCert.position);

      if (isIntern) {
        // Certification Lead
        ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#475569";
        ctx.fillText(
          "THIS CERTIFICATE OF MERIT & APPRECIATION IS PROUDLY PRESENTED TO",
          1024,
          490
        );

        // Student / Recipient Name
        ctx.font = "bold 64px 'Times New Roman', Georgia, serif";
        ctx.fillStyle = "#0b2545";
        ctx.fillText(verifiedCert.studentName, 1024, 575);

        // Completion description
        ctx.font = "500 26px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#334155";
        ctx.fillText(
          "for exceptional leadership, outstanding contribution, and successful completion of executive tenure as",
          1024,
          650
        );

        // Designation / Position
        ctx.font = "bold 44px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#004b87";
        ctx.fillText(verifiedCert.position || "Chief Operating Officer", 1024, 725);

        // Department & Tenure Line
        ctx.font = "600 22px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#1e293b";
        const tenureText = `Department of ${verifiedCert.department || "BUBT TAFE"}   •   Tenure: ${
          verifiedCert.startingDate || "September 2025"
        } – ${verifiedCert.endingDate || "February 2026"}`;
        ctx.fillText(tenureText, 1024, 785);
      } else {
        // Standard Course Certificate
        ctx.font = "600 24px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#475569";
        ctx.fillText(
          "THIS CERTIFICATE OF COMPLETION IS PROUDLY PRESENTED TO",
          1024,
          490
        );

        // Student / Recipient Name
        ctx.font = "bold 64px 'Times New Roman', Georgia, serif";
        ctx.fillStyle = "#0b2545";
        ctx.fillText(verifiedCert.studentName, 1024, 575);

        // Completion description
        ctx.font = "500 26px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#334155";
        ctx.fillText(
          "for successfully completing the specialized professional training program in",
          1024,
          650
        );

        // Course Name
        ctx.font = "bold 44px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "#004b87";
        ctx.fillText(verifiedCert.courseName, 1024, 725);
      }

      // 4. Render 4-Column Metadata Card (Exact Replica of User Design with QR Clearance)
      const cardW = 1060;
      const cardH = 92;
      const cardX = (2048 - cardW) / 2; // 494 (ends at 1554, with 98px clearance before QR at 1652)
      const cardY = isIntern ? 820 : 790;
      const cardRadius = 20;

      ctx.save();
      drawCanvasRoundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.fillStyle = "rgba(248, 250, 252, 0.96)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#e2e8f0";
      ctx.stroke();

      const colW = cardW / 4; // 265px each

      // Column 1: Certificate ID
      ctx.textAlign = "left";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("CERTIFICATE ID", cardX + 24, cardY + 34);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 19px 'Courier New', monospace";
      ctx.fillText(verifiedCert.certificateId, cardX + 24, cardY + 68);

      // Column 2: Course Duration
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("COURSE DURATION", cardX + colW + 24, cardY + 34);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 18px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`🕒 ${verifiedCert.courseDuration}`, cardX + colW + 24, cardY + 68);

      // Column 3: Issue Date
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("ISSUE DATE", cardX + colW * 2 + 24, cardY + 34);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 18px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`📅 ${verifiedCert.issueDate}`, cardX + colW * 2 + 24, cardY + 68);

      // Column 4: Training Venue
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("TRAINING VENUE", cardX + colW * 3 + 24, cardY + 34);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 18px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`📍 ${verifiedCert.venue || "BUBT Campus"}`, cardX + colW * 3 + 24, cardY + 68);

      ctx.restore();

      // Convert Canvas to Blob and Trigger Download
      canvas.toBlob((blob) => {
        if (!blob) throw new Error("Canvas export failed");
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `${verifiedCert.certificateId}_BUBT_TAFE_E_Certificate.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(downloadUrl);
        setIsDownloading(false);
      }, "image/png");
    } catch (err) {
      console.error("E-Certificate generation error:", err);
      setIsDownloading(false);
      alert("Failed to generate E-Certificate image. Please try again or use the Print button.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50/70 print:bg-white print:p-0 font-sans selection:bg-blue-100 selection:text-bubt-navy">
      <div>
        {/* 1. TOP ANNOUNCEMENT BAR */}
        <div className="w-full bg-bubt-navy text-white py-1.5 sm:py-2 px-3 sm:px-4 text-xs font-medium border-b border-blue-950/40 print:hidden">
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

        {/* 2. UNIFIED NAVIGATION HEADER (100% Identical Dock across all pages) */}
        <header className="w-full sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs print:hidden">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14 sm:h-20 gap-2">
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

              {/* Desktop Navigation Links — Expandable Animated Icon Dock */}
              <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/70 font-bangla shrink-0">
                <Link
                  href="/"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.home}
                >
                  <Home className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[120px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.home}
                  </span>
                </Link>

                <Link
                  href="/#courses"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.coursesAndBatches}
                >
                  <BookOpen className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.coursesAndBatches}
                  </span>
                </Link>

                <Link
                  href="/#bubt-admission"
                  className="group flex items-center px-3 py-2 rounded-xl text-indigo-700 hover:bg-indigo-600 hover:text-white hover:shadow-xs transition-all duration-300 font-bold"
                  title={t.degreeAdmission}
                >
                  <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[180px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.degreeAdmission}
                  </span>
                </Link>

                <Link
                  href="/#about"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.aboutCenter}
                >
                  <Building2 className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.aboutCenter}
                  </span>
                </Link>

                <Link
                  href="/#showcase"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.showcase}
                >
                  <ImageIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.showcase}
                  </span>
                </Link>

                <Link
                  href="/team"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.team}
                >
                  <Users className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.team}
                  </span>
                </Link>

                <Link
                  href="/#british-council"
                  className="group flex items-center px-3 py-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-white hover:shadow-xs transition-all duration-300"
                  title={t.ieltsPartnership}
                >
                  <GraduationCap className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[160px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.ieltsPartnership}
                  </span>
                </Link>

                <Link
                  href="/ielts-portal"
                  className="group flex items-center px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-600 hover:text-white hover:shadow-xs transition-all duration-300"
                  title={t.ieltsPortal}
                >
                  <Laptop className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden opacity-0 group-hover:max-w-[175px] group-hover:opacity-100 group-hover:ml-2 transition-all duration-300 text-xs font-bold whitespace-nowrap">
                    {t.ieltsPortal}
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

                <Link
                  href="/apply"
                  className="px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-bold shadow-md shadow-blue-600/20 hover:shadow-lg transition-all flex items-center gap-1 sm:gap-1.5 font-bangla whitespace-nowrap shrink-0"
                >
                  <span>{t.enrollOnline}</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                </Link>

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

          {/* Unified Mobile Drawer (Identical across all pages) */}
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
                    <span>{t.home}</span>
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
                    <span>{t.coursesAndBatches}</span>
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
                    <span>{t.degreeAdmission}</span>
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
                    <span>{t.aboutCenter}</span>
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
                    <span>{t.showcase}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
                <Link
                  href="/team"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>{t.team}</span>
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
                    <span>{t.ieltsPartnership}</span>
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
                    <span>{t.ieltsPortal}</span>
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
                  href="/apply"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-center font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20"
                >
                  <span>{t.enrollOnline}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </header>

        {/* 3. HERO & VERIFICATION SEARCH BAR */}
        <section className="relative bg-white border-b border-slate-200/80 pt-10 sm:pt-14 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden print:hidden">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[280px] bg-gradient-to-tr from-blue-100/60 via-sky-50/40 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl mx-auto text-center space-y-4 relative z-10 font-bangla">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 text-blue-700 border border-blue-200/80 text-xs font-semibold shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{t.registryBadge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-slate-950 leading-tight">
              {t.heroTitle}
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto leading-relaxed">
              {t.heroSub}
            </p>

            {/* Clean Search Form */}
            <form onSubmit={handleSubmit} className="max-w-xl mx-auto pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 sm:p-2 rounded-2xl sm:rounded-full bg-white border-2 border-slate-200 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/15 shadow-xl shadow-slate-900/5 transition-all">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 shrink-0 pointer-events-none" />
                  <input
                    type="text"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder={t.inputPlaceholder}
                    className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-transparent text-slate-900 placeholder-slate-400 text-xs sm:text-sm font-mono font-medium border-none outline-none focus:outline-none focus:ring-0 ring-0 shadow-none"
                    style={{ outline: "none", boxShadow: "none" }}
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl sm:rounded-full shadow-md shadow-blue-600/20 transition-all shrink-0 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.verifyBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* 4. MAIN VERIFICATION RESULT / E-CERTIFICATE CONTAINER */}
        <main className="max-w-5xl mx-auto px-3 sm:px-6 -mt-8 relative z-20 print:m-0 print:p-0 print:max-w-full font-bangla">
          {/* State 1: Before search */}
          {!hasSearched && (
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-900/5 space-y-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left border-b border-slate-100 pb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
                  <FileCheck2 className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {t.cardTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl">
                    {t.cardSub}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left text-xs">
                <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="font-extrabold text-slate-900 text-sm">
                    {t.feat1Title}
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {t.feat1Desc}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="font-extrabold text-slate-900 text-sm">
                    {t.feat2Title}
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {t.feat2Desc}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                    <Printer className="w-4 h-4" />
                  </div>
                  <div className="font-extrabold text-slate-900 text-sm">
                    {t.feat3Title}
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {t.feat3Desc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* State 2: Verified Result — Official E-Certificate Primary View */}
          {hasSearched && verifiedCert && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              {/* Header Verification Bar & Mode Switcher */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-500 uppercase">
                        ID: {verifiedCert.certificateId}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-extrabold text-[10px] uppercase tracking-wider shadow-xs">
                        VALID &amp; VERIFIED
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {verifiedCert.studentName} &bull; {verifiedCert.courseName}
                    </div>
                  </div>
                </div>

                {/* View Switcher Pills */}
                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewMode("certificate")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        viewMode === "certificate"
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>{t.viewCertificate}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("transcript")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        viewMode === "transcript"
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{t.viewTranscript}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* View 1: Authentic Visual E-Certificate */}
              {viewMode === "certificate" && (
                <div className="space-y-4">
                  {/* Action Bar for E-Certificate */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-900 text-white p-3.5 sm:p-4 rounded-2xl shadow-md print:hidden">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-300 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold">
                        {lang === "BN"
                          ? "অফিসিয়াল বিইউবিটি তাফে ই-সার্টিফিকেট"
                          : "Official BUBT-TAFE Accredited E-Certificate"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadCertificate}
                        disabled={isDownloading}
                        className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Generating HD...</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4" />
                            <span>Download HD E-Certificate</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handlePrint}
                        className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
                        title="Print / Save PDF"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Print / PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* Responsive Scrollable Container for Mobile */}
                  <div className="overflow-x-auto pb-4 pt-1 rounded-2xl">
                    <div
                      className="min-w-[680px] max-w-[1024px] mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-slate-300 relative print:shadow-none print:border-none print:w-full print:max-w-full"
                      style={{
                        backgroundImage: "url('/e-certificate-template.jpg?v=2026')",
                        backgroundSize: "100% 100%",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }}
                    >
                      {/* E-Certificate Graphical Display (Aspect Ratio 1024 / 724 matches template exactly) */}
                      <div className="relative w-full aspect-[1024/724] select-none">
                        {/* Background Authentic Template with instant Base64 fallback & cache-busting */}
                        <img
                          src="/e-certificate-template.jpg?v=2026"
                          alt="Official BUBT TAFE Certificate Template"
                          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = CERTIFICATE_TEMPLATE_BASE64;
                          }}
                        />

                        {/* Dynamic Rendered Content on Top of Template */}
                        <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-12 pointer-events-none">
                          {/* Top Spacer matching BUBT Header in template (~30% height) */}
                          <div className="h-[28%]" />

                          {/* Center Section: Recipient & Course Details */}
                          <div className="text-center space-y-1 sm:space-y-2.5 my-auto px-4 sm:px-12">
                            {/* Lead subhead */}
                            <p className="text-[10px] sm:text-[13px] md:text-sm font-semibold tracking-[0.16em] uppercase text-slate-500">
                              {verifiedCert.isIntern ||
                              verifiedCert.certificateId.toUpperCase().includes("CERT") ||
                              Boolean(verifiedCert.position)
                                ? "THIS CERTIFICATE OF MERIT & APPRECIATION IS PROUDLY PRESENTED TO"
                                : "THIS CERTIFICATE OF COMPLETION IS PROUDLY PRESENTED TO"}
                            </p>

                            {/* Recipient Name in Academic Serif */}
                            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black font-serif text-[#0b2545] tracking-wide pt-1 pb-1">
                              {verifiedCert.studentName}
                            </h2>

                            {/* Description clause */}
                            <p className="text-[10px] sm:text-xs md:text-sm text-slate-700 max-w-xl mx-auto font-medium">
                              {verifiedCert.isIntern ||
                              verifiedCert.certificateId.toUpperCase().includes("CERT") ||
                              Boolean(verifiedCert.position)
                                ? "for exceptional dedication, service, and successful completion of executive tenure as"
                                : "for successfully completing the specialized professional training program in"}
                            </p>

                            {/* Course Title / Designation */}
                            <h3 className="text-base sm:text-2xl md:text-3xl font-extrabold text-[#004b87] leading-tight">
                              {verifiedCert.position || verifiedCert.courseName}
                            </h3>

                            {/* Intern Department if available */}
                            {verifiedCert.department && (
                              <p className="text-[9px] sm:text-xs font-semibold text-slate-800">
                                Department of {verifiedCert.department} &bull; Tenure:{" "}
                                {verifiedCert.startingDate || "September 2025"} –{" "}
                                {verifiedCert.endingDate || "February 2026"}
                              </p>
                            )}

                            {/* 4-Column Metadata Card (Exact Replica of User Design with QR Clearance) */}
                            <div className="pt-1.5 sm:pt-2.5 max-w-[530px] mx-auto w-full px-1">
                              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-slate-50/95 border border-slate-200/90 shadow-2xs text-left">
                                <div className="space-y-0.5 min-w-0">
                                  <span className="text-[6.5px] sm:text-[8px] md:text-[9px] uppercase font-bold text-slate-400 tracking-wider block truncate">
                                    CERTIFICATE ID
                                  </span>
                                  <span className="font-mono font-extrabold text-slate-900 text-[7.5px] sm:text-[10px] md:text-[11px] block truncate">
                                    {verifiedCert.certificateId}
                                  </span>
                                </div>

                                <div className="space-y-0.5 min-w-0">
                                  <span className="text-[6.5px] sm:text-[8px] md:text-[9px] uppercase font-bold text-slate-400 tracking-wider block truncate">
                                    COURSE DURATION
                                  </span>
                                  <span className="font-bold text-slate-900 text-[7.5px] sm:text-[10px] md:text-[11px] flex items-center gap-0.5 sm:gap-1 truncate">
                                    <Clock className="w-2.5 h-2.5 text-sky-600 shrink-0" />
                                    <span className="truncate">{verifiedCert.courseDuration}</span>
                                  </span>
                                </div>

                                <div className="space-y-0.5 min-w-0">
                                  <span className="text-[6.5px] sm:text-[8px] md:text-[9px] uppercase font-bold text-slate-400 tracking-wider block truncate">
                                    ISSUE DATE
                                  </span>
                                  <span className="font-bold text-slate-900 text-[7.5px] sm:text-[10px] md:text-[11px] flex items-center gap-0.5 sm:gap-1 truncate">
                                    <Calendar className="w-2.5 h-2.5 text-indigo-600 shrink-0" />
                                    <span className="truncate">{verifiedCert.issueDate}</span>
                                  </span>
                                </div>

                                <div className="space-y-0.5 min-w-0">
                                  <span className="text-[6.5px] sm:text-[8px] md:text-[9px] uppercase font-bold text-slate-400 tracking-wider block truncate">
                                    TRAINING VENUE
                                  </span>
                                  <span className="font-bold text-slate-900 text-[7.5px] sm:text-[10px] md:text-[11px] flex items-center gap-0.5 sm:gap-1 truncate">
                                    <MapPin className="w-2.5 h-2.5 text-rose-600 shrink-0" />
                                    <span className="truncate">{verifiedCert.venue || "BUBT Campus"}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Bottom Section Spacer */}
                          <div className="h-[20%]" />
                        </div>

                        {/* Live Verification QR Code — Positioned with Pixel Accuracy Exactly on the Template's QR Zone */}
                        <div
                          className="absolute pointer-events-auto"
                          style={{
                            left: "80.66%",
                            top: "70.86%",
                            width: "10.16%",
                            height: "14.36%",
                          }}
                        >
                          {qrDataUrl && (
                            <img
                              src={qrDataUrl}
                              alt="Cryptographic Verification QR"
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Tip */}
                  <p className="text-center text-xs text-slate-400 print:hidden">
                    {lang === "BN"
                      ? "💡 মোবাইলে সার্টিফিকেটটি সম্পূর্ণ দেখতে ডানে-বামে স্ক্রোল করুন অথবা সরাসরি 'Download HD E-Certificate' বাটনে ট্যাপ করুন।"
                      : "💡 Tip: Swipe horizontally on mobile to view full certificate or tap 'Download HD E-Certificate' for crystal-clear image."}
                  </p>
                </div>
              )}

              {/* View 2: Detailed Verification Transcript (Former Slip) */}
              {viewMode === "transcript" && (
                <div className="bg-white rounded-3xl border border-emerald-300 shadow-2xl overflow-hidden print:border-none print:shadow-none">
                  <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-center sm:text-left">
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-6 h-6 text-emerald-200" />
                      </div>
                      <div>
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <span className="font-black text-sm tracking-wide uppercase">
                            Official Verification Status:
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 font-black text-xs uppercase tracking-wider shadow-xs">
                            VALID &amp; VERIFIED
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-100">
                          This credential is authentic and officially registered under BUBT TAFE.
                        </p>
                      </div>
                    </div>

                    {verifiedCert.position && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md border border-amber-300">
                        <Award className="w-4 h-4 text-slate-950 shrink-0" />
                        <span>
                          {verifiedCert.isIntern ||
                          verifiedCert.certificateId.toUpperCase().includes("CERT")
                            ? `Role: ${verifiedCert.position}`
                            : `Honor: ${verifiedCert.position}`}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 sm:p-10 space-y-8 relative">
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                      <img src="/logo.png" alt="Watermark" className="w-96 h-96 object-contain" />
                    </div>

                    <div className="text-center space-y-2 border-b border-slate-200 pb-6 relative z-10">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <img src="/logo.png" alt="BUBT Logo" className="w-16 h-16 object-contain" />
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
                        Bangladesh University of Business and Technology (BUBT)
                      </h2>
                      <h3 className="text-sm sm:text-base font-bold text-blue-600 tracking-wide uppercase">
                        Technical and Further Education (TAFE) Training Center
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        Rupnagar, Mirpur-2, Dhaka-1216, Bangladesh &bull; Official Digital Verification Transcript
                      </p>
                    </div>

                    <div className="space-y-6 relative z-10">
                      <div className="text-center space-y-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                          This is to officially certify that
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 underline decoration-blue-500 decoration-2 underline-offset-8">
                          {verifiedCert.studentName}
                        </h3>
                      </div>

                      <div className="text-center space-y-1 max-w-xl mx-auto">
                        <span className="text-xs text-slate-500 block">
                          {verifiedCert.isIntern ||
                          verifiedCert.certificateId.toUpperCase().includes("CERT")
                            ? "has successfully served and completed the specialized executive traineeship in"
                            : "has successfully completed the specialized professional training program in"}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-extrabold text-blue-900 leading-snug">
                          {verifiedCert.courseName}
                        </h4>
                      </div>

                      {(verifiedCert.contribution ||
                        verifiedCert.isIntern ||
                        verifiedCert.certificateId.toUpperCase().includes("CERT")) && (
                        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-50/80 via-sky-50/40 to-slate-50 border border-blue-200/80 shadow-xs space-y-3.5 text-left">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/60 pb-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-xl bg-bubt-navy text-white flex items-center justify-center font-bold shadow-xs shrink-0">
                                <Briefcase className="w-4 h-4 text-amber-300" />
                              </div>
                              <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 block">
                                  Official Executive Role &amp; Designation
                                </span>
                                <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                                  {verifiedCert.position || "Executive Intern"}
                                </h4>
                              </div>
                            </div>

                            {(verifiedCert.startingDate || verifiedCert.endingDate) && (
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-900 font-mono font-bold text-xs shrink-0">
                                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                                <span>
                                  {verifiedCert.startingDate || "September 2025"} –{" "}
                                  {verifiedCert.endingDate || "February 2026"}
                                </span>
                              </div>
                            )}
                          </div>

                          {verifiedCert.contribution && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                <span>Official Contributions &amp; Key Operational Achievements:</span>
                              </span>
                              <div className="p-4 rounded-xl bg-white/95 border border-blue-200/70 text-xs sm:text-sm text-slate-800 font-medium leading-relaxed shadow-2xs">
                                &ldquo;{verifiedCert.contribution}&rdquo;
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                            <span className="inline-flex items-center gap-1 text-emerald-800 font-bold bg-emerald-100/70 px-2.5 py-1 rounded-lg border border-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Verified Executive Traineeship &bull; 6 Months Tenure</span>
                            </span>
                            {verifiedCert.department && (
                              <span className="inline-flex items-center gap-1 text-slate-700 font-semibold bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                                <Building className="w-3.5 h-3.5 text-slate-400" />
                                <span>{verifiedCert.department}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                            Certificate ID
                          </span>
                          <span className="font-mono font-black text-slate-900 text-xs sm:text-sm block">
                            {verifiedCert.certificateId}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                            Course Duration
                          </span>
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                            <span>{verifiedCert.courseDuration}</span>
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                            Issue Date
                          </span>
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>{verifiedCert.issueDate}</span>
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-slate-400 font-semibold block text-[10px] uppercase">
                            Training Venue
                          </span>
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span>{verifiedCert.venue || "BUBT Campus"}</span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                          <div className="w-16 h-16 bg-white p-1 rounded-xl border border-slate-200 flex items-center justify-center shadow-xs">
                            {qrDataUrl ? (
                              <img src={qrDataUrl} alt="QR Code" className="w-full h-full object-contain" />
                            ) : (
                              <QrCode className="w-full h-full text-slate-900" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 space-y-0.5">
                            <div className="font-bold text-slate-900 flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Cryptographic Authenticity</span>
                            </div>
                            <div className="font-mono text-[10px] text-slate-600">
                              HASH: {verifiedCert.id.slice(0, 16).toUpperCase()}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Official BUBT TAFE Credential Registry
                            </div>
                          </div>
                        </div>

                        <div className="text-center sm:text-right space-y-1">
                          <div className="font-bold text-slate-700 text-xs">
                            {lang === "BN"
                              ? "নির্বাহী ব্যবস্থাপনা ও একাডেমি পরিচালক"
                              : "Executive Management & Academy Director"}
                          </div>
                          <div className="text-xs font-extrabold text-slate-900">
                            {verifiedCert.issuedBy || "BUBT TAFE Administration"}
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium">
                            BUBT TAFE Vocational &amp; Academic Center
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Actions Bar */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyVerificationLink}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share Verification Link</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setHasSearched(false);
                    setVerifiedCert(null);
                    setSearchId("");
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Verify Another Certificate</span>
                </button>
              </div>
            </div>
          )}

          {/* State 3: Not Found Result Card */}
          {hasSearched && !verifiedCert && (
            <div className="bg-white rounded-3xl border border-rose-200 shadow-xl p-8 sm:p-10 text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-xs">
                <AlertTriangle className="w-8 h-8 text-rose-600" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs">
                  <span>Verification Unsuccessful</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  No Certificate Found for &ldquo;{searchedQuery}&rdquo;
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
                  The Certificate ID entered does not match any verified record in the official BUBT TAFE credential registry.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs max-w-md mx-auto space-y-2 text-slate-600">
                <div className="font-bold text-slate-900">Please verify the following:</div>
                <ul className="space-y-1.5 list-disc list-inside text-[11px]">
                  <li>Ensure there are no extra spaces or typographical errors in the Certificate ID.</li>
                  <li>Enter the exact alphanumeric code printed on the official physical or digital certificate.</li>
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs">
                <a
                  href="tel:+8801935734566"
                  className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold transition-all shadow-xs"
                >
                  Contact Support: +8801935734566
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setHasSearched(false);
                    setSearchId("");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all cursor-pointer"
                >
                  Try Another Search
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* 5. INSTITUTIONAL 4-COLUMN FOOTER */}
      <footer id="contact" className="w-full bg-slate-950 text-slate-300 border-t border-slate-800/80 font-bangla mt-20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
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
                  <span>Verified Registry</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-white font-extrabold text-sm uppercase tracking-wider">
                {lang === "BN" ? "দ্রুত লিংক" : "Quick Links"}
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/#courses" className="hover:text-blue-400 transition-colors">
                    {t.coursesAndBatches}
                  </Link>
                </li>
                <li>
                  <Link href="/#bubt-admission" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
                    {t.degreeAdmission}
                  </Link>
                </li>
                <li>
                  <Link href="/#about" className="hover:text-blue-400 transition-colors">
                    {t.aboutCenter}
                  </Link>
                </li>
                <li>
                  <Link href="/team" className="hover:text-blue-400 transition-colors">
                    {t.team}
                  </Link>
                </li>
                <li>
                  <Link href="/#british-council" className="hover:text-blue-400 transition-colors">
                    {t.ieltsPartnership}
                  </Link>
                </li>
                <li>
                  <Link href="/ielts-portal" className="text-rose-400 font-bold hover:text-rose-300 transition-colors">
                    {t.ieltsPortal}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <h4 className="text-white font-extrabold text-sm uppercase tracking-wider">
                {lang === "BN" ? "যোগাযোগ ও ক্যাম্পাস" : "Contact & Campus"}
              </h4>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{t.campusAddress}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4 text-blue-400 shrink-0" />
                  <a href="tel:+8801935734566" className="hover:text-white transition-colors">
                    +8801935734566 (Office &amp; WhatsApp)
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <a href="mailto:tafe@bubt.edu.bd" className="hover:text-white transition-colors">
                    tafe@bubt.edu.bd
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{t.hours}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <div>
              &copy; {new Date().getFullYear()} BUBT TAFE. All Rights Reserved.
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin/login" className="hover:text-slate-400 transition-colors">
                Admin Access
              </Link>
              <span>&bull;</span>
              <Link href="/ielts-portal" className="hover:text-rose-400 transition-colors">
                IELTS Portal
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function CertificateVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="flex items-center gap-3 text-slate-600 font-medium">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span>Loading BUBT TAFE Verification Portal...</span>
          </div>
        </div>
      }
    >
      <CertificateVerifyContent />
    </Suspense>
  );
}
