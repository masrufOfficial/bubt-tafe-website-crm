'use client';

import React, { useState, useEffect } from 'react';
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
  UserPlus,
  BookOpen,
  Calendar,
  AlertCircle,
  Play,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';
import { Candidate, ExamSessionState } from '@/ielts-portal/types';
import {
  saveCandidate,
  getCandidates,
  generateCandidateId,
  getExamSession,
  syncIeltsFromServer,
} from '@/ielts-portal/lib/storage';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegistered: (newCandidate: Candidate) => void;
  initialTab?: 'existing' | 'signup';
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegistered,
  initialTab = 'existing',
}) => {
  const [activeTab, setActiveTab] = useState<'existing' | 'signup'>(initialTab);

  // Existing Candidate Login State
  const [existingId, setExistingId] = useState('');
  const [existingEmail, setExistingEmail] = useState('');
  const [existingError, setExistingError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [detectedSession, setDetectedSession] = useState<ExamSessionState | null>(null);
  const [verifiedCandidate, setVerifiedCandidate] = useState<Candidate | null>(null);

  // Sign Up Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [university, setUniversity] = useState('BUBT (Bangladesh University of Business and Technology)');
  const [department, setDepartment] = useState('Computer Science and Engineering (CSE)');
  const [address, setAddress] = useState('Rupnagar, Mirpur-2, Dhaka-1216');
  const [testType, setTestType] = useState<'academic' | 'general'>('academic');
  const [targetBand, setTargetBand] = useState<number>(7.5);
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });

  // Success State
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredCandidate, setRegisteredCandidate] = useState<Candidate | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (isOpen) {
      void syncIeltsFromServer(false);
    }
  }, [isOpen]);

  // Check ongoing session whenever Candidate ID or Email changes
  useEffect(() => {
    let isCancelled = false;
    const checkOngoing = async () => {
      const cleanId = existingId.trim().toUpperCase();
      const cleanEmail = existingEmail.trim().toLowerCase();
      if (!cleanId || !cleanEmail) {
        setDetectedSession(null);
        setVerifiedCandidate(null);
        return;
      }

      const all = getCandidates();
      const matched = all.find(
        (c) => c.id.toUpperCase() === cleanId && c.email.trim().toLowerCase() === cleanEmail
      );

      if (matched && !isCancelled) {
        setVerifiedCandidate(matched);
        try {
          const session = await getExamSession(matched.id);
          if (!isCancelled && session && session.hasStarted) {
            setDetectedSession(session);
          } else if (!isCancelled) {
            setDetectedSession(null);
          }
        } catch {
          if (!isCancelled) setDetectedSession(null);
        }
      } else if (!isCancelled) {
        setVerifiedCandidate(null);
        setDetectedSession(null);
      }
    };

    const timer = setTimeout(checkOngoing, 300);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [existingId, existingEmail]);

  if (!isOpen) return null;

  // Handle Existing Login
  const handleExistingLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setExistingError(null);
    setIsVerifying(true);

    const cleanId = existingId.trim().toUpperCase();
    const cleanEmail = existingEmail.trim().toLowerCase();

    if (!cleanId || !cleanEmail) {
      setExistingError('Please enter both your Candidate ID and registered Email address.');
      setIsVerifying(false);
      return;
    }

    try {
      await syncIeltsFromServer(true);
      const all = getCandidates();
      const matched = all.find(
        (c) => c.id.toUpperCase() === cleanId && c.email.trim().toLowerCase() === cleanEmail
      );

      if (!matched) {
        setExistingError(
          'Candidate credentials not found. Please double-check your Candidate ID and Email, or sign up below.'
        );
        setIsVerifying(false);
        return;
      }

      setRegisteredCandidate(matched);
      setIsSuccess(true);
      setTimeout(() => {
        onRegistered(matched);
        setIsSuccess(false);
        onClose();
      }, 1100);
    } catch {
      setExistingError('Network error verifying credentials. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle New Registration Submit
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !mobile.trim()) {
      alert('Please fill out all mandatory fields: Full Name, Email, and Mobile number.');
      return;
    }

    const secureId = generateCandidateId();
    const newCandidate: Candidate = {
      id: secureId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
      university: university.trim() || 'BUBT',
      department: department.trim() || 'N/A',
      address: address.trim() || 'Dhaka, Bangladesh',
      testType: testType,
      targetBand: targetBand,
      preferredExamDate: preferredDate,
      registeredAt: new Date().toISOString(),
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim())}`,
    };

    saveCandidate(newCandidate);
    setRegisteredCandidate(newCandidate);
    setIsSuccess(true);

    setTimeout(() => {
      onRegistered(newCandidate);
      setIsSuccess(false);
      onClose();
    }, 1800);
  };

  const handleCopyId = () => {
    if (!registeredCandidate) return;
    navigator.clipboard.writeText(registeredCandidate.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0e1428] text-white rounded-3xl shadow-2xl border border-white/15 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Accent Bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#D4614B] via-blue-600 to-[#0b2860]" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#D4614B]/20 text-[#D4614B] border border-[#D4614B]/30 flex items-center justify-center font-bold shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                BUBT CD-IELTS Candidate Portal
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Official Examination Session Authentication Gateway
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs (Existing Candidate vs Sign Up) */}
        {!isSuccess && (
          <div className="grid grid-cols-2 border-b border-white/10 bg-black/20 text-xs font-semibold shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('existing');
                setExistingError(null);
              }}
              className={`py-3 px-3 text-center transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'existing'
                  ? 'text-white border-b-2 border-[#D4614B] bg-white/5 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <LogIn className="w-4 h-4 text-[#D4614B]" />
              <span>Existing Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('signup');
                setExistingError(null);
              }}
              className={`py-3 px-3 text-center transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'signup'
                  ? 'text-white border-b-2 border-[#D4614B] bg-white/5 font-bold shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>New Candidate Sign Up</span>
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="overflow-y-auto flex-1">
          {isSuccess && registeredCandidate ? (
            /* Success State */
            <div className="p-6 sm:p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-white">
                  {activeTab === 'existing' ? 'Welcome Back!' : 'Registration Completed!'}
                </h4>
                <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto">
                  Candidate successfully authenticated for BUBT British Council CD-IELTS Mock Test.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 max-w-sm mx-auto space-y-2 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                    Official Candidate ID:
                  </span>
                  <button
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1 text-[10px] text-slate-300 hover:text-white px-2 py-0.5 rounded bg-white/10"
                  >
                    {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="text-xl font-black font-mono text-[#D4614B] tracking-wide">
                  {registeredCandidate.id}
                </div>
                <div className="text-xs text-slate-200 font-semibold pt-1 border-t border-white/10">
                  {registeredCandidate.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {registeredCandidate.email} &bull; {registeredCandidate.mobile}
                </div>
                {registeredCandidate.serialNumber && (
                  <div className="text-[10px] font-mono text-emerald-400">
                    Registry Serial #{registeredCandidate.serialNumber}
                  </div>
                )}
              </div>

              <p className="text-xs text-emerald-400 flex items-center justify-center gap-1.5 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Initializing official testing session...
              </p>
            </div>
          ) : activeTab === 'existing' ? (
            /* TAB 1: EXISTING CANDIDATE SIGN IN */
            <form onSubmit={handleExistingLogin} className="p-5 sm:p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4614B]" />
                  <span>Enter Your Registered Candidate Credentials</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Please provide your assigned Candidate ID (e.g., BUBT-26-XXXXXX) along with your registered Email address to access or resume your examination.
                </p>
              </div>

              {detectedSession && verifiedCandidate && (
                <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                    <span className="font-bold text-xs text-white">
                      Ongoing Examination Session Detected
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/90 leading-relaxed">
                    A test session is in progress for <strong>{verifiedCandidate.name}</strong> on module{' '}
                    <strong className="uppercase text-white font-mono">{detectedSession.currentModule}</strong>.
                    Your answers and timer are securely saved on the server.
                  </p>
                  <div className="flex items-center justify-between text-[11px] font-mono bg-black/30 p-2 rounded-xl text-slate-300">
                    <span>
                      Module Time Left:{' '}
                      {Math.round(
                        (typeof detectedSession.moduleSecondsLeft === 'number'
                          ? detectedSession.moduleSecondsLeft
                          : (detectedSession.moduleSecondsLeft as Record<string, number>)?.[
                              detectedSession.currentModule
                            ] ?? 1800) / 60
                      )}{' '}
                      min
                    </span>
                    <span>Universal Time: {Math.round(detectedSession.universalSecondsLeft / 60)} min</span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Candidate ID <span className="text-[#D4614B]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. BUBT-26-8K7M2P"
                      value={existingId}
                      onChange={(e) => setExistingId(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-black/40 border border-white/15 rounded-xl text-white font-mono uppercase focus:outline-none focus:border-[#D4614B]"
                    />
                    <LogIn className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Registered Email Address <span className="text-[#D4614B]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="e.g. student@bubt.edu.bd"
                      value={existingEmail}
                      onChange={(e) => setExistingEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                {existingError && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{existingError}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 px-4 coral-btn text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {detectedSession ? (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Resume Ongoing Test Session</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>{isVerifying ? 'Verifying...' : 'Sign In to Exam Portal'}</span>
                  </>
                )}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signup');
                    setExistingError(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Don't have a Candidate ID yet? <span className="text-[#D4614B] font-bold underline">Sign Up here</span>
                </button>
              </div>
            </form>
          ) : (
            /* TAB 2: COMPLETE SIGN UP FORM */
            <form onSubmit={handleSignUpSubmit} className="p-5 sm:p-6 space-y-3.5">
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-200">
                <p className="leading-relaxed">
                  Fill in your complete candidate profile. Your unguessable random Candidate ID (e.g. BUBT-26-XXXXXX) will be generated and saved to the official BUBT registry.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Full Name (as per Passport / NID) <span className="text-[#D4614B]">*</span>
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
                    Email Address <span className="text-[#D4614B]">*</span>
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
                    Mobile / WhatsApp <span className="text-[#D4614B]">*</span>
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

              {/* University & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    University / Institution
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. BUBT"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                    />
                    <School className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Department / Major
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. CSE / EEE / BBA / English"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                    />
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>
              </div>

              {/* Test Type & Preferred Exam Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    IELTS Test Stream
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTestType('academic')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                        testType === 'academic'
                          ? 'bg-[#D4614B] text-white border-[#D4614B]'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/20'
                      }`}
                    >
                      Academic
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestType('general')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                        testType === 'general'
                          ? 'bg-[#D4614B] text-white border-[#D4614B]'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/20'
                      }`}
                    >
                      General Training
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Preferred Exam Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                    />
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  </div>
                </div>
              </div>

              {/* Target Band Selection */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Target IELTS Band Score
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {[6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setTargetBand(band)}
                      className={`py-1.5 text-xs font-mono font-bold rounded-xl border transition-all cursor-pointer ${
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

              {/* Present Address */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Present Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. Mirpur-2, Dhaka"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-black/40 border border-white/15 rounded-xl text-white focus:outline-none focus:border-[#D4614B]"
                  />
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 coral-btn text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register &amp; Generate Candidate ID</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('existing');
                    setExistingError(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Already registered? <span className="text-[#D4614B] font-bold underline">Sign in with Candidate ID</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
