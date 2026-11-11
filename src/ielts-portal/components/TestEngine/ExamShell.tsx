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
} from 'lucide-react';

interface ExamShellProps {
  testBadge: string;
  testTitle: string;
  candidateId: string;
  candidateName: string;
  currentModule: 'listening' | 'reading' | 'writing' | 'speaking';
  onSelectModule: (mod: 'listening' | 'reading' | 'writing' | 'speaking') => void;
  onExitExam: () => void;
  children: React.ReactNode;
}

type FontScale = 'sm' | 'md' | 'lg';
type ContrastTheme = 'standard' | 'cream' | 'high-contrast';

export const ExamShell: React.FC<ExamShellProps> = ({
  testBadge,
  testTitle,
  candidateId,
  candidateName,
  currentModule,
  onSelectModule,
  onExitExam,
  children,
}) => {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [contrastTheme, setContrastTheme] = useState<ContrastTheme>('standard');
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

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
              title="Exit Examination"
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
              </div>
              <h1 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                {testTitle}
              </h1>
            </div>
          </div>

          {/* CD-IELTS Accessibility Controls (Text Size, Colour Contrast, Help) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Text Size */}
            <div
              className="hidden sm:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1"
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
              className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1"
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

        {/* Module Step Bar */}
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
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectModule(step.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all shrink-0 ${
                    isActive
                      ? `${step.activeClass} shadow-xs`
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {step.label}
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
          contrastTheme === 'high-contrast' ? '[&_div.bg-white]:bg-slate-900 [&_div.bg-white]:text-slate-100 [&_div.bg-slate-50]:bg-slate-800' : ''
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
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div>
                <strong className="text-[#0b2860]">1. Listening (Parts 1–4):</strong> Click{' '}
                <em>Play</em> or scan <strong>Listen on Phone (QR)</strong> to use your mobile phone
                and personal earphones in real time. Audio transcripts remain locked during active
                testing.
              </div>
              <div>
                <strong className="text-[#0b2860]">2. Reading (Passages 1–3):</strong> Scroll passage
                and question panes independently. Drag across text with <strong>Highlighter</strong>{' '}
                enabled to mark evidence, click any highlight to remove it, or open{' '}
                <strong>Notes</strong> for scratchpad jotting.
              </div>
              <div>
                <strong className="text-[#0b2860]">3. Writing (Tasks 1 &amp; 2):</strong> Browser
                spellcheck is disabled to mirror authentic British Council test conditions. Aim for
                at least <strong>150 words</strong> (Task 1) and <strong>250 words</strong> (Task 2).
              </div>
              <div>
                <strong className="text-[#0b2860]">4. Flag &amp; Review Palette:</strong> Use the{' '}
                <strong>Review</strong> flag button on any Listening or Reading question, and jump
                directly via the <strong>1–40 Question Palette</strong> at the bottom of the screen.
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 rounded-xl bg-[#0b2860] text-white text-xs font-bold hover:bg-[#103680]"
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

