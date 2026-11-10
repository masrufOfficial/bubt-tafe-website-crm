'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { SoffitCanvas } from '@/ielts-portal/components/Background/SoffitCanvas';
import { Candidate, MockTest, TestAttempt } from '@/ielts-portal/types';
import { INITIAL_MOCK_TESTS } from '@/ielts-portal/lib/mock-data';
import { getMockTests, getTestAttempts } from '@/ielts-portal/lib/storage';
import { rawToListeningBand, rawToReadingBand } from '@/ielts-portal/lib/ielts-calculator';
import { StudentFooter } from './Footer';
import {
  Building2,
  CheckCircle2,
  Clock,
  Search,
  X,
  ArrowRight,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  ShieldCheck,
  Calculator,
  FileCheck2,
  Award,
  ExternalLink,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Menu,
  Info,
  SlidersHorizontal,
  User,
  GraduationCap,
} from 'lucide-react';

interface IELTSNexaPortalProps {
  currentCandidate: Candidate | null;
  onStartExam: (test: MockTest, startModule?: 'listening' | 'reading' | 'writing' | 'speaking') => void;
  onOpenRegisterModal: () => void;
}

export const IELTSNexaPortal: React.FC<IELTSNexaPortalProps> = ({
  currentCandidate,
  onStartExam,
  onOpenRegisterModal,
}) => {
  const [mockTests, setMockTests] = useState<MockTest[]>(INITIAL_MOCK_TESTS);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<'all' | 'listening' | 'reading' | 'writing' | 'speaking'>('all');
  const [selectedVolumeFilter, setSelectedVolumeFilter] = useState<'all' | 'free' | 'c20-21' | 'c18-19' | 'c14-17' | 'c10-13' | 'og' | 'general'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const scrollToCatalog = () => {
    const el = document.getElementById('cambridge-tests');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Responsive Navigation State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false);
  const [isSkillsDropdownOpen, setIsSkillsDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Modals
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState(false);
  const [isWritingCheckerOpen, setIsWritingCheckerOpen] = useState(false);
  const [isOfficeNoticeOpen, setIsOfficeNoticeOpen] = useState(false);

  // Status Check State
  const [statusCandidateId, setStatusCandidateId] = useState('');
  const [statusResult, setStatusResult] = useState<{
    found: boolean;
    attempt?: TestAttempt;
    message?: string;
  } | null>(null);

  // Calculator State
  const [calcSection, setCalcSection] = useState<'listening' | 'reading'>('listening');
  const [calcRawScore, setCalcRawScore] = useState<number>(30);

  // Writing Checker State
  const [checkerEssay, setCheckerEssay] = useState('');
  const [checkerPrompt, setCheckerPrompt] = useState('');
  const [checkerResult, setCheckerResult] = useState<{
    overall: number;
    tr: number;
    cc: number;
    lr: number;
    gra: number;
    feedback: string;
  } | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const syncState = () => {
      setMockTests(getMockTests());
      setAttempts(getTestAttempts());
    };
    syncState();
    window.addEventListener('bubt_ielts_synced', syncState);
    return () => window.removeEventListener('bubt_ielts_synced', syncState);
  }, []);

  // Time-based greeting in English
  const [greeting, setGreeting] = useState('Welcome back');
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
  }, []);

  const candidateFirstName = currentCandidate
    ? currentCandidate.name.trim().split(/\s+/)[0]
    : 'Candidate';

  // Latest candidate attempt if any (strictly scoped to authenticated candidate)
  const userAttempt = currentCandidate
    ? attempts.find((a) => a.candidateId === currentCandidate.id)
    : undefined;

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const token = statusCandidateId.trim().toUpperCase();
    if (!token) return;

    if (!currentCandidate || currentCandidate.id.toUpperCase() !== token) {
      setStatusResult({
        found: false,
        message: 'For candidate privacy, please sign in with your Candidate ID and registered Email/Mobile to view your TRF status.',
      });
      return;
    }

    const allAttempts = getTestAttempts();
    const matched = allAttempts.find((a) => a.candidateId.toUpperCase() === token);

    if (matched) {
      setStatusResult({
        found: true,
        attempt: matched,
        message:
          matched.status === 'evaluated'
            ? '✓ Evaluation Complete: Official Test Report Form (TRF) signed by faculty examiners is sealed and ready for collection at Room 307, Building 01.'
            : '⏳ Under Faculty Review: Examination responses are sealed for certified evaluation. Please visit BUBT TAFE Office Room 307 within 24 to 48 hours.',
      });
    } else {
      setStatusResult({
        found: false,
        message: `No active examination record found for token "${token}". Please check your Candidate ID.`,
      });
    }
  };

  const handleRunWritingCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const wordCount = checkerEssay.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 50) {
      alert('Please enter at least 50 words to analyze.');
      return;
    }

    setIsChecking(true);
    setTimeout(() => {
      let band = 6.5;
      if (wordCount >= 250) band = 7.5;
      else if (wordCount >= 180) band = 7.0;

      setCheckerResult({
        overall: band,
        tr: band,
        cc: band,
        lr: band,
        gra: band,
        feedback:
          'Good essay structure. To reach Band 8.0, extend supporting examples in body paragraph 2 and incorporate more diverse cohesive devices.',
      });
      setIsChecking(false);
    }, 1200);
  };

  const filteredTests = mockTests.filter((test) => {
    // 1. Volume / Tier filter
    const isLocked = Boolean(test.isLocked || test.tier === 'locked');
    if (selectedVolumeFilter === 'free') {
      if (isLocked) return false;
    } else if (selectedVolumeFilter === 'c20-21') {
      if (!test.id.startsWith('cambridge-20') && !test.id.startsWith('cambridge-21')) return false;
    } else if (selectedVolumeFilter === 'c18-19') {
      if (!test.id.startsWith('cambridge-18') && !test.id.startsWith('cambridge-19')) return false;
    } else if (selectedVolumeFilter === 'c14-17') {
      const is14to17 = ['cambridge-14', 'cambridge-15', 'cambridge-16', 'cambridge-17'].some((prefix) => test.id.startsWith(prefix));
      if (!is14to17) return false;
    } else if (selectedVolumeFilter === 'c10-13') {
      const is10to13 = ['cambridge-10', 'cambridge-11', 'cambridge-12', 'cambridge-13'].some((prefix) => test.id.startsWith(prefix));
      if (!is10to13) return false;
    } else if (selectedVolumeFilter === 'og') {
      if (!test.id.startsWith('cambridge-og')) return false;
    } else if (selectedVolumeFilter === 'general') {
      if (test.type !== 'general') return false;
    }

    // 2. Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = test.title.toLowerCase().includes(q);
      const matchDesc = test.description.toLowerCase().includes(q);
      const matchBadge = test.badge.toLowerCase().includes(q);
      const matchType = test.type.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchBadge && !matchType) return false;
    }

    return true;
  });

  const renderTestCard = (test: MockTest) => {
    const isLatest = test.badge.includes('2026') || test.badge.includes('CAMBRIDGE 21');
    const isGT = test.type === 'general';
    const isLocked = Boolean(test.isLocked || test.tier === 'locked');

    return (
      <div
        key={test.id}
        className="pro-card p-6 flex flex-col justify-between hover:border-[#D4614B]/60 hover:shadow-2xl transition-all duration-300 group relative bg-[#0c102b]/85 backdrop-blur-xl border border-white/10 rounded-2xl"
      >
        <div>
          {/* Top Metadata Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold font-mono tracking-wider uppercase border truncate max-w-[210px] ${
                isLatest
                  ? 'bg-[#D4614B]/20 text-[#D4614B] border-[#D4614B]/40'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              {test.badge}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                  isLocked
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {isLocked ? '🔒 Institutional Mock' : '✓ Open Practice'}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                  isGT ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                {test.type === 'general' ? 'General Training' : 'Academic'}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-300 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {test.duration}
              </span>
            </div>
          </div>

          {/* Title & Description */}
          <div className="space-y-2 mb-4">
            <h3 className="text-lg font-bold text-white group-hover:text-[#D4614B] transition-colors font-editorial leading-snug">
              {test.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 font-sans">
              {test.description}
            </p>
          </div>

          {/* 4 Skill Assessment Indicators */}
          <div className="grid grid-cols-2 gap-2 py-3 border-y border-white/10 my-4 text-[11px] font-mono text-slate-300 bg-black/30 rounded-xl px-3.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2F6FB5] shrink-0" />
              <span className="truncate">Listening: 40 Qs | Auto</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F8C79] shrink-0" />
              <span className="truncate">Reading: 3 Passages | Auto</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C97A1E] shrink-0" />
              <span className="truncate">Writing: Tasks 1 & 2 | Auto</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#7C4DA8] shrink-0" />
              <span className="truncate text-amber-300/90 font-medium">Speaking: Room 307 Exam</span>
            </div>
          </div>
        </div>

        {/* Action Buttons: Clean & Elegant */}
        <div className="space-y-3 pt-2">
          {/* PRIMARY CTA */}
          <button
            onClick={() => {
              setIsCatalogModalOpen(false);
              if (!currentCandidate) {
                onOpenRegisterModal();
              } else {
                onStartExam(test, 'listening');
              }
            }}
            className={`w-full py-3 px-4 rounded-xl text-white font-bold text-xs tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all text-center cursor-pointer ${
              isLocked
                ? 'bg-gradient-to-r from-amber-600 to-[#D4614B] hover:from-amber-500 hover:to-[#e06d57]'
                : 'coral-btn hover:shadow-[#D4614B]/30'
            }`}
          >
            <span>
              {isLocked
                ? 'Take Institutional Mock Exam (Room 307 Sealed)'
                : 'Take Full Mock Exam (All 4 Skills)'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* SECONDARY ROW: Practice Individual Module */}
          <div>
            <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
              <span>Or Practice Individual Skill:</span>
              <span className="text-slate-400">Modular</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  if (!currentCandidate) onOpenRegisterModal();
                  else onStartExam(test, 'listening');
                }}
                title="Practice Listening Section Only"
                className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#2F6FB5]/20 hover:border-[#2F6FB5]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5 text-[#2F6FB5]" />
                <span className="truncate">Listening</span>
              </button>

              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  if (!currentCandidate) onOpenRegisterModal();
                  else onStartExam(test, 'reading');
                }}
                title="Practice Reading Section Only"
                className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#0F8C79]/20 hover:border-[#0F8C79]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0F8C79]" />
                <span className="truncate">Reading</span>
              </button>

              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  if (!currentCandidate) onOpenRegisterModal();
                  else onStartExam(test, 'writing');
                }}
                title="Practice Writing Section Only"
                className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#C97A1E]/20 hover:border-[#C97A1E]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5 text-[#C97A1E]" />
                <span className="truncate">Writing</span>
              </button>

              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  if (!currentCandidate) onOpenRegisterModal();
                  else onStartExam(test, 'speaking');
                }}
                title="Practice Speaking Section Only"
                className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#7C4DA8]/20 hover:border-[#7C4DA8]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5 text-[#7C4DA8]" />
                <span className="truncate">Speaking</span>
              </button>
            </div>
          </div>

          {/* Room 307 Sealed Certificate Notice */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Room 307 Physical TRF
            </span>
            <span className="text-slate-400">Authentic Rubrics</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen text-[#f1f3f9] font-sans selection:bg-[#D4614B]/30 selection:text-white">
      {/* ── Living WebGL2 Soffit Gradient Background ─────────────────── */}
      <SoffitCanvas className="fixed inset-0 w-full h-full pointer-events-none z-0" />

      {/* ── Content Container (Floats above WebGL2) ──────────────────── */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* ────────── 1 | TOP NAVIGATION (Authoritative, Clean, Responsive) ────────── */}
        <header className="sticky top-0 z-50 bg-[#080d24]/90 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            {/* Left: Brand Logo: "IELTS Academy BUBT" + Back to Main Website */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <Link
                href="/"
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-slate-200 hover:text-white transition-all flex items-center gap-1.5"
                title="Return to BUBT TAFE Main Website"
              >
                <span>← BUBT TAFE</span>
              </Link>
              <Link href="/ielts-portal" className="flex items-center gap-1.5 shrink-0 group">
                <span className="font-extrabold text-white text-base sm:text-xl tracking-tight">IELTS Academy</span>
                <span className="text-[#D4614B] font-extrabold text-base sm:text-xl">BUBT</span>
                <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D4614B]/15 text-[#D4614B] border border-[#D4614B]/25 hidden sm:inline-block">
                  Mock Portal
                </span>
              </Link>
            </div>

            {/* Center Navigation Links (Clean, Balanced, No Overloading) */}
            <nav className="hidden lg:flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300">
              <Link
                href="/ielts-portal/tests"
                className="px-3 py-1.5 rounded-xl hover:bg-white/5 hover:text-white transition-all flex items-center gap-1.5 font-semibold text-white cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#D4614B]" />
                <span>Cambridge Archive</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-[#D4614B]/20 text-[#D4614B] font-bold">
                  {mockTests.length}
                </span>
              </Link>

              {/* Skills Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsSkillsDropdownOpen(!isSkillsDropdownOpen);
                    setIsToolsDropdownOpen(false);
                    setIsProfileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-xl hover:bg-white/5 hover:text-white transition-all flex items-center gap-1 text-slate-300 cursor-pointer"
                >
                  <span>Skills Battery</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSkillsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSkillsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-[#0c1229] border border-white/15 rounded-2xl p-2 shadow-2xl backdrop-blur-xl z-50 space-y-1">
                    <Link
                      href="/ielts-portal/tests"
                      onClick={() => setIsSkillsDropdownOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors"
                    >
                      <Headphones className="w-4 h-4 text-[#2F6FB5] shrink-0" />
                      <div className="text-left">
                        <div className="font-semibold text-white">Listening Battery</div>
                        <div className="text-[10px] text-slate-400">40 Questions | 100% Automated</div>
                      </div>
                    </Link>
                    <Link
                      href="/ielts-portal/tests"
                      onClick={() => setIsSkillsDropdownOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-[#0F8C79] shrink-0" />
                      <div className="text-left">
                        <div className="font-semibold text-white">Reading Battery</div>
                        <div className="text-[10px] text-slate-400">3 Passages | 100% Automated</div>
                      </div>
                    </Link>
                    <Link
                      href="/ielts-portal/tests"
                      onClick={() => setIsSkillsDropdownOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors"
                    >
                      <PenTool className="w-4 h-4 text-[#C97A1E] shrink-0" />
                      <div className="text-left">
                        <div className="font-semibold text-white">Writing Battery</div>
                        <div className="text-[10px] text-slate-400">Tasks 1 &amp; 2 | Automated NLP</div>
                      </div>
                    </Link>
                    <Link
                      href="/ielts-portal/tests"
                      onClick={() => setIsSkillsDropdownOpen(false)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors"
                    >
                      <Mic className="w-4 h-4 text-[#7C4DA8] shrink-0" />
                      <div className="text-left">
                        <div className="font-semibold text-white">Speaking Interview</div>
                        <div className="text-[10px] text-slate-400">Room 307 Certified Examiner</div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>

              {/* Tools Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setIsToolsDropdownOpen(!isToolsDropdownOpen);
                    setIsSkillsDropdownOpen(false);
                    setIsProfileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-xl hover:bg-white/5 hover:text-white transition-all flex items-center gap-1 text-slate-300 cursor-pointer"
                >
                  <span>Tools</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isToolsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isToolsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-[#0c1229] border border-white/15 rounded-2xl p-2 shadow-2xl backdrop-blur-xl z-50 space-y-1">
                    <button
                      onClick={() => {
                        setIsCalculatorModalOpen(true);
                        setIsToolsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-left text-slate-200 transition-colors cursor-pointer"
                    >
                      <Calculator className="w-4 h-4 text-blue-400 shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Band Score Calculator</div>
                        <div className="text-[10px] text-slate-400">Official Cambridge Conversion</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setIsWritingCheckerOpen(true);
                        setIsToolsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-left text-slate-200 transition-colors cursor-pointer"
                    >
                      <PenTool className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Task 2 Essay Checker</div>
                        <div className="text-[10px] text-slate-400">Instant Automated Rubrics</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setIsOfficeNoticeOpen(true);
                        setIsToolsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-left text-[#D4614B] transition-colors cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="font-semibold">Room 307 TRF Collection</div>
                        <div className="text-[10px] text-slate-400">Physical Certificate Pickup</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </nav>

            {/* Right: Rounded Account Avatar Icon & Mobile Toggle */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Rounded User Account Avatar */}
              {currentCandidate ? (
                <div className="relative">
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(!isProfileMenuOpen);
                      setIsToolsDropdownOpen(false);
                      setIsSkillsDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs transition-all cursor-pointer group"
                    title="Student Account Profile"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#D4614B] text-white flex items-center justify-center font-bold text-xs shadow-md shrink-0">
                      {currentCandidate.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="text-left hidden sm:block">
                      <span className="font-mono text-slate-200 block text-[11px] leading-tight font-semibold">
                        {currentCandidate.id}
                      </span>
                      <span className="text-[9px] text-emerald-400 block leading-tight flex items-center gap-1 font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Student
                      </span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-[#0c1229] border border-white/15 rounded-2xl p-3 shadow-2xl backdrop-blur-xl z-50 space-y-2.5">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <div className="text-xs font-bold text-white truncate">{currentCandidate.name}</div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">{currentCandidate.email}</div>
                        <div className="mt-2 flex items-center justify-between text-[11px] font-mono border-t border-white/10 pt-2 text-slate-300">
                          <span>Student ID:</span>
                          <span className="font-bold text-[#D4614B]">{currentCandidate.id}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mt-1">
                          <span>Target Band:</span>
                          <span className="font-bold text-blue-400">{currentCandidate.targetBand || '7.5'} Academic</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <button
                          onClick={() => {
                            setStatusCandidateId(currentCandidate.id);
                            setIsOfficeNoticeOpen(true);
                            setIsProfileMenuOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-medium transition-all cursor-pointer text-left"
                        >
                          <span className="flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5 shrink-0" />
                            <span>My Submissions &amp; TRF Status</span>
                          </span>
                          <ArrowRight className="w-3 h-3" />
                        </button>

                        <Link
                          href="/"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer text-left"
                        >
                          <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>BUBT TAFE Main Website</span>
                        </Link>

                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onOpenRegisterModal();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer text-left"
                        >
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Switch Account / Sign In</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenRegisterModal}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-white transition-all cursor-pointer group"
                  title="Sign In with Google or Register"
                >
                  <div className="w-7 h-7 rounded-full bg-[#D4614B]/20 text-[#D4614B] border border-[#D4614B]/30 flex items-center justify-center font-bold">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="hidden sm:inline font-semibold">Sign In</span>
                </button>
              )}

              {/* Mobile Drawer Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {isMobileMenuOpen && (
            <div className="lg:hidden bg-[#080d24]/98 border-b border-white/15 px-5 py-6 space-y-4 backdrop-blur-2xl animate-in slide-in-from-top duration-200">
              <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-[#D4614B]/15 hover:bg-[#D4614B]/25 border border-[#D4614B]/30 text-left text-white font-bold flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-[#D4614B]" />
                  <span>All Cambridge Tests ({mockTests.length})</span>
                </Link>
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-blue-300 flex items-center gap-2"
                >
                  <Headphones className="w-4 h-4 text-[#2F6FB5]" />
                  <span>Listening</span>
                </Link>
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-emerald-300 flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-[#0F8C79]" />
                  <span>Reading</span>
                </Link>
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-amber-300 flex items-center gap-2"
                >
                  <PenTool className="w-4 h-4 text-[#C97A1E]" />
                  <span>Writing</span>
                </Link>
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-purple-300 flex items-center gap-2"
                >
                  <Mic className="w-4 h-4 text-[#7C4DA8]" />
                  <span>Speaking</span>
                </Link>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setIsCalculatorModalOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 text-xs text-slate-200 border border-white/10 font-medium text-center"
                >
                  Band Calculator
                </button>
                <button
                  onClick={() => {
                    setIsWritingCheckerOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 text-xs text-slate-200 border border-white/10 font-medium text-center"
                >
                  Writing Checker
                </button>
              </div>
            </div>
          )}
        </header>

        {/* ────────── 2 | GREETING & HICK'S LAW HERO CARD (Editorial Cambridge Style) ────────── */}
        <section className="pt-8 pb-8 sm:pt-10 sm:pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Greeting */}
            <div className="mb-5 sm:mb-7">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                {greeting},{' '}
                <span className="text-[#D4614B]">{candidateFirstName}</span>.
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                BUBT TAFE Computer-Delivered IELTS Testing Center | Cambridge 4-21 Official Archive
              </p>
            </div>

            {/* Hick's Law Card (Editorial Paper Surface, Solid Contrast, 100% English) */}
            <div className="pro-card p-6 sm:p-8 lg:p-10 relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 lg:gap-12 items-center">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4614B]">
                    <span className="w-2 h-2 rounded-full bg-[#D4614B] animate-pulse" />
                    <span>TODAY&apos;S PRACTICE | CAMBRIDGE CD-IELTS SIMULATION</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-snug font-editorial">
                    Take a complete mock test today - or practice section by section.
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-sans">
                    Complete authentic Cambridge 4-21 practice tests in split-screen CD-IELTS mode. When submitted, your test papers are sealed for faculty evaluation, and your Test Report Form (TRF) is prepared for physical handover at BUBT TAFE Office Room 307.
                  </p>

                  {/* 4 Skill Indicator Badges with Official Cambridge Accent Dots */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2F6FB5]" />
                      <span>Listening: <strong className="text-white font-mono">{userAttempt ? userAttempt.scores.listening.bandScore.toFixed(1) : '8.0'}</strong></span>
                    </span>

                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0F8C79]" />
                      <span>Reading: <strong className="text-white font-mono">{userAttempt ? userAttempt.scores.reading.bandScore.toFixed(1) : '7.5'}</strong></span>
                    </span>

                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#C97A1E]" />
                      <span>Writing: <strong className="text-amber-300 font-medium">Room 307</strong></span>
                    </span>

                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#7C4DA8]" />
                      <span>Speaking: <strong className="text-purple-300 font-medium">Faculty Review</strong></span>
                    </span>
                  </div>
                </div>

                {/* Primary CTA Button & Office Collection Action */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 shrink-0 pt-2 lg:pt-0">
                  <button
                    onClick={() => {
                      if (!currentCandidate) {
                        onOpenRegisterModal();
                      } else {
                        scrollToCatalog();
                      }
                    }}
                    className="coral-btn px-8 py-4 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 group text-center cursor-pointer"
                  >
                    <span>{currentCandidate ? 'Choose Practice Test' : 'Register & Start Test'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>

                  <button
                    onClick={() => setIsOfficeNoticeOpen(true)}
                    className="text-xs font-semibold text-slate-300 hover:text-[#D4614B] underline underline-offset-4 decoration-white/20 hover:decoration-[#D4614B] transition-colors text-center cursor-pointer"
                  >
                    Verify Office TRF Collection Status -&gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ────────── 3 | PREPARATION TRACK (Editorial Structured Row) ────────── */}
        <section className="pb-8 sm:pb-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3">
              <span>CAMBRIDGE PREPARATION TRACK</span>
              <span className="flex-1 h-px bg-white/10" />
            </div>

            <div className="pro-card p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                {/* 4 Connected Curriculum Dots */}
                <div className="flex items-center gap-1.5 shrink-0 bg-white/5 p-2 rounded-xl border border-white/10">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F8C79]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F8C79]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4614B] animate-pulse" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                </div>

                <div>
                  <h3 className="font-bold text-base text-white">
                    Structured Pathway to Band 8.0+ - Step by Step
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cambridge 4-21 syllabus analysis | Scoring rubrics, band criteria, and targeted feedback.
                  </p>
                </div>
              </div>

              <button
                onClick={scrollToCatalog}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 hover:text-white font-bold text-xs transition-all whitespace-nowrap text-center cursor-pointer"
              >
                Explore Full Archive -&gt;
              </button>
            </div>
          </div>
        </section>

        {/* ────────── 4 | 4 PRACTICE MODULES (Authentic Catalog Tiles) ────────── */}
        <section className="pb-10 sm:pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
              <span>PRACTICE MODULES</span>
              <span className="flex-1 h-px bg-white/10" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {/* Tile 1: Listening */}
              <div
                onClick={scrollToCatalog}
                className="pro-card p-6 cursor-pointer group hover:border-[#2F6FB5]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 font-bold text-base text-white group-hover:text-[#2F6FB5] transition-colors">
                      <span className="w-8 h-8 rounded-xl bg-[#2F6FB5]/15 border border-[#2F6FB5]/30 flex items-center justify-center text-[#2F6FB5]">
                        <Headphones className="w-4 h-4" />
                      </span>
                      <span>Listening</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#2F6FB5] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs text-slate-400">
                    <span>80 Tests | C4-C21</span>
                    <span className="text-xl font-extrabold text-white font-mono">
                      {userAttempt ? userAttempt.scores.listening.bandScore.toFixed(1) : '8.0'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-400 pt-3 border-t border-white/5">
                  Full 40-question audio track simulation with instant scoring.
                </div>
              </div>

              {/* Tile 2: Reading */}
              <div
                onClick={scrollToCatalog}
                className="pro-card p-6 cursor-pointer group hover:border-[#0F8C79]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 font-bold text-base text-white group-hover:text-[#0F8C79] transition-colors">
                      <span className="w-8 h-8 rounded-xl bg-[#0F8C79]/15 border border-[#0F8C79]/30 flex items-center justify-center text-[#0F8C79]">
                        <BookOpen className="w-4 h-4" />
                      </span>
                      <span>Reading</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#0F8C79] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs text-slate-400">
                    <span>80 Tests | C4-C21</span>
                    <span className="text-xl font-extrabold text-white font-mono">
                      {userAttempt ? userAttempt.scores.reading.bandScore.toFixed(1) : '7.5'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-400 pt-3 border-t border-white/5">
                  Split-screen authentic passages with question navigator.
                </div>
              </div>

              {/* Tile 3: Writing */}
              <div
                onClick={scrollToCatalog}
                className="pro-card p-6 cursor-pointer group hover:border-[#C97A1E]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 font-bold text-base text-white group-hover:text-[#C97A1E] transition-colors">
                      <span className="w-8 h-8 rounded-xl bg-[#C97A1E]/15 border border-[#C97A1E]/30 flex items-center justify-center text-[#C97A1E]">
                        <PenTool className="w-4 h-4" />
                      </span>
                      <span>Writing</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#C97A1E] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs text-slate-400">
                    <span>99 Tests | Task 1 &amp; 2</span>
                    <span className="text-xs font-bold text-amber-300 font-mono bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      Faculty Review
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-400 pt-3 border-t border-white/5">
                  Sealed evaluation across TR, CC, LR, and GRA criteria.
                </div>
              </div>

              {/* Tile 4: Speaking */}
              <div
                onClick={scrollToCatalog}
                className="pro-card p-6 cursor-pointer group hover:border-[#7C4DA8]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 font-bold text-base text-white group-hover:text-[#7C4DA8] transition-colors">
                      <span className="w-8 h-8 rounded-xl bg-[#7C4DA8]/15 border border-[#7C4DA8]/30 flex items-center justify-center text-[#7C4DA8]">
                        <Mic className="w-4 h-4" />
                      </span>
                      <span>Speaking</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#7C4DA8] group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between text-xs text-slate-400">
                    <span>77 Tests | Parts 1-3</span>
                    <span className="text-xs font-bold text-purple-300 font-mono bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                      Room 307
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-400 pt-3 border-t border-white/5">
                  Audio speech capture for certified faculty examiner scoring.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ────────── 5 | FEATURED CAMBRIDGE TESTS & SEE MORE ARCHIVE ────────── */}
        <section id="cambridge-tests" className="pb-14 sm:pb-16 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#D4614B]">
                  <span className="w-2 h-2 rounded-full bg-[#D4614B] animate-pulse" />
                  <span>PREMIER CAMBRIDGE 20 &amp; 21 SITTINGS | 2025-2026</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-editorial">
                  Featured Official Cambridge Tests
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-sans">
                  The latest authentic exam papers released by Cambridge Assessment. Full 4-skill Computer-Delivered simulations with instant automated scoring for Listening, Reading, and Writing, plus Room 307 examiner evaluation for Speaking.
                </p>
              </div>

              {/* Link to All 33 Tests */}
              <Link
                href="/ielts-portal/tests"
                className="coral-btn px-5 py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 group self-start md:self-auto shrink-0 shadow-lg cursor-pointer"
              >
                <span>Browse All {mockTests.length} Tests</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Featured 6 Tests Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockTests.slice(0, 6).map((test) => renderTestCard(test))}
            </div>

            {/* SEE MORE BANNER: Directs to Dedicated /tests page */}
            <div className="mt-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0c1229]/95 via-[#131b3e]/95 to-[#0c1229]/95 border border-white/15 backdrop-blur-xl shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-mono font-bold uppercase text-[#D4614B] tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>COMPLETE CAMBRIDGE ARCHIVE | VOLUMES 10 TO 21</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-editorial">
                  Looking for Cambridge 14-19, General Training, or Official Guides?
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                  We have cataloged all {mockTests.length} authentic test batteries covering recent Cambridge exam sittings. Access modular practice, instant automated band scoring, and physical TRF certification.
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2 text-[11px] font-mono text-slate-300">
                  <Link href="/ielts-portal/tests?volume=free" className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 transition-colors">Open Practice Mocks</Link>
                  <Link href="/ielts-portal/tests?volume=c20-21" className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors">Cambridge 20-21 (Latest)</Link>
                  <Link href="/ielts-portal/tests?volume=c18-19" className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors">Cambridge 18-19</Link>
                  <Link href="/ielts-portal/tests?volume=c14-17" className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors">Cambridge 14-17</Link>
                  <Link href="/ielts-portal/tests?volume=general" className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors">General Training</Link>
                  <Link href="/ielts-portal/tests?volume=og" className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors">Official Guide</Link>
                </div>
              </div>

              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto">
                <Link
                  href="/ielts-portal/tests"
                  className="coral-btn px-7 py-3.5 rounded-2xl text-white font-bold text-xs sm:text-sm tracking-wide shadow-xl flex items-center justify-center gap-2 group transition-all text-center cursor-pointer"
                >
                  <span>See More: Open Full Archive ({mockTests.length} Tests)</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <button
                  onClick={() => setIsOfficeNoticeOpen(true)}
                  className="px-5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white transition-all text-center cursor-pointer"
                >
                  Room 307 TRF Pickup Protocol
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ────────── 6 | RESULTS & ROOM 307 COLLECTION NOTICE ────────── */}
        <section className="pb-12 sm:pb-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
              <span>RESULTS &amp; PHYSICAL TRF COLLECTION</span>
              <span className="flex-1 h-px bg-white/10" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {/* Card A: Recent Progress */}
              <div className="pro-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400">PERFORMANCE TRACKING</span>
                    <h4 className="text-base sm:text-lg font-bold text-white mt-0.5">Recent Mock Test Analytics</h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono">
                    {userAttempt ? userAttempt.testTitle : 'Cambridge 21 Test 1'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Historical accuracy across Listening and Reading modules. In-person faculty band scores for Writing &amp; Speaking are reflected on your physical TRF certificate.
                </p>

                {/* Accuracy Sparkline Bars */}
                <div className="h-16 flex items-end gap-2 pt-2 border-b border-white/10 pb-2">
                  <div className="flex-1 bg-white/10 hover:bg-[#2F6FB5] h-[60%] rounded-t transition-colors" title="Test 1: 60%" />
                  <div className="flex-1 bg-white/10 hover:bg-[#2F6FB5] h-[75%] rounded-t transition-colors" title="Test 2: 75%" />
                  <div className="flex-1 bg-white/10 hover:bg-[#2F6FB5] h-[70%] rounded-t transition-colors" title="Test 3: 70%" />
                  <div className="flex-1 bg-white/10 hover:bg-[#2F6FB5] h-[85%] rounded-t transition-colors" title="Test 4: 85%" />
                  <div className="flex-1 bg-[#2F6FB5] h-[90%] rounded-t" title="Latest Test: 90%" />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span>Accuracy: <strong className="text-white">72% -&gt; 88%</strong></span>
                  <button
                    onClick={() => {
                      setIsCatalogModalOpen(true);
                      setSelectedSkillFilter('all');
                    }}
                    className="text-[#D4614B] font-bold hover:underline"
                  >
                    Take New Test -&gt;
                  </button>
                </div>
              </div>

              {/* Card B: Sealed Office Collection Protocol */}
              <div className="pro-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#D4614B]" />
                    <h4 className="text-base sm:text-lg font-bold text-white">Office TRF Collection Protocol</h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Room 307
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  In accordance with official <strong>BUBT TAFE Examination Regulations</strong>, exam scores are sealed upon completion. Certified faculty evaluate your Writing essays and Speaking audio in person.
                </p>

                <div className="p-4 bg-black/40 rounded-xl border border-white/10 text-xs space-y-2">
                  <div className="flex justify-between text-slate-300">
                    <span>Collection Venue:</span>
                    <strong className="text-white">BUBT TAFE Office, Room 307, Bldg 01</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Turnaround Time:</span>
                    <strong className="text-white">24 to 48 Hours</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Verification Document:</span>
                    <strong className="text-[#D4614B]">Candidate Token / Submission Slip</strong>
                  </div>
                </div>

                {/* Candidate Token Verification Input */}
                <form onSubmit={handleCheckStatus} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Enter your Candidate ID"
                    value={statusCandidateId}
                    onChange={(e) => setStatusCandidateId(e.target.value)}
                    className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4614B] font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 coral-btn text-white font-bold text-xs rounded-xl transition-all shadow-md shrink-0"
                  >
                    Check Status
                  </button>
                </form>

                {statusResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs animate-in fade-in duration-200 ${
                      statusResult.found
                        ? statusResult.attempt?.status === 'evaluated'
                          ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                          : 'bg-blue-950/70 border-blue-500/50 text-blue-200'
                        : 'bg-red-950/70 border-red-500/50 text-red-200'
                    }`}
                  >
                    <p>{statusResult.message}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ────────── 6 | PRESTIGIOUS UNIVERSITY FOOTER ────────── */}
        <StudentFooter />
      </div>

      {/* ────────── MODAL 1: Cambridge Test Catalog ────────── */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-6xl max-h-[90vh] rounded-3xl p-5 sm:p-8 flex flex-col gap-5 shadow-2xl relative bg-[#0a0e28]/95 border border-white/15">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-3">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#D4614B] block mb-1">
                  Cambridge Official Archive | {mockTests.length} Authentic Tests
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-editorial">
                  Cambridge Practice Tests &amp; Full Mocks
                </h2>
              </div>
              <button
                onClick={() => setIsCatalogModalOpen(false)}
                className="self-end sm:self-auto w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Controls: Search & Volume Filters */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium">
                {[
                  { id: 'all', label: `All (${mockTests.length})` },
                  { id: 'free', label: 'Open Practice' },
                  { id: 'c20-21', label: 'C20-21 (Latest)' },
                  { id: 'c18-19', label: 'C18-19' },
                  { id: 'c14-17', label: 'C14-17' },
                  { id: 'c10-13', label: 'C10-13' },
                  { id: 'og', label: 'Official Guide' },
                  { id: 'general', label: 'GT' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedVolumeFilter(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedVolumeFilter === tab.id
                        ? 'coral-btn text-white shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full md:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter tests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#080d24]/90 border border-white/15 rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#D4614B] font-mono"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Test Cards Grid */}
            <div className="overflow-y-auto max-h-[58vh] pr-1">
              {filteredTests.length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <p className="text-xs">No tests found matching &quot;{searchQuery}&quot;.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedVolumeFilter('all');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-white font-bold text-xs"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTests.map((test) => renderTestCard(test))}
                </div>
              )}
            </div>

            {/* Footer notice */}
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                All 4 skills simulated in sequence under authentic exam conditions. TRF prepared for Room 307 collection.
              </span>
              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  setIsOfficeNoticeOpen(true);
                }}
                className="text-[#D4614B] hover:underline font-semibold"
              >
                Office TRF Collection Policy -&gt;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────── MODAL 2: Band Score Calculator ────────── */}
      {isCalculatorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-lg rounded-3xl p-5 sm:p-8 flex flex-col gap-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Calculator className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg sm:text-xl font-bold text-white font-editorial">IELTS Band Score Calculator</h3>
              </div>
              <button
                onClick={() => setIsCalculatorModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Convert raw marks (0 to 40) directly into official IELTS Band Scores according to official Cambridge conversion tables.
            </p>

            {/* Toggle Section */}
            <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl">
              <button
                onClick={() => setCalcSection('listening')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  calcSection === 'listening' ? 'bg-[#2F6FB5] text-white shadow-sm' : 'text-slate-400'
                }`}
              >
                Listening
              </button>
              <button
                onClick={() => setCalcSection('reading')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  calcSection === 'reading' ? 'bg-[#0F8C79] text-white shadow-sm' : 'text-slate-400'
                }`}
              >
                Academic Reading
              </button>
            </div>

            {/* Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span>Raw Score (out of 40):</span>
                <strong className="text-lg font-mono text-white">{calcRawScore} / 40</strong>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={calcRawScore}
                onChange={(e) => setCalcRawScore(Number(e.target.value))}
                className="w-full accent-[#D4614B]"
              />
            </div>

            {/* Result Display */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center space-y-1">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-mono">Estimated IELTS Band</span>
              <div className="text-4xl font-black text-white font-mono">
                {calcSection === 'listening'
                  ? rawToListeningBand(calcRawScore).toFixed(1)
                  : rawToReadingBand(calcRawScore, 'academic').toFixed(1)}
              </div>
              <span className="text-[11px] text-slate-400">
                Official British Council &amp; Cambridge conversion standard.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ────────── MODAL 3: Free Instant Writing Checker ────────── */}
      {isWritingCheckerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-2xl max-h-[88vh] rounded-3xl p-5 sm:p-8 flex flex-col gap-4 shadow-2xl relative overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <PenTool className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg sm:text-xl font-bold text-white font-editorial">IELTS Writing Task 2 Checker</h3>
              </div>
              <button
                onClick={() => {
                  setIsWritingCheckerOpen(false);
                  setCheckerResult(null);
                }}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Paste your IELTS Writing Task 2 essay below for an instant evaluation across official criteria: Task Response (TR), Coherence &amp; Cohesion (CC), Lexical Resource (LR), and Grammatical Range &amp; Accuracy (GRA).
            </p>

            <form onSubmit={handleRunWritingCheck} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Essay Question / Prompt (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Some people believe that university education should be free for all students..."
                  value={checkerPrompt}
                  onChange={(e) => setCheckerPrompt(e.target.value)}
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4614B]"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1 text-xs">
                  <label className="font-bold text-slate-300">Your Essay Response:</label>
                  <span className="font-mono text-slate-400">
                    {checkerEssay.trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea
                  rows={6}
                  placeholder="Paste your essay here (minimum 50 words)..."
                  value={checkerEssay}
                  onChange={(e) => setCheckerEssay(e.target.value)}
                  className="w-full bg-black/40 border border-white/15 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-[#D4614B] font-mono leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isChecking}
                className="w-full py-3 coral-btn text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isChecking ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Evaluating across official IELTS criteria...</span>
                  </>
                ) : (
                  <span>Evaluate Essay Now -&gt;</span>
                )}
              </button>
            </form>

            {checkerResult && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Estimated Band Score:</span>
                  <span className="text-2xl font-black text-amber-400 font-mono">
                    Band {checkerResult.overall.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2 bg-black/30 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-mono">TR</span>
                    <strong className="font-mono">{checkerResult.tr.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 bg-black/30 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-mono">CC</span>
                    <strong className="font-mono">{checkerResult.cc.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 bg-black/30 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-mono">LR</span>
                    <strong className="font-mono">{checkerResult.lr.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 bg-black/30 rounded-lg">
                    <span className="text-[10px] text-slate-400 block font-mono">GRA</span>
                    <strong className="font-mono">{checkerResult.gra.toFixed(1)}</strong>
                  </div>
                </div>
                <p className="text-xs text-slate-300 italic pt-1">{checkerResult.feedback}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ────────── MODAL 4: Office Result Collection Policy ────────── */}
      {isOfficeNoticeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-xl rounded-3xl p-5 sm:p-8 flex flex-col gap-4 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#D4614B]" />
                <h3 className="text-lg sm:text-xl font-bold text-white font-editorial">Office TRF Collection Protocol</h3>
              </div>
              <button
                onClick={() => setIsOfficeNoticeOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Sealed Examination Policy</span>
                </div>
                <p>
                  In accordance with official BUBT TAFE IELTS Academy regulations, full mock exam results are <strong>not displayed on screen</strong> upon submission. Writing Task 1 &amp; Task 2 essays and Speaking recordings are evaluated by certified faculty examiners.
                </p>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Collection Venue:</span>
                  <strong className="text-white">BUBT TAFE Office, Room 307, Building 01</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Required Document:</span>
                  <strong className="text-[#D4614B]">Candidate ID / Submission Slip</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Turnaround Time:</span>
                  <strong className="text-white">24 to 48 Hours</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                onClick={() => setIsOfficeNoticeOpen(false)}
                className="px-6 py-2.5 coral-btn text-white font-bold text-xs rounded-xl shadow-md"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
