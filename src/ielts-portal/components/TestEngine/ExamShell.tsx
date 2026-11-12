'use client';

import React, { useState } from 'react';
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
  Clock,
  Lock,
  CheckCircle2,
  CloudCheck,
} from 'lucide-react';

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
  children,
}) => {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [contrastTheme, setContrastTheme] = useState<ContrastTheme>('standard');
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [hideUniversalTimer, setHideUniversalTimer] = useState<boolean>(false);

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

              if (isCompleted) {
                return (
                  <div
                    key={step.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border bg-slate-950/70 text-slate-500 border-slate-800 cursor-not-allowed select-none shrink-0"
                    title="Official British Council Exam Rule: Completed modules are sealed and cannot be re-opened."
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{step.label}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800">
                      Completed ✓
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
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectModule(step.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${
                    isActive
                      ? `${step.activeClass} shadow-xs ring-2 ring-white/20`
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{step.label}</span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
                  )}
                </button>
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
    </div>
  );
};
