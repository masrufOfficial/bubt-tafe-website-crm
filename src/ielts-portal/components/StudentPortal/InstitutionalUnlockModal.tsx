'use client';

import React, { useState } from 'react';
import { Lock, Unlock, ShieldAlert, X, Building2, KeyRound, CheckCircle2, ArrowRight } from 'lucide-react';
import { MockTest } from '@/ielts-portal/types';
import { verifyInstitutionalUnlockCode, unlockTestForSession, getInstitutionalUnlockCode } from '@/ielts-portal/lib/storage';

interface InstitutionalUnlockModalProps {
  test: MockTest;
  targetModule?: 'listening' | 'reading' | 'writing' | 'speaking';
  isOpen: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

export const InstitutionalUnlockModal: React.FC<InstitutionalUnlockModalProps> = ({
  test,
  targetModule = 'listening',
  isOpen,
  onClose,
  onUnlocked,
}) => {
  const [accessCode, setAccessCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const currentCode = typeof window !== 'undefined' ? getInstitutionalUnlockCode() : 'BUBT-2026';

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (verifyInstitutionalUnlockCode(accessCode)) {
      setIsSuccess(true);
      unlockTestForSession(test.id);
      setTimeout(() => {
        setIsSuccess(false);
        setAccessCode('');
        onUnlocked();
      }, 700);
    } else {
      setErrorMessage('Invalid access code. Please check with your invigilator or Room 307 desk.');
    }
  };

  const handleQuickFill = () => {
    setAccessCode(currentCode);
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#0a0f24] text-white rounded-3xl p-6 sm:p-7 border border-amber-500/30 shadow-2xl space-y-5 text-center">
        {/* Top Accent Gradient Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-[#D4614B] to-blue-600 absolute top-0 left-0 rounded-t-3xl" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold shrink-0">
              <Lock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Institutional Mock
                </span>
                <span className="text-[10px] font-mono px-2 py-0.2 bg-amber-500/20 border border-amber-500/30 rounded text-amber-300">
                  Locked
                </span>
              </div>
              <h4 className="text-sm font-bold text-white leading-tight mt-0.5">{test.title}</h4>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Informational Box */}
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-left text-xs text-amber-200 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Official BUBT Examination Session</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            This examination is designated for formal institutional assessment. Test scores are sealed into the faculty moderation desk and hardcopy signed TRFs must be collected from Room 307.
          </p>
        </div>

        {/* Unlock Form */}
        <form onSubmit={handleUnlock} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Enter Institutional Access Code / Passcode:
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoFocus
                placeholder={`e.g. ${currentCode}`}
                value={accessCode}
                onChange={(e) => {
                  setAccessCode(e.target.value.toUpperCase());
                  setErrorMessage(null);
                }}
                className="w-full pl-10 pr-4 py-3 text-sm bg-black/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-white font-mono tracking-wider uppercase placeholder:text-slate-500"
              />
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            {errorMessage && (
              <p className="text-xs font-semibold text-red-400 mt-2 flex items-center gap-1.5">
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            )}

            {isSuccess && (
              <p className="text-xs font-bold text-emerald-400 mt-2 flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Access verified! Launching examination...</span>
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSuccess}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-[#D4614B] hover:from-amber-500 hover:to-[#e06d57] text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 disabled:opacity-50"
            >
              <Unlock className="w-4 h-4" />
              <span>{isSuccess ? 'Unlocking...' : 'Unlock & Start Examination'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold border border-white/10 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Candidate Helper Note */}
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400">Institutional Access Key:</span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[10px] font-mono text-amber-400 hover:underline flex items-center gap-1 font-bold"
            >
              <span>Auto-Fill: {currentCode}</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Authorized candidates and faculty can use the standard session code <code className="text-amber-300 font-mono font-bold bg-white/10 px-1 py-0.5 rounded">{currentCode}</code> configured in the staff dashboard.
          </p>
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span className="flex items-center gap-1">
            <Building2 className="w-3 h-3 text-amber-400" /> Room 307 Desk Active
          </span>
          <span>BUBT TAFE Exam Protocol</span>
        </div>
      </div>
    </div>
  );
};
