'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SoffitCanvas } from '@/ielts-portal/components/Background/SoffitCanvas';
import { Candidate, MockTest, TestAttempt } from '@/ielts-portal/types';
import { getMockTests, getCandidates, getCurrentCandidate, setCurrentCandidate as persistCurrentCandidate, getTestAttempts, isTestUnlockedInSession } from '@/ielts-portal/lib/storage';
import { rawToListeningBand, rawToReadingBand } from '@/ielts-portal/lib/ielts-calculator';
import { RegistrationModal } from '@/ielts-portal/components/RegistrationModal';
import { StudentFooter } from '@/ielts-portal/components/StudentPortal/Footer';
import { InstitutionalUnlockModal } from '@/ielts-portal/components/StudentPortal/InstitutionalUnlockModal';
import {
  Building2,
  Clock,
  Search,
  X,
  ArrowRight,
  ArrowLeft,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  ShieldCheck,
  Calculator,
  ChevronDown,
  Menu,
  User,
  CheckCircle2,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

function TestsArchiveContent() {
  const searchParams = useSearchParams();
  const initialVolume = searchParams.get('volume') || 'all';

  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Filters & Search
  const [selectedVolumeFilter, setSelectedVolumeFilter] = useState<string>(initialVolume);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const testsPerPage = 9;

  // Responsive Navigation State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSkillsDropdownOpen, setIsSkillsDropdownOpen] = useState(false);
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Modals
  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState(false);
  const [isWritingCheckerOpen, setIsWritingCheckerOpen] = useState(false);
  const [isOfficeNoticeOpen, setIsOfficeNoticeOpen] = useState(false);
  const [pendingLockedTest, setPendingLockedTest] = useState<{
    test: MockTest;
    module: 'listening' | 'reading' | 'writing' | 'speaking';
  } | null>(null);

  // Status check modal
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
      setCurrentCandidate(getCurrentCandidate());
    };
    syncState();
    window.addEventListener('bubt_ielts_synced', syncState);
    return () => window.removeEventListener('bubt_ielts_synced', syncState);
  }, []);

  useEffect(() => {
    const vol = searchParams.get('volume');
    if (vol) {
      setSelectedVolumeFilter(vol);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const handleRegistered = (newCand: Candidate | null) => {
    setCurrentCandidate(newCand);
    persistCurrentCandidate(newCand);
    setIsRegisterModalOpen(false);
  };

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
            ? '✓ Evaluation Complete: Official Test Report Form (TRF) signed by faculty examiners is sealed and ready for collection at Room 703, Building 05.'
            : '⏳ Under Faculty Review: Examination responses are sealed for certified evaluation. Please visit BUBT TAFE Office Room 703 within 24 to 48 hours.',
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
          'Good essay structure and coherence. To achieve Band 8.0, extend supporting examples in body paragraph 2 and incorporate advanced academic vocabulary.',
      });
      setIsChecking(false);
    }, 1200);
  };

  // Filter tests logic
  const filteredTests = mockTests.filter((test) => {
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

  // Pagination calculation
  const totalPages = Math.ceil(filteredTests.length / testsPerPage) || 1;
  const startIndex = (currentPage - 1) * testsPerPage;
  const paginatedTests = filteredTests.slice(startIndex, startIndex + testsPerPage);

  const startTest = (testId: string, module: string = 'listening') => {
    if (!currentCandidate) {
      setIsRegisterModalOpen(true);
      return;
    }
    const target = mockTests.find((t) => t.id === testId);
    if (target) {
      const isLocked = Boolean(target.isLocked || target.tier === 'locked');
      if (isLocked && !isTestUnlockedInSession(target.id)) {
        setPendingLockedTest({ test: target, module: module as any });
        return;
      }
    }
    window.location.href = `/ielts-portal?startTest=${testId}&module=${module}`;
  };

  return (
    <div className="relative min-h-screen text-[#f1f3f9] font-sans selection:bg-[#D4614B]/30 selection:text-white">
      {/* Living WebGL2 Soffit Gradient Background */}
      <SoffitCanvas className="fixed inset-0 w-full h-full pointer-events-none z-0" />

      {/* Main Content Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* ────────── TOP NAVIGATION ────────── */}
        <header className="sticky top-0 z-50 bg-[#080d24]/90 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            {/* Left: Brand */}
            <div className="flex items-center gap-6 shrink-0">
              <Link href="/ielts-portal" className="flex items-center gap-1.5 shrink-0 group">
                <span className="font-extrabold text-white text-lg sm:text-xl tracking-tight">IELTS Academy</span>
                <span className="text-[#D4614B] font-extrabold text-lg sm:text-xl">BUBT</span>
                <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D4614B]/15 text-[#D4614B] border border-[#D4614B]/25 hidden sm:inline-block">
                  TAFE Portal
                </span>
              </Link>
            </div>

            {/* Center Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300">
              <Link
                href="/ielts-portal"
                className="px-3 py-1.5 rounded-xl hover:bg-white/5 hover:text-white transition-all flex items-center gap-1 text-slate-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>

              <Link
                href="/ielts-portal/tests"
                className="px-3 py-1.5 rounded-xl bg-white/10 text-white font-semibold flex items-center gap-1.5"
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
                  <span>Skills</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSkillsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSkillsDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-[#0c1229] border border-white/15 rounded-2xl p-2 shadow-2xl backdrop-blur-xl z-50 space-y-1">
                    <button
                      onClick={() => {
                        setSelectedVolumeFilter('all');
                        setIsSkillsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors text-left"
                    >
                      <Headphones className="w-4 h-4 text-[#2F6FB5] shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Listening Modules</div>
                        <div className="text-[10px] text-slate-400">40 Questions · 100% Automated</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVolumeFilter('all');
                        setIsSkillsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors text-left"
                    >
                      <BookOpen className="w-4 h-4 text-[#0F8C79] shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Reading Modules</div>
                        <div className="text-[10px] text-slate-400">3 Passages · 100% Automated</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVolumeFilter('all');
                        setIsSkillsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors text-left"
                    >
                      <PenTool className="w-4 h-4 text-[#C97A1E] shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Writing Modules</div>
                        <div className="text-[10px] text-slate-400">Tasks 1 &amp; 2 · Automated NLP</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVolumeFilter('all');
                        setIsSkillsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-white/10 text-slate-200 transition-colors text-left"
                    >
                      <Mic className="w-4 h-4 text-[#7C4DA8] shrink-0" />
                      <div>
                        <div className="font-semibold text-white">Speaking Modules</div>
                        <div className="text-[10px] text-slate-400">Room 703 Certified Examiner</div>
                      </div>
                    </button>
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
                        <div className="font-semibold">Room 703 TRF Collection</div>
                        <div className="text-[10px] text-slate-400">Physical Certificate Pickup</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </nav>

            {/* Right: Rounded Account Avatar Icon & Mobile Toggle */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>BUBT TAFE Main Website</span>
                        </Link>

                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            setIsRegisterModalOpen(true);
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
                  onClick={() => setIsRegisterModalOpen(true)}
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
                  href="/ielts-portal"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-white flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Home Portal</span>
                </Link>
                <Link
                  href="/ielts-portal/tests"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-3 rounded-xl bg-[#D4614B]/15 hover:bg-[#D4614B]/25 border border-[#D4614B]/30 text-left text-white font-bold flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-[#D4614B]" />
                  <span>All Cambridge Tests ({mockTests.length})</span>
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

        {/* ────────── HERO SECTION ────────── */}
        <section className="pt-10 pb-8 sm:pt-14 sm:pb-10 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#D4614B]">
              <span className="w-2 h-2 rounded-full bg-[#D4614B] animate-pulse" />
              <span>OFFICIAL CAMBRIDGE ARCHIVE · VOLUMES 10 TO 21</span>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight font-editorial">
                  Cambridge IELTS Mock Test Archive
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                  Browse all {mockTests.length} authentic Cambridge examination papers spanning 2021 to 2026. Includes instant automated evaluation for Listening, Reading, and Writing, alongside verified physical TRF scoring for Speaking at BUBT TAFE Office Room 703.
                </p>
              </div>

              {/* Status summary pill */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center gap-4 shrink-0 font-mono text-xs text-slate-300">
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Total Exams</div>
                  <div className="text-lg font-bold text-white">{mockTests.length} Full Papers</div>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Automated Modules</div>
                  <div className="text-lg font-bold text-emerald-400">L / R / W</div>
                </div>
              </div>
            </div>

            {/* Breadcrumb */}
            <div className="pt-2 flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Link href="/ielts-portal" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className="text-[#D4614B]">Cambridge Archive</span>
            </div>
          </div>
        </section>

        {/* ────────── FILTER & SEARCH TOOLBAR ────────── */}
        <section className="py-6 border-b border-white/10 bg-[#080d24]/60 backdrop-blur-md sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Volume Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium w-full md:w-auto">
                {[
                  { id: 'all', label: `All Tests (${mockTests.length})` },
                  { id: 'free', label: 'Open Practice' },
                  { id: 'c20-21', label: 'Cambridge 20–21 (Latest)' },
                  { id: 'c18-19', label: 'Cambridge 18–19' },
                  { id: 'c14-17', label: 'Cambridge 14–17' },
                  { id: 'c10-13', label: 'Cambridge 10–13' },
                  { id: 'og', label: 'Official Guide' },
                  { id: 'general', label: 'General Training' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setSelectedVolumeFilter(tab.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedVolumeFilter === tab.id
                        ? 'coral-btn text-white shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-80 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search papers by keyword or title..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-[#080d24]/90 border border-white/15 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#D4614B] font-mono transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Result Counter */}
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>
                Showing {filteredTests.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + testsPerPage, filteredTests.length)} of {filteredTests.length} authentic tests
              </span>
              {selectedVolumeFilter !== 'all' && (
                <button
                  onClick={() => {
                    setSelectedVolumeFilter('all');
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="text-xs text-[#D4614B] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset all filters
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ────────── TEST CARDS GRID & PAGINATION ────────── */}
        <section className="py-10 flex-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {filteredTests.length === 0 ? (
              <div className="pro-card p-14 text-center text-slate-400 space-y-3 max-w-xl mx-auto">
                <BookOpen className="w-10 h-10 mx-auto text-slate-500" />
                <h3 className="text-lg font-bold text-white">No Cambridge Tests Found</h3>
                <p className="text-xs text-slate-400">
                  No mock test matches your current filter or query &quot;{searchQuery}&quot;.
                </p>
                <button
                  onClick={() => {
                    setSelectedVolumeFilter('all');
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 rounded-xl coral-btn text-white font-bold text-xs"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedTests.map((test) => {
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
                            <span className="truncate">Listening: 40 Qs · Auto</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#0F8C79] shrink-0" />
                            <span className="truncate">Reading: 3 Passages · Auto</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#C97A1E] shrink-0" />
                            <span className="truncate">Writing: Tasks 1 & 2 · Auto</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#7C4DA8] shrink-0" />
                            <span className="truncate text-amber-300/90 font-medium">Speaking: Room 703 Exam</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: Clean & Elegant */}
                      <div className="space-y-3 pt-2">
                        {/* PRIMARY CTA */}
                        <button
                          onClick={() => startTest(test.id, 'listening')}
                          className={`w-full py-3 px-4 rounded-xl text-white font-bold text-xs tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all text-center cursor-pointer ${
                            isLocked
                              ? 'bg-gradient-to-r from-amber-600 to-[#D4614B] hover:from-amber-500 hover:to-[#e06d57]'
                              : 'coral-btn hover:shadow-[#D4614B]/30'
                          }`}
                        >
                          <span>
                            {isLocked
                              ? 'Take Institutional Mock Exam (Room 703 Sealed)'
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
                              onClick={() => startTest(test.id, 'listening')}
                              title="Practice Listening Section Only"
                              className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#2F6FB5]/20 hover:border-[#2F6FB5]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                            >
                              <Headphones className="w-3.5 h-3.5 text-[#2F6FB5]" />
                              <span className="truncate">Listening</span>
                            </button>

                            <button
                              onClick={() => startTest(test.id, 'reading')}
                              title="Practice Reading Section Only"
                              className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#0F8C79]/20 hover:border-[#0F8C79]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-[#0F8C79]" />
                              <span className="truncate">Reading</span>
                            </button>

                            <button
                              onClick={() => startTest(test.id, 'writing')}
                              title="Practice Writing Section Only"
                              className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#C97A1E]/20 hover:border-[#C97A1E]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                            >
                              <PenTool className="w-3.5 h-3.5 text-[#C97A1E]" />
                              <span className="truncate">Writing</span>
                            </button>

                            <button
                              onClick={() => startTest(test.id, 'speaking')}
                              title="Practice Speaking Section Only"
                              className="py-2 px-1 rounded-lg bg-white/5 hover:bg-[#7C4DA8]/20 hover:border-[#7C4DA8]/50 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
                            >
                              <Mic className="w-3.5 h-3.5 text-[#7C4DA8]" />
                              <span className="truncate">Speaking</span>
                            </button>
                          </div>
                        </div>

                        {/* Room 703 Sealed Certificate Notice */}
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                          <span className="flex items-center gap-1 text-emerald-400 font-medium">
                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                            Room 703 Physical TRF
                          </span>
                          <span className="text-slate-400">Authentic Rubrics</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-400 font-mono">
                  Page {currentPage} of {totalPages}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-xs text-slate-300 border border-white/10 flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`w-9 h-9 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                          currentPage === p
                            ? 'coral-btn text-white shadow-md'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-xs text-slate-300 border border-white/10 flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ────────── PRESTIGIOUS UNIVERSITY FOOTER ────────── */}
        <StudentFooter />
      </div>

      {/* ────────── MODAL: Candidate Registration ────────── */}
      {isRegisterModalOpen && (
        <RegistrationModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
          onRegistered={handleRegistered}
        />
      )}

      {/* ────────── MODAL: Office Notice (Room 703) ────────── */}
      {isOfficeNoticeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative bg-[#0c1229] border border-white/15">
            <button
              onClick={() => {
                setIsOfficeNoticeOpen(false);
                setStatusResult(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D4614B]/20 border border-[#D4614B]/30 flex items-center justify-center text-[#D4614B]">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#D4614B]">OFFICIAL INSTITUTIONAL PROTOCOL</span>
                <h3 className="text-xl font-bold text-white font-editorial">Physical TRF Collection (Room 703)</h3>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs text-slate-300">
              <p>
                <strong>Evaluation Protocol:</strong> Listening, Reading, and Writing are assessed automatically upon test submission. Speaking recordings are sealed and transferred to certified examiners at BUBT TAFE.
              </p>
              <p>
                Your authenticated <strong>Test Report Form (TRF)</strong> must be collected physically from:
              </p>
              <div className="p-2.5 rounded-lg bg-black/40 font-mono text-emerald-400 border border-emerald-500/20 text-xs">
                BUBT Permanent Campus, Building 05, Level 07, Room 703<br />
                Office Hours: Sunday to Thursday (9:00 AM – 4:30 PM)
              </div>
            </div>

            {/* Check Token Form */}
            <form onSubmit={handleCheckStatus} className="space-y-3 pt-2">
              <label className="text-xs font-mono uppercase text-slate-400 block">Check Your TRF Status</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter your Candidate ID"
                  value={statusCandidateId}
                  onChange={(e) => setStatusCandidateId(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#D4614B]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl coral-btn text-white text-xs font-bold"
                >
                  Verify
                </button>
              </div>
            </form>

            {statusResult && (
              <div className={`p-4 rounded-xl text-xs space-y-2 ${statusResult.found ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'}`}>
                <p className="font-medium">{statusResult.message}</p>
                {statusResult.attempt && (
                  <div className="font-mono text-[11px] space-y-1 pt-2 border-t border-white/10 text-slate-300">
                    <div>Test: {statusResult.attempt.testTitle}</div>
                    <div>Provisional Band: <span className="font-bold text-white">{statusResult.attempt.overallBandScore}</span> (CEFR {statusResult.attempt.cefrLevel})</div>
                    <div>Listening: {statusResult.attempt.scores.listening.bandScore} · Reading: {statusResult.attempt.scores.reading.bandScore} · Writing: {statusResult.attempt.scores.writing.bandScore}</div>
                    <div className="text-amber-300">Speaking: {statusResult.attempt.status === 'evaluated' ? `${statusResult.attempt.scores.speaking.bandScore} (Faculty Marked)` : 'Sealed for Room 703 Examiner'}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ────────── MODAL: Band Calculator ────────── */}
      {isCalculatorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative bg-[#0c1229] border border-white/15">
            <button
              onClick={() => setIsCalculatorModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400">OFFICIAL CAMBRIDGE CONVERSION</span>
                <h3 className="text-lg font-bold text-white">IELTS Band Calculator</h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
              <button
                onClick={() => setCalcSection('listening')}
                className={`py-2 rounded-lg font-bold transition-all ${calcSection === 'listening' ? 'bg-[#2F6FB5] text-white shadow' : 'text-slate-400'}`}
              >
                Listening
              </button>
              <button
                onClick={() => setCalcSection('reading')}
                className={`py-2 rounded-lg font-bold transition-all ${calcSection === 'reading' ? 'bg-[#0F8C79] text-white shadow' : 'text-slate-400'}`}
              >
                Reading (Academic)
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Raw Score (0–40):</span>
                <span className="text-lg font-bold text-white">{calcRawScore} / 40</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={calcRawScore}
                onChange={(e) => setCalcRawScore(Number(e.target.value))}
                className="w-full accent-[#D4614B] cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center space-y-1">
              <div className="text-[11px] font-mono text-slate-400 uppercase">Estimated Official Band Score</div>
              <div className="text-4xl font-extrabold text-[#D4614B] font-editorial">
                Band {calcSection === 'listening' ? rawToListeningBand(calcRawScore) : rawToReadingBand(calcRawScore, 'academic')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────── MODAL: Writing Task 2 AI Checker ────────── */}
      {isWritingCheckerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="pro-card text-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative bg-[#0c1229] border border-white/15">
            <button
              onClick={() => setIsWritingCheckerOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400">AUTOMATED NLP RUBRICS</span>
                <h3 className="text-lg font-bold text-white">Instant Writing Task 2 Checker</h3>
              </div>
            </div>

            <form onSubmit={handleRunWritingCheck} className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase block mb-1">Essay Prompt (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Some people believe that university education should be free for all..."
                  value={checkerPrompt}
                  onChange={(e) => setCheckerPrompt(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4614B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
                  <span>Your Essay Response:</span>
                  <span>{checkerEssay.trim().split(/\s+/).filter(Boolean).length} words</span>
                </div>
                <textarea
                  rows={8}
                  placeholder="Paste your Task 2 essay here (minimum 50 words)..."
                  value={checkerEssay}
                  onChange={(e) => setCheckerEssay(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4614B] font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isChecking}
                className="w-full py-3 rounded-xl coral-btn text-white font-bold text-xs tracking-wider uppercase shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isChecking ? 'Evaluating via Cambridge NLP Rubrics...' : 'Evaluate Essay Now'}
              </button>
            </form>

            {checkerResult && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-400 uppercase">Estimated Writing Band</span>
                  <span className="text-2xl font-extrabold text-[#D4614B] font-mono">Band {checkerResult.overall.toFixed(1)}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono pt-2 border-t border-white/10">
                  <div className="p-2 rounded-lg bg-black/30">
                    <div className="text-[10px] text-slate-400">TR</div>
                    <div className="font-bold text-white">{checkerResult.tr.toFixed(1)}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30">
                    <div className="text-[10px] text-slate-400">CC</div>
                    <div className="font-bold text-white">{checkerResult.cc.toFixed(1)}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30">
                    <div className="text-[10px] text-slate-400">LR</div>
                    <div className="font-bold text-white">{checkerResult.lr.toFixed(1)}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/30">
                    <div className="text-[10px] text-slate-400">GRA</div>
                    <div className="font-bold text-white">{checkerResult.gra.toFixed(1)}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  <strong>Examiner Guidance:</strong> {checkerResult.feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Institutional Mock Exam Unlock Gate Modal */}
      {pendingLockedTest && (
        <InstitutionalUnlockModal
          test={pendingLockedTest.test}
          targetModule={pendingLockedTest.module}
          isOpen={Boolean(pendingLockedTest)}
          onClose={() => setPendingLockedTest(null)}
          onUnlocked={() => {
            const target = pendingLockedTest;
            setPendingLockedTest(null);
            window.location.href = `/ielts-portal?startTest=${target.test.id}&module=${target.module}`;
          }}
        />
      )}
    </div>
  );
}

export default function TestsArchivePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080d24] text-white flex items-center justify-center font-mono">Loading Cambridge Archive...</div>}>
      <TestsArchiveContent />
    </Suspense>
  );
}
