"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { crmStore } from "../../lib/store";
import { syncService } from "../../lib/syncService";
import {
  Lock,
  UserCheck,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  GraduationCap,
  Building2,
  Mic,
} from "lucide-react";

export default function LoginPage() {
  const [selectedPortal, setSelectedPortal] = useState<"TAFE" | "IELTS" | "EVALUATOR">("TAFE");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isIeltsLoggedIn, setIsIeltsLoggedIn] = useState(false);

  useEffect(() => {
    syncService.fetchCloudUsers();
    setCurrentUser(crmStore.currentUser);
    if (typeof window !== "undefined") {
      setIsIeltsLoggedIn(sessionStorage.getItem("bubt_admin_auth") === "true");
      const params = new URLSearchParams(window.location.search);
      const portalParam = params.get("portal")?.toLowerCase();
      if (portalParam === "ielts") {
        setSelectedPortal("IELTS");
      } else if (portalParam === "evaluator") {
        setSelectedPortal("EVALUATOR");
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const inputId = identifier.trim();
    const inputPass = password.trim();

    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_LOGIN",
          payload: {
            userId: inputId,
            email: inputId,
            password: inputPass,
            pin: inputPass,
            portal: selectedPortal,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (data.portal === "IELTS_EVALUATOR" || data.user?.role === "EVALUATOR") {
            if (typeof window !== "undefined") {
              sessionStorage.setItem("bubt_admin_auth", "true");
              sessionStorage.setItem("bubt_ielts_role", "EVALUATOR");
              sessionStorage.setItem("bubt_ielts_admin_user", data.user?.name || "Speaking Evaluator");
            }
            window.location.href = "/ielts-portal/admin";
            return;
          }
          if (data.portal === "IELTS_ADMIN") {
            if (typeof window !== "undefined") {
              sessionStorage.setItem("bubt_admin_auth", "true");
              sessionStorage.setItem("bubt_ielts_role", "ADMIN");
              sessionStorage.setItem("bubt_ielts_admin_user", data.user?.name || "CD-IELTS Examiner");
            }
            window.location.href = "/ielts-portal/admin";
            return;
          }
          if (data.user) {
            crmStore.setCurrentUser(data.user);
            window.location.href = data.redirectTo || (data.user.role === "ADMIN" ? "/admin" : "/intern");
            return;
          }
        }
      }
    } catch (err) {
      console.warn("Server auth check error:", err);
    }

    setError(
      selectedPortal === "EVALUATOR"
        ? "Invalid Speaking Evaluator User ID or PIN. Please verify your credentials."
        : selectedPortal === "IELTS"
        ? "Invalid CD-IELTS Admin User ID or Password. Please verify your credentials."
        : "Invalid TAFE Admin User ID or Password. Please verify your credentials."
    );
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      {/* Brand Header with Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3 px-4">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="BUBT TAFE Logo"
            className="w-14 h-14 object-contain group-hover:scale-105 transition-transform"
          />
          <div className="text-left">
            <div className="font-black text-2xl text-bubt-navy tracking-tight leading-none">
              BUBT TAFE &amp; CD-IELTS
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Unified Central Administration Gateway
            </div>
          </div>
        </Link>

        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Central Admin &amp; Staff Sign In
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Single sign-on gateway for BUBT TAFE CRM Administration and BUBT CD-IELTS Examiner Portal
        </p>
      </div>

      {/* Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-slate-200/80 sm:px-10 space-y-6">
          {/* Portal Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setSelectedPortal("TAFE");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[11px] font-bold transition-all ${
                selectedPortal === "TAFE"
                  ? "bg-bubt-navy text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>CRM Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPortal("IELTS");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[11px] font-bold transition-all ${
                selectedPortal === "IELTS"
                  ? "bg-[#0b2860] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>IELTS Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPortal("EVALUATOR");
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-[11px] font-bold transition-all ${
                selectedPortal === "EVALUATOR"
                  ? "bg-purple-700 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Speaking Evaluator</span>
            </button>
          </div>

          {selectedPortal === "TAFE" && currentUser && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-amber-900 block">Active CRM Session:</span>
                <span className="text-amber-800 font-medium">
                  {currentUser.name} ({currentUser.role})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Link
                  href={currentUser.role === "ADMIN" ? "/admin" : "/intern"}
                  className="px-2.5 py-1.5 bg-amber-900 text-white rounded-xl font-bold text-xs"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    crmStore.setCurrentUser(null);
                    setCurrentUser(null);
                  }}
                  className="px-2.5 py-1.5 bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-xl font-bold text-xs transition-colors shrink-0"
                >
                  Logout
                </button>
              </div>
            </div>
          )}

          {selectedPortal === "IELTS" && isIeltsLoggedIn && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-emerald-900 block">Active CD-IELTS Session:</span>
                <span className="text-emerald-800 font-medium">CD-IELTS Examiner Hub</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Link
                  href="/ielts-portal/admin"
                  className="px-2.5 py-1.5 bg-[#0b2860] text-white rounded-xl font-bold text-xs"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.removeItem("bubt_admin_auth");
                    sessionStorage.removeItem("bubt_ielts_admin_user");
                    setIsIeltsLoggedIn(false);
                  }}
                  className="px-2.5 py-1.5 bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 rounded-xl font-bold text-xs transition-colors shrink-0"
                >
                  Logout
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {selectedPortal === "EVALUATOR"
                  ? "Speaking Evaluator ID or Email"
                  : selectedPortal === "IELTS"
                  ? "CD-IELTS Admin User ID"
                  : "TAFE Admin User ID"}
              </label>
              <div className="relative font-sans">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    selectedPortal === "EVALUATOR"
                      ? "e.g. EVAL-BUBT-2026 or email"
                      : "Enter your User ID"
                  }
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono rounded-xl pl-10 pr-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {selectedPortal === "EVALUATOR" ? "Security PIN / Password" : "Password"}
              </label>
              <div className="relative font-sans">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    selectedPortal === "EVALUATOR"
                      ? "Enter Evaluator PIN (e.g. Eval#Bubt2026!)"
                      : "Enter your password"
                  }
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono rounded-xl pl-10 pr-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 px-4 rounded-xl text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 ${
                selectedPortal === "EVALUATOR"
                  ? "bg-purple-700 hover:bg-purple-800"
                  : selectedPortal === "IELTS"
                  ? "bg-[#0b2860] hover:bg-blue-950"
                  : "bg-bubt-navy hover:bg-blue-900"
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? "Verifying Credentials..."
                  : selectedPortal === "EVALUATOR"
                  ? "Sign In to Speaking Evaluation Lab"
                  : selectedPortal === "IELTS"
                  ? "Sign In to CD-IELTS Admin Portal"
                  : "Sign In to BUBT TAFE CRM Portal"}
              </span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Protected by BUBT TAFE Server-Side Authentication</span>
          </div>
        </div>

        {/* Back Links */}
        <div className="flex items-center justify-center gap-6 mt-6">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-bubt-navy transition-colors"
          >
            &larr; BUBT TAFE Home
          </Link>
          <Link
            href="/ielts-portal"
            className="text-xs font-semibold text-slate-500 hover:text-bubt-navy transition-colors"
          >
            CD-IELTS Student Portal &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
