"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { crmStore } from "../../lib/store";
import { syncService } from "../../lib/syncService";
import {
  Lock,
  Mail,
  KeyRound,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);

  // Sync latest users from cloud on mount
  React.useEffect(() => {
    syncService.fetchCloudUsers();
    setCurrentUser(crmStore.currentUser);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const inputEmail = email.trim().toLowerCase();
    const inputPin = pin.trim();

    // 1. Super Admin master credentials check
    const isSuperAdminEmail =
      inputEmail === "admin@bubt.edu.bd" ||
      inputEmail === "masruf@bubt.edu.bd" ||
      inputEmail === "mmrhridoy99@gmail.com";
    const isSuperAdminPass =
      inputPin === "admin2026" || inputPin === "2026" || inputPin === "admin123";

    if (isSuperAdminEmail && isSuperAdminPass) {
      let adminUser =
        crmStore.users.find((u) => u.email.toLowerCase() === inputEmail) ||
        crmStore.users.find((u) => u.role === "ADMIN");

      if (!adminUser) {
        adminUser = {
          id: "11111111-1111-1111-1111-111111111111",
          name: inputEmail.includes("hridoy") ? "Hridoy Rahman" : "Masruf Rahman",
          email: inputEmail,
          role: "ADMIN",
          department: "Executive Management",
          phone: "+8801935734566",
          pin: "2026",
          avatar: "/logo.png",
          joinedDate: "2024-01-01",
          isActive: true,
        };
        crmStore.setUsersFromSync([...crmStore.users, adminUser]);
        syncService.syncUserToCloud(adminUser);
      }
      crmStore.setCurrentUser(adminUser);
      window.location.href = "/admin";
      return;
    }

    // 2. Check in local/hydrated store users (Interns or Staff)
    let matchedUser = crmStore.users.find(
      (u) =>
        u.email.toLowerCase() === inputEmail &&
        (String(u.pin || "").trim() === inputPin || (u.role === "ADMIN" && isSuperAdminPass))
    );

    // 3. Fallback: Query PostgreSQL API directly in real-time
    if (!matchedUser) {
      try {
        await syncService.fetchCloudUsers();
        matchedUser = crmStore.users.find(
          (u) =>
            u.email.toLowerCase() === inputEmail &&
            (String(u.pin || "").trim() === inputPin || (u.role === "ADMIN" && isSuperAdminPass))
        );
      } catch (err) {
        console.warn("PostgreSQL auth lookup error:", err);
      }
    }

    if (matchedUser) {
      crmStore.setCurrentUser(matchedUser);
      window.location.href = matchedUser.role === "ADMIN" ? "/admin" : "/intern";
    } else {
      setError("ভুল ইমেইল বা সিকিউরিটি পাসওয়ার্ড। অনুগ্রহ করে সঠিক তথ্য দিয়ে পুনরায় চেষ্টা করুন।");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      {/* Brand Header with Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="BUBT TAFE Logo"
            className="w-14 h-14 object-contain group-hover:scale-105 transition-transform"
          />
          <div className="text-left">
            <div className="font-black text-2xl text-bubt-navy tracking-tight leading-none">
              BUBT TAFE
            </div>
            <div className="text-xs text-slate-500 font-medium font-bangla">ম্যানেজমেন্ট ও অপারেশনাল পোর্টাল</div>
          </div>
        </Link>

        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-bangla">
          স্টাফ ও এডমিন লগইন
        </h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto font-bangla">
          সুপার এডমিন ও ইন্টার্ন কর্মীদের জন্য সুরক্ষিত এক্সেস গেটওয়ে
        </p>
      </div>

      {/* Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-slate-200/80 sm:px-10 space-y-6">
          {currentUser && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 font-bangla text-xs">
              <div>
                <span className="font-bold text-amber-900 block">বর্তমান একাউন্ট:</span>
                <span className="text-amber-800 font-medium">{currentUser.name} ({currentUser.role})</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  crmStore.setCurrentUser(null);
                  setCurrentUser(null);
                }}
                className="px-3 py-1.5 bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-xl font-bold text-xs transition-colors shrink-0 shadow-2xs"
              >
                লগআউট করুন
              </button>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 font-bangla">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 font-bangla">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                অফিসিয়াল ইমেইল এড্রেস
              </label>
              <div className="relative font-sans">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bubt.edu.bd অথবা ইন্টার্ন ইমেইল"
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl pl-10 pr-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                পাসওয়ার্ড বা সিকিউরিটি পিন (Security PIN / Password)
              </label>
              <div className="relative font-sans">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="এডমিন পাসওয়ার্ড বা ইন্টার্ন ৪-ডিজিট পিন"
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-mono rounded-xl pl-10 pr-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{isSubmitting ? "যাচাই করা হচ্ছে..." : "লগইন করুন"}</span>
            </button>
          </form>
        </div>

        {/* Back Link */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-bubt-navy transition-colors inline-flex items-center gap-1 font-bangla"
          >
            &larr; পাবলিক হোমপেইজে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
