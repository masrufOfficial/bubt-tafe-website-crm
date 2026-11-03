'use client';

import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  School,
  MapPin,
  Target,
  CheckCircle2,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  LogIn,
} from 'lucide-react';
import { Candidate } from '@/ielts-portal/types';
import { saveCandidate, getCandidates, generateCandidateId } from '@/ielts-portal/lib/storage';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegistered: (newCandidate: Candidate) => void;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegistered,
}) => {
  const [activeTab, setActiveTab] = useState<'google' | 'manual' | 'existing'>('google');

  // Manual Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [university, setUniversity] = useState('BUBT (Bangladesh University of Business and Technology)');
  const [address, setAddress] = useState('Rupnagar, Mirpur-2, Dhaka-1216');
  const [targetBand, setTargetBand] = useState<number>(7.5);

  // Existing Candidate Login State
  const [existingId, setExistingId] = useState('');
  const [existingError, setExistingError] = useState('');

  // Google Sign-In Simulation State
  const [googleStep, setGoogleStep] = useState<'prompt' | 'select' | 'custom'>('prompt');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  // Success State
  const [isSuccess, setIsSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');
  const [successCandidate, setSuccessCandidate] = useState<Candidate | null>(null);

  if (!isOpen) return null;

  // Handle Google Instant Login
  const handleGoogleAccountSelect = (selectedName: string, selectedEmail: string) => {
    const candidateId = generateCandidateId();
    const newCandidate: Candidate = {
      id: candidateId,
      name: selectedName,
      email: selectedEmail,
      mobile: '+880 1827-459921',
      university: 'BUBT (Faculty of Engineering & Applied Sciences)',
      address: 'Mirpur-2, Dhaka, Bangladesh',
      targetBand: 7.5,
      registeredAt: new Date().toISOString(),
      googleId: `goog_${Math.random().toString(36).substring(2, 9)}`,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedName)}`,
    };

    saveCandidate(newCandidate);
    setGeneratedId(candidateId);
    setSuccessCandidate(newCandidate);
    setIsSuccess(true);

    setTimeout(() => {
      onRegistered(newCandidate);
      setIsSuccess(false);
      onClose();
    }, 1400);
  };

  // Handle Manual Form Submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !mobile) {
      alert('Please fill out all required fields.');
      return;
    }

    const candidateId = generateCandidateId();
    const newCandidate: Candidate = {
      id: candidateId,
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      university: university.trim() || 'BUBT',
      address: address.trim() || 'Dhaka, Bangladesh',
      targetBand: targetBand,
      registeredAt: new Date().toISOString(),
    };

    saveCandidate(newCandidate);
    setGeneratedId(candidateId);
    setSuccessCandidate(newCandidate);
    setIsSuccess(true);

    setTimeout(() => {
      onRegistered(newCandidate);
      setIsSuccess(false);
      onClose();
    }, 1400);
  };

  // Handle Existing ID Login
  const handleExistingLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setExistingError('');
    const idToFind = existingId.trim().toUpperCase();
    if (!idToFind) return;

    const allCandidates = getCandidates();
    const matched = allCandidates.find((c) => c.id.toUpperCase() === idToFind);

    if (matched) {
      setGeneratedId(matched.id);
      setSuccessCandidate(matched);
      setIsSuccess(true);

      setTimeout(() => {
        onRegistered(matched);
        setIsSuccess(false);
        onClose();
      }, 1000);
    } else {
      setExistingError(`No candidate found with ID "${idToFind}". Please verify or create a new profile.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0e1428] text-white rounded-3xl shadow-2xl border border-white/15 overflow-hidden">
        {/* Accent Bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#D4614B] via-blue-600 to-[#D4614B]" />

        {/* Modal Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D4614B]/20 text-[#D4614B] border border-[#D4614B]/30 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-editorial tracking-wide">
                Student Account Access
              </h3>
              <p className="text-xs text-slate-400">
                IELTS Academy BUBT Â· Official Examination Portal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        {!isSuccess && (
          <div className="grid grid-cols-3 border-b border-white/10 bg-black/20 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('google')}
              className={`py-3 px-2 text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'google'
                  ? 'text-white border-b-2 border-[#D4614B] bg-white/5 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Google Sign-In</span>
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`py-3 px-2 text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'manual'
                  ? 'text-white border-b-2 border-[#D4614B] bg-white/5 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Manual Register</span>
            </button>
            <button
              onClick={() => setActiveTab('existing')}
              className={`py-3 px-2 text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'existing'
                  ? 'text-white border-b-2 border-[#D4614B] bg-white/5 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Existing ID</span>
            </button>
          </div>
        )}

        {/* Content Body */}
        {isSuccess ? (
          <div className="p-8 sm:p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-white">Login Successful!</h4>
              <p className="text-xs text-slate-400 mt-1">
                Candidate authenticated for computer-delivered IELTS testing.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 max-w-sm mx-auto space-y-1">
              <div className="text-[11px] text-slate-400 uppercase font-mono tracking-wider">
                Official Student ID:
              </div>
              <div className="text-xl font-black font-mono text-[#D4614B]">
                {generatedId}
              </div>
              <div className="text-xs text-slate-300 font-medium">
                {successCandidate?.name}
              </div>
            </div>
            <p className="text-xs text-emerald-400 flex items-center justify-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Initializing testing session...
            </p>
          </div>
        ) : activeTab === 'google' ? (
          /* TAB 1: GOOGLE SIGN-IN */
          <div className="p-6 space-y-5">
            <div className="text-center space-y-1">
              <p className="text-xs text-slate-300">
                Authenticate with your university or personal Google Account for instant access.
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-[11px] border border-emerald-500/20 font-mono mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Auto-generates official BUBT-2026-XXXX ID</span>
              </div>
            </div>

            {googleStep === 'prompt' ? (
              <div className="space-y-3 pt-2">
                {/* Official Google Button */}
                <button
                  type="button"
                  onClick={() => setGoogleStep('select')}
                  className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-semibold text-sm shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer hover:shadow-white/20 active:scale-98"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.92 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>Sign In with Google</span>
                </button>

                {/* Instant 1-Click Fast Auth Option */}
                <div className="pt-2">
                  <div className="text-[10px] uppercase font-mono text-slate-400 text-center mb-2">
                    Or select pre-verified BUBT account:
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleGoogleAccountSelect('Masruf Rahman', 'masruf.rahman@bubt.edu.bd')}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#D4614B] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          MR
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white group-hover:text-[#D4614B] transition-colors">
                            Masruf Rahman
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            masruf.rahman@bubt.edu.bd
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGoogleAccountSelect('Tahsina Akter', 'tahsina.akter@bubt.edu.bd')}
                      className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          TA
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                            Tahsina Akter
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            tahsina.akter@bubt.edu.bd
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Custom Google Email Picker */
              <div className="space-y-4 pt-1">
                <div className="text-xs text-slate-300">
                  Enter your Google email and full name to create your authenticated student session:
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Masruf Rahman"
                      value={customGoogleName}
                      onChange={(e) => setCustomGoogleName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-[#D4614B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Google Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. student@gmail.com"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-[#D4614B]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setGoogleStep('prompt')}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!customGoogleEmail.trim()) {
                        alert('Please enter your Google email.');
                        return;
                      }
                      const finalName = customGoogleName.trim() || customGoogleEmail.split('@')[0];
                      handleGoogleAccountSelect(finalName, customGoogleEmail.trim());
                    }}
                    className="flex-1 py-2.5 rounded-xl coral-btn text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    Continue with Google
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : activeTab === 'manual' ? (
          /* TAB 2: MANUAL REGISTRATION */
          <form onSubmit={handleManualSubmit} className="p-6 space-y-3.5 max-h-[65vh] overflow-y-auto">
            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                Full Name <span className="text-[#D4614B]">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Masruf Rahman"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                />
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Email & Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Email <span className="text-[#D4614B]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="student@bubt.edu.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                  />
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Mobile <span className="text-[#D4614B]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="01827459921"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                  />
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* University */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                University / Institution
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. BUBT (Department of CSE)"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                />
                <School className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Target Band */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                Target IELTS Band Score
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[6.5, 7.0, 7.5, 8.0, 8.5].map((band) => (
                  <button
                    key={band}
                    type="button"
                    onClick={() => setTargetBand(band)}
                    className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                      targetBand === band
                        ? 'bg-[#D4614B] text-white border-[#D4614B] shadow-sm'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {band.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 coral-btn text-white font-bold text-xs rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Create Student Profile &amp; Generate ID</span>
              </button>
            </div>
          </form>
        ) : (
          /* TAB 3: EXISTING ID LOGIN */
          <form onSubmit={handleExistingLogin} className="p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-300">
                Already registered? Enter your assigned Candidate ID (e.g. <code className="text-[#D4614B] font-mono">BUBT-2026-1001</code>) to restore your active testing session.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1.5">
                Candidate ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="BUBT-2026-XXXX"
                  value={existingId}
                  onChange={(e) => setExistingId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-black/40 border border-white/15 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-[#D4614B]"
                />
                <LogIn className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
              {existingError && (
                <p className="text-xs text-red-400 mt-1.5 font-medium">{existingError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 coral-btn text-white font-bold text-xs rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In with Candidate ID</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
