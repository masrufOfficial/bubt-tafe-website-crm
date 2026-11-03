"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, KeyRound, X, AlertCircle } from "lucide-react";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export default function VerificationModal({
  isOpen,
  onClose,
  onVerified,
}: VerificationModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "2026" || pin === "admin123" || pin === "admin") {
      setError(null);
      onVerified();
    } else {
      setError("Invalid security PIN. (Default Admin PIN is 2026)");
    }
  };

  const handleQuickDemo = () => {
    setPin("2026");
    onVerified();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-bubt-navy to-bubt-blue text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <ShieldCheck className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Admin Security Verification</h3>
              <p className="text-xs text-blue-100 font-medium">BUBT TAFE Executive Access Gate</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleVerify} className="p-6 space-y-4">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-bubt-navy flex items-center justify-center mx-auto mb-2 border border-blue-100">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-slate-800">Enter Admin Verification PIN</h4>
            <p className="text-xs text-slate-500">
              Protected area for BUBT TAFE Super Admin & Management
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="relative">
              <input
                type="password"
                maxLength={8}
                required
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN (Default: 2026)"
                className="w-full text-center text-lg tracking-widest font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
              />
              <KeyRound className="w-5 h-5 text-slate-400 absolute right-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
            >
              Verify & Enter Super Admin Panel
            </button>

            <button
              type="button"
              onClick={handleQuickDemo}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              1-Click Instant Verify (PIN: 2026)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
