"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { crmStore } from "../lib/store";
import { User } from "../lib/types";
import {
  Shield,
  UserCheck,
  Sparkles,
  ClipboardList,
  LogOut,
  ChevronDown,
  Building2,
  Lock,
  Laptop,
  Languages,
  Facebook,
  Presentation,
  Award,
} from "lucide-react";

interface NavbarProps {
  onOpenAiCopilot?: () => void;
}

export default function Navbar({ onOpenAiCopilot }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [portal, setPortal] = useState<"TAFE" | "FREELANCING">("TAFE");
  const [lang, setLang] = useState<"BN" | "EN">("EN");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showPortalMenu, setShowPortalMenu] = useState(false);

  useEffect(() => {
    setCurrentUser(crmStore.currentUser);
    setPortal(crmStore.currentPortal);
    setLang(crmStore.currentLanguage);

    const unsub = crmStore.subscribe(() => {
      setCurrentUser(crmStore.currentUser);
      setPortal(crmStore.currentPortal);
      setLang(crmStore.currentLanguage);
    });

    return () => {
      unsub();
    };
  }, []);

  const handleLogout = () => {
    crmStore.setCurrentUser(null);
    setShowUserMenu(false);
    router.push("/login");
  };

  const handleToggleLang = () => {
    crmStore.toggleLanguage();
  };

  const isAdmin = currentUser?.role === "ADMIN" || pathname.startsWith("/admin");
  const isIntern = currentUser?.role === "INTERN" || pathname.startsWith("/intern");

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo with official BUBT emblem */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link href="/" className="flex items-center space-x-3 shrink-0 group">
              <img
                src="/logo.png"
                alt="BUBT TAFE Logo"
                className="w-10 h-10 object-contain group-hover:scale-105 transition-transform shrink-0"
              />
              <div className="flex flex-col shrink-0">
                <span className="font-extrabold text-lg text-bubt-navy tracking-tight leading-none flex items-center gap-1.5 whitespace-nowrap">
                  BUBT TAFE
                  <span className="text-[10px] font-bold uppercase bg-blue-50 text-bubt-blue px-2 py-0.5 rounded-full border border-blue-200 whitespace-nowrap shrink-0">
                    CRM
                  </span>
                </span>
                <span className="text-[10px] text-slate-500 font-medium font-bangla whitespace-nowrap">
                  {lang === "BN"
                    ? isAdmin
                      ? "সুপার এডমিন কন্ট্রোল"
                      : isIntern
                      ? "ইন্টার্ন ওয়ার্কস্পেস"
                      : "টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন"
                    : isAdmin
                    ? "Super Admin Master"
                    : isIntern
                    ? "Intern Workspace"
                    : "Technical & Further Education"}
                </span>
              </div>
            </Link>

            {/* Portal Switcher Dropdown */}
            <div className="relative hidden md:block pl-3 border-l border-slate-200">
              <button
                onClick={() => setShowPortalMenu(!showPortalMenu)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-bubt-navy bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg transition-colors font-bangla"
              >
                <Building2 className="w-3.5 h-3.5 text-bubt-blue" />
                <span>
                  {portal === "TAFE"
                    ? lang === "BN"
                      ? "BUBT TAFE ট্রেনিং সেন্টার"
                      : "BUBT TAFE Training Center"
                    : lang === "BN"
                    ? "ফ্রিল্যান্সিং ট্রেনিং সেন্টার"
                    : "Freelancing Training Center"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showPortalMenu && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div
                    onClick={() => {
                      crmStore.setPortal("TAFE");
                      setShowPortalMenu(false);
                    }}
                    className={`p-2.5 rounded-lg cursor-pointer transition-colors ${
                      portal === "TAFE" ? "bg-blue-50 text-bubt-navy font-semibold" : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img src="/logo.png" alt="Logo" className="w-5 h-5 object-contain" />
                      <div className="text-xs font-bangla">
                        <div className="font-bold">BUBT TAFE Training Center</div>
                        <div className="text-[10px] text-slate-500">
                          {lang === "BN" ? "অফিসিয়াল ভোকেশনাল ও ল্যাঙ্গুয়েজ সিআরএম" : "Vocational & IELTS System"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    onClick={() => {
                      crmStore.setPortal("FREELANCING");
                      setShowPortalMenu(false);
                    }}
                    className={`p-2.5 rounded-lg cursor-pointer transition-colors mt-1 ${
                      portal === "FREELANCING" ? "bg-blue-50 text-bubt-navy font-semibold" : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Laptop className="w-4 h-4 text-emerald-600" />
                      <div className="text-xs font-bangla">
                        <div className="font-bold flex items-center gap-1.5">
                          Freelancing Training Center
                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                            Phase 2
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {lang === "BN" ? "মার্কেটপ্লেস ও স্কিল বুটক্যাম্প" : "Marketplace Skills Track"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 font-bangla whitespace-nowrap">
            {isAdmin && (
              <Link
                href="/admin"
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  pathname.startsWith("/admin")
                    ? "bg-bubt-navy text-white shadow-xs"
                    : "text-slate-600 hover:text-bubt-navy hover:bg-slate-100"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                {lang === "BN" ? "এডমিন ড্যাশবোর্ড" : "Admin Panel"}
              </Link>
            )}

            {isIntern && (
              <Link
                href="/intern"
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  pathname.startsWith("/intern")
                    ? "bg-bubt-navy text-white shadow-xs"
                    : "text-slate-600 hover:text-bubt-navy hover:bg-slate-100"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {lang === "BN" ? "ইন্টার্ন ওয়ার্কস্পেস" : "Intern Workspace"}
              </Link>
            )}

            <Link
              href="/verify"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                pathname.startsWith("/verify")
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{lang === "BN" ? "সার্টিফিকেট যাচাই" : "Verify Certificate"}</span>
            </Link>

            <Link
              href="/apply"
              target="_blank"
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-bubt-navy hover:bg-slate-100 flex items-center gap-1.5 whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
              <span>{lang === "BN" ? "ভর্তি ফর্ম" : "Apply Form"}</span>
            </Link>

            {/* BUBT TAFE Facebook Page */}
            <a
              href="https://www.facebook.com/bubttafe"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Facebook className="w-3.5 h-3.5" />
              <span>Facebook</span>
            </a>
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Language Switcher Button in CRM Header */}
            <button
              onClick={handleToggleLang}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5 text-bubt-blue" />
              <span className="font-bangla">{lang === "BN" ? "English" : "বাংলা"}</span>
            </button>

            {onOpenAiCopilot && (
              <button
                onClick={onOpenAiCopilot}
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-950 hover:to-indigo-950 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm hover:shadow transition-all font-bangla"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>{lang === "BN" ? "AI অ্যানালিস্ট" : "AI Copilot"}</span>
              </button>
            )}

            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 border border-slate-200/80 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-bubt-navy text-white flex items-center justify-center text-xs font-bold shadow-xs overflow-hidden">
                    {currentUser?.avatar && currentUser.avatar !== "/logo.png" ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      currentUser?.name ? currentUser.name.charAt(0) : "A"
                    )}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 leading-tight">
                      {currentUser?.name || "BUBT Staff"}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium font-bangla">
                      {lang === "BN"
                        ? currentUser?.role === "INTERN"
                          ? "ইন্টার্ন একাউন্ট"
                          : "সুপার এডমিন"
                        : currentUser?.role === "INTERN"
                        ? "Intern Staff"
                        : "Super Admin"}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in font-bangla">
                    <div className="p-2 border-b border-slate-100">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {currentUser?.name || "BUBT Staff"}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate font-sans">
                        {currentUser?.email || "staff@bubt.edu.bd"}
                      </div>
                    </div>

                    <div className="pt-2 space-y-1">
                      <Link
                        href="/presentation"
                        target="_blank"
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <Presentation className="w-3.5 h-3.5 text-blue-600" />
                        <span>{lang === "BN" ? "মিটিং স্লাইড ডেক" : "Meeting Slide Deck"}</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {lang === "BN" ? "লগ আউট" : "Sign Out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
