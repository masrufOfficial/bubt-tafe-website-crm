'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  HelpCircle,
  Contrast,
  Type,
  X,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Lock,
  Unlock,
  KeyRound,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { verifyInstitutionalUnlockCode } from '@/ielts-portal/lib/storage';

interface ExamShellProps {
  testBadge: string;
  testTitle: string;
  candidateId: string;
  candidateName: string;
  currentModule: 'listening' | 'reading' | 'writing' | 'speaking';
  completedModules?: ('listening' | 'reading' | 'writing' | 'speaking')[];
  universalSecondsLeft?: number;
  onSelectModule: (mod: 'listening' | 'reading' | 'writing' | 'speaking') => void;
  onExitExam: () => void;
  onCancelExam?: () => void;
  children: React.ReactNode;
}

type FontScale = 'sm' | 'md' | 'lg';
type ContrastTheme = 'standard' | 'cream' | 'high-contrast';

const formatUniversalTime = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00:00';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
};

export const ExamShell: React.FC<ExamShellProps> = ({
  testBadge,
  testTitle,
  candidateId,
  candidateName,
  currentModule,
  completedModules = [],
  universalSecondsLeft = 9900, // 2 hours 45 minutes default
  onSelectModule,
  onExitExam,
  onCancelExam,
  children,
}) => {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [contrastTheme, setContrastTheme] = useState<ContrastTheme>('standard');
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [hideUniversalTimer, setHideUniversalTimer] = useState<boolean>(false);

  // Tab Switching & Screen Focus Proctor Security System
  const [tabViolations, setTabViolations] = useState<number>(0);
  const [warningModalOpen, setWarningModalOpen] = useState<boolean>(false);
  const [isLockedByProctor, setIsLockedByProctor] = useState<boolean>(false);
  const [proctorUnlockCode, setProctorUnlockCode] = useState<string>('');
  const [proctorUnlockError, setProctorUnlockError] = useState<string | null>(null);
  const [proctorUnlockSuccess, setProctorUnlockSuccess] = useState<boolean>(false);
  const hasDepartedRef = useRef<boolean>(false);
  const departureTimeRef = useRef<number>(0);
  const lastViolationTimeRef = useRef<number>(0);

  // Hydrate violations from localStorage for this candidate
  useEffect(() => {
    if (typeof window === 'undefined' || !candidateId) return;
    const storageKey = `bubt_ielts_violations_${candidateId}`;
    const stored = parseInt(localStorage.getItem(storageKey) || '0', 10);
    if (!isNaN(stored) && stored > 0) {
      setTabViolations(stored);
      if (stored >= 10) {
        setIsLockedByProctor(true);
      }
    }
  }, [candidateId]);

  // Tab switch detector (Active Proctored Exam Rule: 10 strikes before lock)
  // ONLY triggers when the examinee navigates away from this tab (document.hidden === true).
  // Native browser prompts (such as Chrome's password manager, autofill, notifications) leave
  // document.hidden as false and will NEVER register a strike.
  useEffect(() => {
    if (typeof window === 'undefined' || !candidateId || isLockedByProctor) return;

    const onVisibilityChange = () => {
      // Step 1: Examinee switches away from this tab or minimizes browser
      if (document.hidden) {
        hasDepartedRef.current = true;
        departureTimeRef.current = Date.now();
        return;
      }

      // Step 2: Examinee returns to this tab after departing
      if (!document.hidden && hasDepartedRef.current) {
        hasDepartedRef.current = false;
        const now = Date.now();
        const awayMs = now - departureTimeRef.current;

        // Ignore micro-flickers under 500ms
        if (awayMs < 500) return;

        // Anti-flap cooldown: Must be at least 3500ms since the last strike was registered
        if (now - lastViolationTimeRef.current < 3500) return;
        lastViolationTimeRef.current = now;

        setTabViolations((prev) => {
          const next = prev + 1;
          const storageKey = `bubt_ielts_violations_${candidateId}`;
          try {
            localStorage.setItem(storageKey, next.toString());
          } catch {}

          if (next >= 10) {
            setIsLockedByProctor(true);
            setWarningModalOpen(false);
          } else {
            setWarningModalOpen(true);
          }
          return next;
        });
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [candidateId, isLockedByProctor]);

  const handleProctorUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setProctorUnlockError(null);
    const code = proctorUnlockCode.trim();

    const isMasterKey =
      code === 'Tafe@703' ||
      code.toLowerCase() === 'tafe@703' ||
      code === 'TAFE@703' ||
      verifyInstitutionalUnlockCode(code);

    if (isMasterKey) {
      setProctorUnlockSuccess(true);
      setTimeout(() => {
        setIsLockedByProctor(false);
        setTabViolations(0);
        setProctorUnlockSuccess(false);
        setProctorUnlockCode('');
        try {
          localStorage.setItem(`bubt_ielts_violations_${candidateId}`, '0');
        } catch {}
      }, 700);
    } else {
      setProctorUnlockError('Invalid Invigilator Key. Please contact your test room supervisor.');
    }
  };

  const shellBgClass =
    contrastTheme === 'cream'
      ? 'bg-[#f6f1e4] text-slate-900'
      : contrastTheme === 'high-contrast'
      ? 'bg-slate-950 text-white'
      : 'bg-slate-100 text-slate-900';

  const contentScaleStyle: React.CSSProperties | undefined =
    fontScale === 'sm'
      ? { fontSize: '0.92rem' }
      : fontScale === 'lg'
      ? { fontSize: '1.08rem' }
      : undefined;

  const moduleOrder: ('listening' | 'reading' | 'writing' | 'speaking')[] = [
    'listening',
    'reading',
    'writing',
    'speaking',
  ];

  return (
    <div className={`min-h-screen transition-colors ${shellBgClass}`}>
      {/* Official British Council Style Dark Slate Top Examination Bar */}
      <div className="bg-[#0b192c] text-white border-b border-slate-700 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Candidate Identification & Test Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExitExam}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-colors shrink-0"
              title="Pause & Exit Examination (State Auto-Saved)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-red-600 text-white px-2 py-0.5 rounded">
                  <ShieldCheck className="w-3 h-3" />
                  {testBadge}
                </span>
                <span className="text-[11px] font-mono text-sky-300 bg-slate-800/90 border border-slate-700 px-2 py-0.5 rounded truncate">
                  Candidate: <strong className="text-white">{candidateName}</strong> ({candidateId})
                </span>
                <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Auto-Saved to Server
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                {testTitle}
              </h1>
            </div>
          </div>

          {/* Universal 2h 45m Timer & Accessibility Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Universal Countdown Timer (2 hr 45 min) */}
            <div className="flex items-center gap-2 bg-slate-800/95 border border-slate-700 px-3 py-1 rounded-xl shadow-xs">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline text-[10px] uppercase font-mono font-bold text-slate-400">
                  Universal:
                </span>
                <span
                  className={`font-mono font-black text-xs sm:text-sm tracking-wide ${
                    hideUniversalTimer
                      ? 'text-slate-500'
                      : universalSecondsLeft < 900
                      ? 'text-red-400 animate-pulse'
                      : 'text-amber-300'
                  }`}
                >
                  {hideUniversalTimer ? '--:--:--' : formatUniversalTime(universalSecondsLeft)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHideUniversalTimer(!hideUniversalTimer)}
                className="text-[10px] text-slate-300 hover:text-white px-1.5 py-0.5 rounded bg-slate-700/80 font-mono transition-colors"
                title="Toggle time visibility"
              >
                {hideUniversalTimer ? 'Show' : 'Hide'}
              </button>
            </div>

            {/* Text Size */}
            <div
              className="hidden lg:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1"
              title="Adjust examination text size"
            >
              <Type className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              {(['sm', 'md', 'lg'] as FontScale[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-bold uppercase transition-colors ${
                    fontScale === sz
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            {/* Colour Contrast */}
            <div
              className="hidden sm:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1"
              title="British Council screen colour theme"
            >
              <Contrast className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              <select
                value={contrastTheme}
                onChange={(e) => setContrastTheme(e.target.value as ContrastTheme)}
                aria-label="Screen colour contrast"
                className="bg-transparent text-[11px] font-bold text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="standard" className="bg-slate-900 text-white">
                  Black on White
                </option>
                <option value="cream" className="bg-slate-900 text-white">
                  Cream Paper
                </option>
                <option value="high-contrast" className="bg-slate-900 text-white">
                  White on Dark
                </option>
              </select>
            </div>

            {/* Help Button */}
            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-sky-200 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Help
            </button>

            {/* Cancel & Discard Test Button (Upper Right Corner) */}
            {onCancelExam && (
              <button
                type="button"
                onClick={onCancelExam}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-800 border border-red-700/80 text-xs font-black text-red-200 hover:text-white transition-all shadow-xs active:scale-95 cursor-pointer"
                title="Cancel examination completely and discard all progress without saving to cloud"
              >
                <XCircle className="w-3.5 h-3.5 text-red-400" />
                <span>Cancel Test</span>
              </button>
            )}
          </div>
        </div>

        {/* Module Step Bar (Strictly One-Way Progression) */}
        <div className="bg-slate-900/95 border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
            {(
              [
                { id: 'listening', label: '1. Listening', icon: Headphones, activeClass: 'bg-[#0b2860] text-white border-sky-400' },
                { id: 'reading', label: '2. Reading', icon: BookOpen, activeClass: 'bg-teal-600 text-white border-teal-400' },
                { id: 'writing', label: '3. Writing', icon: PenTool, activeClass: 'bg-indigo-600 text-white border-indigo-400' },
                { id: 'speaking', label: '4. Speaking', icon: Mic, activeClass: 'bg-[#df5647] text-white border-red-400' },
              ] as const
            ).map((step) => {
              const Icon = step.icon;
              const isActive = currentModule === step.id;
              const isCompleted = completedModules.includes(step.id);
              const currentIndex = moduleOrder.indexOf(currentModule);
              const stepIndex = moduleOrder.indexOf(step.id);
              const isLockedFuture = stepIndex > currentIndex;
              const isLockedPast = stepIndex < currentIndex;

              if (isCompleted || isLockedPast) {
                return (
                  <div
                    key={step.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border bg-slate-950/70 text-slate-500 border-slate-800 cursor-not-allowed select-none shrink-0"
                    title="Official British Council Exam Rule: The examination is strictly one-way. Completed and prior modules are sealed and cannot be re-opened."
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{step.label}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                      Sealed ✓
                    </span>
                  </div>
                );
              }

              if (isLockedFuture) {
                return (
                  <div
                    key={step.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-slate-950/40 text-slate-500 border-slate-800 cursor-not-allowed select-none shrink-0"
                    title="Complete previous modules to unlock."
                  >
                    <Icon className="w-3.5 h-3.5 opacity-50" />
                    <span>{step.label}</span>
                  </div>
                );
              }

              return (
                <div
                  key={step.id}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${step.activeClass} shadow-xs ring-2 ring-white/20`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{step.label}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Examination Content */}
      <div
        style={contentScaleStyle}
        className={`max-w-7xl mx-auto px-4 sm:px-6 py-5 ${
          contrastTheme === 'high-contrast'
            ? '[&_div.bg-white]:bg-slate-900 [&_div.bg-white]:text-slate-100 [&_div.bg-slate-50]:bg-slate-800'
            : ''
        }`}
      >
        {children}
      </div>

      {/* British Council Candidate Help Dialog */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#0b2860]" />
                <h3 className="text-base font-extrabold text-[#0b2860]">
                  Computer-Delivered IELTS Examination Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div>
                <strong className="text-[#0b2860]">1. One-Way Progression:</strong> In accordance with
                British Council CD-IELTS regulations, the examination progresses strictly in order:
                Listening &rarr; Reading &rarr; Writing &rarr; Speaking. Once a module is finished, it is sealed.
              </div>
              <div>
                <strong className="text-[#0b2860]">2. Universal Exam Countdown:</strong> Total exam time is
                2 hours 45 minutes (9,900s). The countdown continues across all 4 modules.
              </div>
              <div>
                <strong className="text-[#0b2860]">3. Listening (Parts 1–4):</strong> Audio plays{' '}
                <strong>exactly once</strong>. You will receive <strong>30 seconds</strong> before each section to read questions.
              </div>
              <div>
                <strong className="text-[#0b2860]">4. Crash &amp; Power Recovery:</strong> Your progress and answers
                are auto-saved every 10 seconds. In case of network interruption, log in with your Candidate ID to resume immediately.
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 rounded-xl bg-[#0b2860] text-white text-xs font-bold hover:bg-[#103680] cursor-pointer"
              >
                Return to Examination
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proctor Security Warning Dialog (Strike 1 and 2) */}
      {warningModalOpen && !isLockedByProctor && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-[#0b1329] text-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-amber-500/40 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-9 h-9" />
            </div>

            <div>
              <span className="text-[11px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Security Warning • Strike {tabViolations} of 10
              </span>
              <h3 className="text-lg font-black text-white mt-2">
                {tabViolations < 8
                  ? 'Warning: Leaving Examination Window Detected'
                  : 'CRITICAL WARNING: Unauthorized Window Switch'}
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Navigating away from the exam tab, opening new windows, or minimizing the browser is strictly monitored under official proctoring protocols.
              You have accumulated <strong>Strike {tabViolations} of 10</strong>. If you reach 10 strikes, your exam will be <strong>LOCKED IMMEDIATELY</strong> and require invigilator authentication. Remaining strikes before lock: <strong>{Math.max(0, 10 - tabViolations)}</strong>.
            </p>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left text-[11px] text-amber-200">
              <strong>Official Proctored Rule:</strong> Keep this exam window focused continuously until test completion.
            </div>

            <button
              type="button"
              onClick={() => setWarningModalOpen(false)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition-all active:scale-98 cursor-pointer"
            >
              I Understand &amp; Resume Examination
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Proctor Lock Screen (Strike 10 - Examination Frozen) */}
      {isLockedByProctor && (
        <div className="fixed inset-0 z-50 bg-[#070b1e] text-white flex items-center justify-center p-4 backdrop-blur-xl">
          <div className="relative w-full max-w-lg bg-[#0e1738] rounded-3xl p-7 sm:p-8 border-2 border-red-600 shadow-2xl text-center space-y-5">
            <div className="h-2 w-full bg-red-600 absolute top-0 left-0 rounded-t-3xl" />

            <div className="w-20 h-20 rounded-3xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center mx-auto text-red-500">
              <Lock className="w-10 h-10 animate-pulse" />
            </div>

            <div>
              <span className="text-[11px] font-mono font-black uppercase tracking-widest px-3 py-1 rounded bg-red-600/20 text-red-400 border border-red-600/40">
                Integrity Lock Active
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                Examination Locked by Proctor
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Excessive tab switching or window unfocus events detected ({tabViolations}/10 strikes).
              </p>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 text-left text-xs space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Candidate:</span>
                <span className="text-white font-bold">{candidateName} ({candidateId})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Examination:</span>
                <span className="text-sky-300 font-bold truncate max-w-[200px]">{testTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="text-red-400 font-bold">Awaiting Invigilator Key</span>
              </div>
            </div>

            <form onSubmit={handleProctorUnlock} autoComplete="off" className="space-y-3.5 text-left">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Invigilator Master Unlock Key:
                </label>
                <div className="relative">
                  <input
                    type="password"
                    name="invigilator_proctor_key_override"
                    id="invigilator_proctor_key_override"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-form-type="other"
                    required
                    autoFocus
                    value={proctorUnlockCode}
                    onChange={(e) => setProctorUnlockCode(e.target.value)}
                    placeholder="Enter Invigilator Passkey"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:border-red-500"
                  />
                </div>
                {proctorUnlockError && (
                  <p className="text-[11px] text-red-400 font-bold mt-1.5">{proctorUnlockError}</p>
                )}
                {proctorUnlockSuccess && (
                  <p className="text-[11px] text-emerald-400 font-bold mt-1.5">✓ Key verified! Resuming examination...</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Verify &amp; Unlock Examination</span>
              </button>
            </form>

            <p className="text-[11px] text-slate-400">
              Candidates cannot self-unlock. Raise your hand to notify the room invigilator.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
