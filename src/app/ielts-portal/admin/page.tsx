'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Download,
  FileSpreadsheet,
  PlusCircle,
  Search,
  Edit3,
  Award,
  User,
  GraduationCap,
  Calendar,
  CheckCircle2,
  Clock,
  Mic,
  PenTool,
  X,
  Volume2,
  ArrowLeft,
  KeyRound,
  LogOut,
  Building2,
  BookOpen,
  Trash2,
  Filter,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  BarChart3,
  RotateCcw,
  RefreshCw,
  Menu,
  Settings,
  Check,
  AlertTriangle,
  Eye,
  ShieldAlert,
  Smartphone,
  Database,
  Copy,
} from 'lucide-react';
import { Candidate, TestAttempt, MockTest } from '@/ielts-portal/types';
import {
  getCandidates,
  getTestAttempts,
  updateAttemptEvaluation,
  deleteCandidate,
  clearAllDatabase,
  loadSampleDemoData,
  getMockTests,
  toggleMockTestLock,
  getVisitCount,
  getInstitutionalUnlockCode,
  setInstitutionalUnlockCode,
} from '@/ielts-portal/lib/storage';
import { generateCandidateTRFPdf, generateBatchSummaryPdf, exportBatchSummaryCsv } from '@/ielts-portal/lib/pdf-generator';
import { SpeakingEvaluationLab } from '@/ielts-portal/components/Admin/SpeakingEvaluationLab';
import { MockTestBuilder } from '@/ielts-portal/components/Admin/MockTestBuilder';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(false);

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [visitCount, setVisitCount] = useState<number>(1428);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'evaluated' | 'pending' | 'high'>('all');
  const [adminSection, setAdminSection] = useState<'dashboard' | 'archive' | 'candidates' | 'speaking' | 'builder' | 'settings'>('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Archive filtering & search
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'locked' | 'free'>('all');

  // Institutional Mock Unlock Passcode Control
  const [unlockCode, setUnlockCode] = useState<string>('BUBT-2026');
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [newCodeInput, setNewCodeInput] = useState('');
  const [codeNotice, setCodeNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Evaluation modal state
  const [selectedAttempt, setSelectedAttempt] = useState<TestAttempt | null>(null);
  const [editingWritingBand, setEditingWritingBand] = useState<number>(7.0);
  const [editingWritingFeedback, setEditingWritingFeedback] = useState<string>('');
  const [editingSpeakingBand, setEditingSpeakingBand] = useState<number>(7.0);
  const [editingSpeakingFeedback, setEditingSpeakingFeedback] = useState<string>('');
  const [fcScore, setFcScore] = useState<number>(7.0);
  const [lrScore, setLrScore] = useState<number>(7.0);
  const [graScore, setGraScore] = useState<number>(7.0);
  const [prScore, setPrScore] = useState<number>(7.0);

  // Check existing session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const auth = sessionStorage.getItem('bubt_admin_auth');
      if (auth === 'true') {
        setIsAuthenticated(true);
      }
    }
    loadData();
  }, []);

  const loadData = () => {
    let loadedCandidates = getCandidates();
    let loadedAttempts = getTestAttempts();

    // Auto seed if storage is empty and user has not explicitly wiped it
    if (
      loadedCandidates.length === 0 &&
      typeof window !== 'undefined' &&
      sessionStorage.getItem('bubt_db_explicitly_cleared') !== 'true'
    ) {
      loadSampleDemoData();
      loadedCandidates = getCandidates();
      loadedAttempts = getTestAttempts();
    }

    setCandidates(loadedCandidates);
    setAttempts(loadedAttempts);
    setMockTests(getMockTests());
    setVisitCount(getVisitCount());
    setUnlockCode(getInstitutionalUnlockCode());
  };

  const handleUpdateUnlockCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newCodeInput.trim()) return;
    const clean = newCodeInput.trim().toUpperCase();
    setInstitutionalUnlockCode(clean);
    setUnlockCode(clean);
    setIsEditingCode(false);
    setCodeNotice(`Institutional Mock Passcode updated to "${clean}"!`);
    setTimeout(() => setCodeNotice(null), 3500);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(unlockCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDeleteCandidate = (candidateId: string) => {
    if (confirm(`Are you sure you want to remove candidate ${candidateId} and all their test records?`)) {
      deleteCandidate(candidateId);
      loadData();
    }
  };

  const handleClearDatabase = () => {
    if (
      confirm(
        'Are you sure you want to reset the database?\n\nThis will remove all candidate profiles, test submissions, and active sessions so you can test fresh registration from the landing page.'
      )
    ) {
      clearAllDatabase();
      loadData();
      alert('Database reset successfully. The candidate roster is now empty and ready for fresh registrations.');
    }
  };

  const handleLoadDemoData = () => {
    if (confirm('Load sample Cambridge candidate records and mock test attempts for demonstration?')) {
      loadSampleDemoData();
      loadData();
      alert('Sample demo data loaded successfully.');
    }
  };

  const handleToggleLock = (testId: string) => {
    toggleMockTestLock(testId);
    setMockTests(getMockTests());
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'VERIFY_IELTS_ADMIN',
          payload: { passcode: passcode.trim() },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setIsAuthenticated(true);
          setAuthError(false);
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('bubt_admin_auth', 'true');
          }
          return;
        }
      }
    } catch {
      // ignore network error
    }
    setAuthError(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('bubt_admin_auth');
    }
  };

  const handleOpenEvaluation = (attempt: TestAttempt) => {
    setSelectedAttempt(attempt);
    setEditingWritingBand(attempt.scores.writing.bandScore || 7.0);
    setEditingWritingFeedback(attempt.scores.writing.feedback || '');
    setEditingSpeakingBand(attempt.scores.speaking.bandScore || 7.0);
    setEditingSpeakingFeedback(attempt.scores.speaking.feedback || '');
    setFcScore(attempt.scores.speaking.fcScore || 7.0);
    setLrScore(attempt.scores.speaking.lrScore || 7.0);
    setGraScore(attempt.scores.speaking.graScore || 7.0);
    setPrScore(attempt.scores.speaking.prScore || 7.0);
  };

  const handleSaveEvaluation = () => {
    if (!selectedAttempt) return;

    updateAttemptEvaluation(selectedAttempt.id, {
      writingBand: editingWritingBand,
      writingFeedback: editingWritingFeedback,
      speakingBand: editingSpeakingBand,
      speakingFeedback: editingSpeakingFeedback,
      fcScore: fcScore,
      lrScore: lrScore,
      graScore: graScore,
      prScore: prScore,
    });

    setSelectedAttempt(null);
    loadData();
  };

  // Filter candidates
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.university.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mobile.includes(searchTerm);

    const attempt = attempts.find((a) => a.candidateId === c.id);
    if (statusFilter === 'evaluated') return matchesSearch && attempt && attempt.overallBandScore > 0;
    if (statusFilter === 'pending') return matchesSearch && (!attempt || attempt.overallBandScore === 0);
    if (statusFilter === 'high') return matchesSearch && attempt && attempt.overallBandScore >= 7.0;
    return matchesSearch;
  });

  const totalCount = candidates.length;
  const evaluatedCandidatesCount = candidates.filter((c) => {
    const attempt = attempts.find((a) => a.candidateId === c.id);
    return attempt && attempt.overallBandScore > 0;
  }).length;

  const pendingCandidatesCount = candidates.filter((c) => {
    const attempt = attempts.find((a) => a.candidateId === c.id);
    return !attempt || attempt.overallBandScore === 0;
  }).length;

  const highScorersCount = candidates.filter((c) => {
    const attempt = attempts.find((a) => a.candidateId === c.id);
    return attempt && attempt.overallBandScore >= 7.0;
  }).length;

  const attemptsWithScores = attempts.filter((a) => a.overallBandScore > 0);
  const avgOverall =
    attemptsWithScores.length > 0
      ? (attemptsWithScores.reduce((acc, curr) => acc + curr.overallBandScore, 0) / attemptsWithScores.length).toFixed(1)
      : '0.0';

  const pendingSpeakingAttempts = attempts.filter((a) => {
    return a.status === 'pending' || !a.scores.speaking.bandScore || a.scores.speaking.bandScore === 0;
  });

  const lockedMockCount = mockTests.filter((t) => t.isLocked).length;
  const freeMockCount = mockTests.filter((t) => !t.isLocked).length;

  // Filtered archive tests
  const filteredArchiveTests = mockTests.filter((test) => {
    const matchesSearch =
      test.title.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      test.id.toLowerCase().includes(archiveSearch.toLowerCase()) ||
      (test.description && test.description.toLowerCase().includes(archiveSearch.toLowerCase()));

    if (archiveFilter === 'locked') return matchesSearch && test.isLocked;
    if (archiveFilter === 'free') return matchesSearch && !test.isLocked;
    return matchesSearch;
  });

  // --- 1. Passcode Gate Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/80 shadow-xl space-y-6 relative overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0b2860] via-blue-700 to-[#df5647] absolute top-0 left-0" />

          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#0b2860] text-white flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-7 h-7 text-[#df5647]" />
            </div>
            <h1 className="text-xl font-extrabold text-[#0b2860]">IELTS Academy BUBT</h1>
            <p className="text-xs text-slate-600 font-semibold">
              Faculty Evaluation &amp; Office TRF Collection Hub
            </p>
            <p className="text-[11px] text-slate-500">
              BUBT TAFE Office &middot; Room 307, Building 01
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] focus:bg-white text-slate-900 font-mono"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
              {authError && (
                <p className="text-xs font-semibold text-red-600 mt-1.5">
                  Invalid password. Please verify your credentials and try again.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin Panel</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link href="/ielts-portal" className="flex items-center gap-1.5 text-slate-600 hover:text-[#0b2860] font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Student Landing Portal</span>
            </Link>
            <span className="text-[11px] font-mono text-slate-400">v2.4 Production</span>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. Authenticated Admin Dashboard (Unified Enterprise Architecture) ---
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* â”€â”€ 1. Top Enterprise Header Bar â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl lg:max-w-none mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Toggle & Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-slate-200"
              aria-label="Toggle admin navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/ielts-portal" className="flex items-center gap-2 min-w-0 group" title="Return to Student Portal">
              <span className="w-8 h-8 rounded-xl bg-[#0b2860] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                TRF
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm sm:text-base text-[#0b2860] tracking-tight">IELTS Academy</span>
                  <span className="font-extrabold text-sm sm:text-base text-[#df5647]">BUBT</span>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    Room 307
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium truncate hidden md:block">
                  Evaluation, Score Moderation &amp; TRF Dispatch Center
                </p>
              </div>
            </Link>
          </div>

          {/* Right: Live Roster Pill, Portal Link & Logout */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live System</span>
            </div>

            <Link
              href="/ielts-portal"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span>Public Portal</span>
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-red-600 text-xs font-bold transition-colors"
              title="Lock Admin Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Lock Session</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer Dropdown */}
        {isMobileNavOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4 shadow-lg animate-in slide-in-from-top duration-200">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold">
              <button
                onClick={() => {
                  setAdminSection('dashboard');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'dashboard' ? 'bg-[#0b2860] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              <button
                onClick={() => {
                  setAdminSection('archive');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'archive' ? 'bg-[#0b2860] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Cambridge ({mockTests.length})</span>
              </button>
              <button
                onClick={() => {
                  setAdminSection('candidates');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'candidates' ? 'bg-[#0b2860] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Dossiers ({candidates.length})</span>
              </button>
              <button
                onClick={() => {
                  setAdminSection('speaking');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'speaking' ? 'bg-[#df5647] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>Speaking Lab ({pendingSpeakingAttempts.length})</span>
              </button>
              <button
                onClick={() => {
                  setAdminSection('builder');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'builder' ? 'bg-[#0b2860] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Exam Builder</span>
              </button>
              <button
                onClick={() => {
                  setAdminSection('settings');
                  setIsMobileNavOpen(false);
                }}
                className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-1 ${
                  adminSection === 'settings' ? 'bg-[#0b2860] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-xs font-bold">
              <button
                onClick={() => {
                  generateBatchSummaryPdf(candidates, attempts);
                  setIsMobileNavOpen(false);
                }}
                className="flex-1 py-2 px-2.5 rounded-xl bg-[#df5647] text-white flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Batch PDF</span>
              </button>
              <button
                onClick={() => {
                  exportBatchSummaryCsv(candidates, attempts);
                  setIsMobileNavOpen(false);
                }}
                className="flex-1 py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* â”€â”€ 2. Unified Enterprise Workspace â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="flex flex-1 min-w-0">
        {/* Unified Left Sidebar (lg:flex, 270px) */}
        <aside className="hidden lg:flex w-64 lg:w-72 bg-white border-r border-slate-200/80 flex-col justify-between p-4 shrink-0 space-y-6">
          <div className="space-y-6">
            {/* Nav Switcher */}
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-2 mb-2">
                Administration Modules
              </span>
              <nav className="space-y-1.5">
                <button
                  onClick={() => setAdminSection('dashboard')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'dashboard'
                      ? 'bg-[#0b2860] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BarChart3 className="w-4 h-4" />
                    <span>Executive Dashboard</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      adminSection === 'dashboard' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Live
                  </span>
                </button>

                <button
                  onClick={() => setAdminSection('archive')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'archive'
                      ? 'bg-[#0b2860] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-4 h-4" />
                    <span>Cambridge Archive</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      adminSection === 'archive' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {mockTests.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminSection('candidates')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'candidates'
                      ? 'bg-[#0b2860] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4" />
                    <span>Candidate Dossiers</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      adminSection === 'candidates' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {candidates.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminSection('speaking')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'speaking'
                      ? 'bg-[#df5647] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Mic className="w-4 h-4" />
                    <span>Speaking Evaluation Lab</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      adminSection === 'speaking'
                        ? 'bg-white/20 text-white'
                        : pendingSpeakingAttempts.length > 0
                        ? 'bg-amber-100 text-amber-800 font-bold'
                        : 'bg-red-50 text-[#df5647]'
                    }`}
                  >
                    {pendingSpeakingAttempts.length}
                  </span>
                </button>

                <button
                  onClick={() => setAdminSection('builder')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'builder'
                      ? 'bg-[#0b2860] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4" />
                    <span>Mock Test Builder</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      adminSection === 'builder' ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    + Add
                  </span>
                </button>

                <button
                  onClick={() => setAdminSection('settings')}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    adminSection === 'settings'
                      ? 'bg-[#0b2860] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4" />
                    <span>Settings &amp; Database</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      adminSection === 'settings' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    v2.4
                  </span>
                </button>
              </nav>
            </div>

            {/* Official Batch Exports */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-2 mb-1">
                Official Exports
              </span>
              <button
                onClick={() => generateBatchSummaryPdf(candidates, attempts)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-[#df5647] hover:bg-[#c94537] text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-98"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Master Batch PDF</span>
              </button>

              <button
                onClick={() => exportBatchSummaryCsv(candidates, attempts)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl transition-all"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export Summary CSV</span>
              </button>
            </div>
          </div>

          {/* Bottom Room 307 Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#0b2860]">
              <Building2 className="w-4 h-4 text-[#df5647]" />
              <span>Room 307 Protocol</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Official physical TRFs are distributed exclusively at Room 307, Bldg 01 upon student ID slip verification.
            </p>
            <div className="pt-1.5 border-t border-slate-200/80 text-[10px] text-slate-400">
              Developed by <strong className="text-slate-700">Masruf Rahman</strong>
            </div>
          </div>
        </aside>

        {/* Main Work Area (`flex-1 min-w-0`) */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 0: EXECUTIVE DASHBOARD
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Page Title & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0b2860] tracking-tight">
                    Academy Intelligence &amp; Overview
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Live operational metrics for candidates, website visits, mock exams, and Room 307 TRF distribution.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAdminSection('speaking')}
                    className="flex items-center gap-1.5 px-3 py-2 bg-[#df5647] hover:bg-[#c94537] text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Review Speaking ({pendingSpeakingAttempts.length})</span>
                  </button>
                  <button
                    onClick={() => setAdminSection('builder')}
                    className="flex items-center gap-1.5 px-3 py-2 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add New Test</span>
                  </button>
                </div>
              </div>

              {/* 4 Primary Top Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* 1. Students Registered */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Students Registered
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0b2860] flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#0b2860] font-mono">{candidates.length}</div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 font-medium">BUBT Academy Roster</span>
                    <button
                      onClick={() => setAdminSection('candidates')}
                      className="text-blue-600 hover:text-blue-800 font-bold"
                    >
                      View &rarr;
                    </button>
                  </div>
                </div>

                {/* 2. Total Website Visits */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Website Visits
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-purple-900 font-mono">
                    {visitCount.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 font-medium">Unique Traffic Impressions</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                    </span>
                  </div>
                </div>

                {/* 3. Total Tests Taken */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Total Tests Taken
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">{attempts.length}</div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 font-medium">Full Mocks &amp; Modular</span>
                    <span className="font-mono text-slate-700 font-bold">Avg {avgOverall}</span>
                  </div>
                </div>

                {/* 4. Pending Speaking Reviews */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Pending Speaking
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-red-50 text-[#df5647] flex items-center justify-center">
                      <Mic className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#df5647] font-mono">
                    {pendingSpeakingAttempts.length}
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 font-medium">Human Examiner Needed</span>
                    <button
                      onClick={() => setAdminSection('speaking')}
                      className="text-[#df5647] hover:underline font-bold"
                    >
                      Grade Now &rarr;
                    </button>
                  </div>
                </div>
              </div>

              {/* Secondary Operational Cards: Cambridge Distribution & Room 307 Protocol */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Cambridge Mock Test Bank Distribution */}
                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#0b2860] text-amber-300 flex items-center justify-center font-bold">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Cambridge Mock Test Bank</h3>
                        <p className="text-[11px] text-slate-500">
                          33 Authentic IELTS Exams (Cambridge 18 to 21)
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setAdminSection('archive')}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0b2860] hover:bg-slate-50"
                    >
                      Manage Bank &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center pt-2">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Total Bank</span>
                      <strong className="text-lg font-black text-[#0b2860] font-mono">{mockTests.length}</strong>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 block mb-0.5">Free Practice</span>
                      <strong className="text-lg font-black text-emerald-700 font-mono">{freeMockCount}</strong>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100">
                      <span className="text-[10px] uppercase font-bold text-amber-700 block mb-0.5">Locked Mocks</span>
                      <strong className="text-lg font-black text-amber-800 font-mono">{lockedMockCount}</strong>
                    </div>
                  </div>

                  {/* Institutional Mock Passcode Quick View */}
                  <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/90 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="text-slate-700">Exam Passcode: <strong className="font-mono text-[#0b2860] font-bold">{unlockCode}</strong></span>
                    </div>
                    <button
                      onClick={() => setAdminSection('archive')}
                      className="text-xs font-bold text-[#df5647] hover:underline shrink-0"
                    >
                      Change Key &rarr;
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Locked institutional mocks conceal all online test scores from students. Candidate answers are sealed into this Admin Desk and candidates collect signed physical TRFs from Room 307.
                  </p>
                </div>

                {/* Room 307 TRF Operation Summary */}
                <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#df5647] text-white flex items-center justify-center font-bold">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Room 307 TRF Dispatch Desk</h3>
                        <p className="text-[11px] text-slate-500">
                          Building 01, Level 03 Â· Desk Hours: Sunâ€“Thu, 9 AM â€“ 5 PM
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Ready for Collection</span>
                      <strong className="text-lg font-black text-emerald-700 font-mono">{evaluatedCandidatesCount}</strong>
                      <span className="text-[10px] text-slate-400 block">Signed TRFs</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Under Review</span>
                      <strong className="text-lg font-black text-amber-700 font-mono">{pendingCandidatesCount}</strong>
                      <span className="text-[10px] text-slate-400 block">Awaiting examiner</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-500">Print master roster for the desk:</span>
                    <button
                      onClick={() => generateBatchSummaryPdf(candidates, attempts)}
                      className="text-xs font-bold text-[#df5647] hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Dispatch List</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Test Attempts Table */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">Recent Test Submissions</h3>
                    <p className="text-xs text-slate-500">Latest examination attempts logged into the portal</p>
                  </div>
                  <button
                    onClick={() => setAdminSection('candidates')}
                    className="text-xs font-bold text-[#0b2860] hover:underline"
                  >
                    View All Dossiers &rarr;
                  </button>
                </div>

                {attempts.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    No attempts logged yet. Candidates who complete mock tests will appear here.
                  </div>
                ) : (
                  <>
                    {/* Desktop Table (hidden on mobile) */}
                    <div className="hidden lg:block overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3 px-4">Candidate</th>
                            <th className="py-3 px-4">Test Title</th>
                            <th className="py-3 px-3 text-center">Tier</th>
                            <th className="py-3 px-3 text-center">L</th>
                            <th className="py-3 px-3 text-center">R</th>
                            <th className="py-3 px-3 text-center">W</th>
                            <th className="py-3 px-3 text-center">S</th>
                            <th className="py-3 px-3 text-center">Overall</th>
                            <th className="py-3 px-4 text-center">Status</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {attempts.slice(0, 8).map((attempt) => {
                            const cand = candidates.find((c) => c.id === attempt.candidateId);
                            const isSpeakingPending =
                              attempt.status === 'pending' ||
                              !attempt.scores.speaking.bandScore ||
                              attempt.scores.speaking.bandScore === 0;

                            return (
                              <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                                <td className="py-3 px-4">
                                  <div className="font-bold text-slate-900">{cand?.name || attempt.candidateId}</div>
                                  <div className="text-[10px] text-slate-400 font-mono">{attempt.candidateId}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-700 max-w-xs truncate">
                                    {attempt.testTitle || attempt.testId}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {new Date(attempt.completedAt || attempt.startedAt).toLocaleDateString()}
                                  </div>
                                </td>
                                <td className="py-3 px-3 text-center">
                                  {attempt.isLockedMock ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                      ðŸ”’ Institutional
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                      Free
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                                  {attempt.scores.listening.bandScore.toFixed(1)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                                  {attempt.scores.reading.bandScore.toFixed(1)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                                  {attempt.scores.writing.bandScore.toFixed(1)}
                                </td>
                                <td className="py-3 px-3 text-center font-mono font-bold">
                                  {attempt.scores.speaking.bandScore > 0 ? (
                                    <span className="text-slate-800">{attempt.scores.speaking.bandScore.toFixed(1)}</span>
                                  ) : (
                                    <span className="text-amber-600 font-semibold text-[10px]">Pending</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center font-mono font-black text-[#0b2860]">
                                  {attempt.overallBandScore > 0 ? attempt.overallBandScore.toFixed(1) : 'â€”'}
                                </td>
                                <td className="py-3 px-4 text-center">
                                  {isSpeakingPending ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                      <Clock className="w-3 h-3 text-amber-600" /> Speaking Review
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Complete
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {isSpeakingPending ? (
                                      <button
                                        onClick={() => setAdminSection('speaking')}
                                        className="px-2.5 py-1 rounded-lg bg-[#df5647] hover:bg-[#c94537] text-white text-[11px] font-bold shadow-2xs"
                                      >
                                        Grade Speaking
                                      </button>
                                    ) : (
                                      cand && (
                                        <button
                                          onClick={() => generateCandidateTRFPdf(cand, attempt)}
                                          className="px-2.5 py-1 rounded-lg bg-[#0b2860] hover:bg-blue-900 text-white text-[11px] font-bold shadow-2xs"
                                          title="Download TRF"
                                        >
                                          TRF
                                        </button>
                                      )
                                    )}
                                    <button
                                      onClick={() => handleOpenEvaluation(attempt)}
                                      className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                                      title="Edit Rubric"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Submissions Card List (lg:hidden) */}
                    <div className="lg:hidden divide-y divide-slate-100 p-3 space-y-3">
                      {attempts.slice(0, 8).map((attempt) => {
                        const cand = candidates.find((c) => c.id === attempt.candidateId);
                        const isSpeakingPending =
                          attempt.status === 'pending' ||
                          !attempt.scores.speaking.bandScore ||
                          attempt.scores.speaking.bandScore === 0;

                        return (
                          <div key={attempt.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-bold text-slate-900 text-xs">{cand?.name || attempt.candidateId}</div>
                                <div className="text-[10px] text-slate-500 font-medium truncate max-w-[200px]">
                                  {attempt.testTitle || attempt.testId}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                {attempt.isLockedMock ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                    ðŸ”’ Institutional
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                    Free
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* 5 Score boxes */}
                            <div className="grid grid-cols-5 gap-1 text-center p-2 bg-white rounded-xl border border-slate-100">
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block uppercase">L</span>
                                <strong className="text-xs font-mono font-bold text-slate-800">
                                  {attempt.scores.listening.bandScore.toFixed(1)}
                                </strong>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block uppercase">R</span>
                                <strong className="text-xs font-mono font-bold text-slate-800">
                                  {attempt.scores.reading.bandScore.toFixed(1)}
                                </strong>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block uppercase">W</span>
                                <strong className="text-xs font-mono font-bold text-slate-800">
                                  {attempt.scores.writing.bandScore.toFixed(1)}
                                </strong>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block uppercase">S</span>
                                <strong className="text-xs font-mono font-bold">
                                  {attempt.scores.speaking.bandScore > 0 ? (
                                    <span className="text-slate-800">{attempt.scores.speaking.bandScore.toFixed(1)}</span>
                                  ) : (
                                    <span className="text-amber-600 text-[10px]">Pending</span>
                                  )}
                                </strong>
                              </div>
                              <div className="bg-blue-50 rounded-lg border border-blue-100">
                                <span className="text-[9px] font-black text-[#df5647] block uppercase">Band</span>
                                <strong className="text-xs font-black text-[#0b2860] font-mono">
                                  {attempt.overallBandScore > 0 ? attempt.overallBandScore.toFixed(1) : 'â€”'}
                                </strong>
                              </div>
                            </div>

                            {/* Bottom status & actions */}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 gap-2">
                              <div>
                                {isSpeakingPending ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                    <Clock className="w-3 h-3 text-amber-600" /> Review Needed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Ready 307
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {isSpeakingPending ? (
                                  <button
                                    onClick={() => setAdminSection('speaking')}
                                    className="px-2.5 py-1 rounded-lg bg-[#df5647] text-white text-[11px] font-bold shadow-2xs"
                                  >
                                    Grade
                                  </button>
                                ) : (
                                  cand && (
                                    <button
                                      onClick={() => generateCandidateTRFPdf(cand, attempt)}
                                      className="px-2.5 py-1 rounded-lg bg-[#0b2860] text-white text-[11px] font-bold shadow-2xs"
                                    >
                                      TRF
                                    </button>
                                  )
                                )}
                                <button
                                  onClick={() => handleOpenEvaluation(attempt)}
                                  className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 1: CAMBRIDGE ARCHIVE & ACCESS CONTROL
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'archive' && (
            <div className="space-y-6">
              {/* Page Title & Add New Test */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0b2860] tracking-tight">
                    Cambridge Official Test Archive
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Catalog of 33 Authentic Cambridge Tests (Vols 18â€“21). 1-Click toggle between Open Practice and Locked Institutional Mock.
                  </p>
                </div>
                <button
                  onClick={() => setAdminSection('builder')}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-md transition-all self-start sm:self-auto"
                >
                  <PlusCircle className="w-4 h-4 text-amber-300" />
                  <span>+ Add New Test</span>
                </button>
              </div>

              {/* Institutional Mock Access Security Passcode Banner */}
              <div className="bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">Institutional Mock Access Passcode</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Active Key
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Candidates taking locked institutional mock exams must enter this passcode to unlock their test session.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
                  {isEditingCode ? (
                    <form onSubmit={handleUpdateUnlockCode} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        required
                        autoFocus
                        value={newCodeInput}
                        onChange={(e) => setNewCodeInput(e.target.value.toUpperCase())}
                        placeholder="Enter new access passcode"
                        className="px-3 py-1.5 bg-white border-2 border-amber-500 rounded-xl text-xs font-mono font-bold text-slate-900 uppercase w-32 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingCode(false)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 shadow-2xs font-mono font-black text-sm text-[#0b2860] tracking-wider">
                        {unlockCode}
                      </div>
                      <button
                        onClick={handleCopyCode}
                        className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1"
                        title="Copy Passcode"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                        <span className="hidden sm:inline">{copiedCode ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        onClick={() => {
                          setNewCodeInput(unlockCode);
                          setIsEditingCode(true);
                        }}
                        className="px-3 py-1.5 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                      >
                        Change Code
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {codeNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{codeNotice}</span>
                </div>
              )}

              {/* Filters & Search Bar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search by test title, volume (e.g. Cambridge 21), or description..."
                    value={archiveSearch}
                    onChange={(e) => setArchiveSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] text-slate-900"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
                  <button
                    onClick={() => setArchiveFilter('all')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      archiveFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    All ({mockTests.length})
                  </button>
                  <button
                    onClick={() => setArchiveFilter('locked')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      archiveFilter === 'locked' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Locked Mocks ({lockedMockCount})
                  </button>
                  <button
                    onClick={() => setArchiveFilter('free')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      archiveFilter === 'free' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Open Practice ({freeMockCount})
                  </button>
                </div>
              </div>

              {/* Grid of Tests */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredArchiveTests.map((test) => {
                  const isLocked = !!test.isLocked;

                  return (
                    <div
                      key={test.id}
                      className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 ${
                        isLocked
                          ? 'border-amber-200 shadow-xs'
                          : 'border-slate-200/80 shadow-xs'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0b2860]/10 text-[#0b2860] border border-[#0b2860]/20">
                            Cambridge Official
                          </span>
                          {isLocked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <Lock className="w-3 h-3 text-amber-600" />
                              <span>Institutional Mock</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Open Practice (Free)</span>
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm leading-snug">{test.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                            {test.description || 'Full 4-module authentic Cambridge English examination standard.'}
                          </p>
                        </div>

                        {/* Modules Pill Row */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono font-semibold text-slate-600">
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md">L: 40 Qs</span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md">R: 40 Qs</span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md">W: 2 Tasks</span>
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md">S: 3 Parts</span>
                        </div>
                      </div>

                      {/* Bottom Toggle Bar */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="text-[10px] text-slate-400">
                          {isLocked ? (
                            <span className="text-amber-700 font-semibold">Results sealed for Room 307</span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">Automated score on finish</span>
                          )}
                        </div>

                        <button
                          onClick={() => handleToggleLock(test.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            isLocked
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Unlock className="w-3.5 h-3.5 text-amber-700" />
                              <span>Unlock Test</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5 text-slate-600" />
                              <span>Lock for Mock</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 2: CANDIDATE DOSSIERS (Master Table & TRFs)
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'candidates' && (
            <div className="space-y-6">
              {/* Page Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0b2860] tracking-tight">
                    Candidate Examination Dossiers
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Faculty moderation, certified scoring, and official Test Report Form (TRF) print dispatch for Room 307.
                  </p>
                </div>
              </div>

              {/* KPI Summary Cards Grid (4 uniform cards) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Total Candidates
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-[#0b2860] font-mono">{totalCount}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">In Academy Roster</span>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    TRF Ready (Room 307)
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">{evaluatedCandidatesCount}</div>
                  <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Official Handover</span>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Avg Overall Band
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-[#df5647] font-mono">{avgOverall}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">Cambridge scale</span>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    High Scorers (7.0+)
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-[#0b2860] font-mono">{highScorersCount}</div>
                  <span className="text-[11px] text-slate-400 mt-1 block">C1 / C2 Level</span>
                </div>
              </div>

              {/* Master Candidates Table & Filter Container */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                {/* Search & Status Filters Bar */}
                <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                  <div className="relative w-full lg:w-96">
                    <input
                      type="text"
                      placeholder="Search candidate name, ID, or university..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] text-slate-900"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl overflow-x-auto no-scrollbar">
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        statusFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      All ({candidates.length})
                    </button>
                    <button
                      onClick={() => setStatusFilter('evaluated')}
                      className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        statusFilter === 'evaluated' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Ready at 307 ({evaluatedCandidatesCount})
                    </button>
                    <button
                      onClick={() => setStatusFilter('pending')}
                      className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        statusFilter === 'pending' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Under Review ({pendingCandidatesCount})
                    </button>
                    <button
                      onClick={() => setStatusFilter('high')}
                      className={`shrink-0 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        statusFilter === 'high' ? 'bg-white text-red-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      7.0+ High ({highScorersCount})
                    </button>
                  </div>
                </div>

                {/* Desktop Candidates Table (lg:block) */}
                <div className="hidden lg:block overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                        <th className="py-3.5 px-4 whitespace-nowrap w-36">Candidate ID</th>
                        <th className="py-3.5 px-4 min-w-[200px]">Candidate &amp; University</th>
                        <th className="py-3.5 px-3 text-center whitespace-nowrap w-14">L</th>
                        <th className="py-3.5 px-3 text-center whitespace-nowrap w-14">R</th>
                        <th className="py-3.5 px-3 text-center whitespace-nowrap w-14">W</th>
                        <th className="py-3.5 px-3 text-center whitespace-nowrap w-14">S</th>
                        <th className="py-3.5 px-4 text-center whitespace-nowrap w-24">Overall</th>
                        <th className="py-3.5 px-4 text-center whitespace-nowrap w-44">Office Status</th>
                        <th className="py-3.5 px-4 text-right whitespace-nowrap sticky right-0 bg-slate-50 border-l border-slate-200 z-10 shadow-[-6px_0_10px_rgba(0,0,0,0.03)] w-48">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredCandidates.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-14 px-4 text-center">
                            <div className="max-w-md mx-auto space-y-4">
                              <div className="w-16 h-16 mx-auto rounded-3xl bg-blue-50 border border-blue-200 text-[#0b2860] flex items-center justify-center shadow-xs">
                                <User className="w-8 h-8 text-[#0b2860]" />
                              </div>
                              <div>
                                <h4 className="text-base font-black text-slate-900">
                                  {candidates.length === 0 ? 'Candidate Roster is Empty' : 'No Matching Candidates'}
                                </h4>
                                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                                  {candidates.length === 0
                                    ? 'No candidates are registered in the portal yet. Load sample Cambridge candidate dossiers with audio recordings for instant review.'
                                    : 'Try adjusting your search keywords or switching back to the "All Candidates" filter.'}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                                {candidates.length === 0 ? (
                                  <button
                                    onClick={handleLoadDemoData}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0b2860] hover:bg-blue-900 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
                                  >
                                    <Sparkles className="w-4 h-4 text-amber-300" />
                                    <span>Load Sample Students &amp; Audio</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setSearchTerm('');
                                      setStatusFilter('all');
                                    }}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                                  >
                                    Clear Filters &amp; Search
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredCandidates.map((candidate) => {
                          const attempt = attempts.find((a) => a.candidateId === candidate.id);
                          const hasScore = attempt && attempt.overallBandScore > 0;

                          return (
                            <tr key={candidate.id} className="hover:bg-slate-50 transition-colors">
                              {/* Candidate ID */}
                              <td className="py-3.5 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span>{candidate.id}</span>
                                </div>
                              </td>

                              {/* Candidate & University */}
                              <td className="py-3.5 px-4">
                                <div className="font-extrabold text-slate-900 text-xs">{candidate.name}</div>
                                <div className="text-[11px] text-slate-500 truncate max-w-xs">{candidate.university}</div>
                              </td>

                              {/* L, R, W, S Sub-scores */}
                              <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-800">
                                {hasScore ? attempt.scores.listening.bandScore.toFixed(1) : '-'}
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-800">
                                {hasScore ? attempt.scores.reading.bandScore.toFixed(1) : '-'}
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-800">
                                {hasScore ? attempt.scores.writing.bandScore.toFixed(1) : '-'}
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-800">
                                {hasScore ? attempt.scores.speaking.bandScore.toFixed(1) : '-'}
                              </td>

                              {/* Overall Band */}
                              <td className="py-3.5 px-4 text-center">
                                {hasScore ? (
                                  <span className="font-black text-sm text-[#0b2860] font-mono bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                                    {attempt.overallBandScore.toFixed(1)}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 font-mono">â€”</span>
                                )}
                              </td>

                              {/* Office Status */}
                              <td className="py-3.5 px-4 text-center">
                                {hasScore ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Ready at Room 307</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                                    <span>Under Review</span>
                                  </span>
                                )}
                              </td>

                              {/* Actions */}
                              <td className="py-3.5 px-4 text-right whitespace-nowrap sticky right-0 bg-white group-hover:bg-slate-50 border-l border-slate-100 z-10 shadow-[-6px_0_10px_rgba(0,0,0,0.03)]">
                                <div className="flex items-center justify-end gap-1.5">
                                  {hasScore && (
                                    <button
                                      onClick={() => generateCandidateTRFPdf(candidate, attempt)}
                                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#df5647] hover:bg-[#c94537] text-white text-[11px] font-bold shadow-2xs transition-all active:scale-95"
                                      title="Download Official TRF PDF"
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>TRF</span>
                                    </button>
                                  )}

                                  {attempt && (
                                    <button
                                      onClick={() => handleOpenEvaluation(attempt)}
                                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0b2860] hover:bg-blue-900 text-white text-[11px] font-bold shadow-2xs transition-all active:scale-95"
                                      title="Grade &amp; Faculty Evaluation"
                                    >
                                      <Edit3 className="w-3 h-3 text-amber-300" />
                                      <span>Grade</span>
                                    </button>
                                  )}

                                  <button
                                    onClick={() => handleDeleteCandidate(candidate.id)}
                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors"
                                    title="Delete Candidate"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Candidates List (< lg) */}
                <div className="lg:hidden divide-y divide-slate-100 p-3 space-y-3">
                  {filteredCandidates.map((candidate) => {
                    const attempt = attempts.find((a) => a.candidateId === candidate.id);
                    const hasScore = attempt && attempt.overallBandScore > 0;

                    return (
                      <div key={candidate.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-extrabold text-slate-900 text-sm">{candidate.name}</div>
                            <div className="text-[11px] text-slate-500">{candidate.university}</div>
                          </div>
                          <span className="font-mono text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                            {candidate.id}
                          </span>
                        </div>

                        {/* Scores */}
                        <div className="grid grid-cols-5 gap-1.5 text-center p-2 bg-white rounded-xl border border-slate-100">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">L</span>
                            <strong className="text-xs font-mono font-bold text-slate-800">
                              {hasScore ? attempt.scores.listening.bandScore.toFixed(1) : '-'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">R</span>
                            <strong className="text-xs font-mono font-bold text-slate-800">
                              {hasScore ? attempt.scores.reading.bandScore.toFixed(1) : '-'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">W</span>
                            <strong className="text-xs font-mono font-bold text-slate-800">
                              {hasScore ? attempt.scores.writing.bandScore.toFixed(1) : '-'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">S</span>
                            <strong className="text-xs font-mono font-bold text-slate-800">
                              {hasScore ? attempt.scores.speaking.bandScore.toFixed(1) : '-'}
                            </strong>
                          </div>
                          <div className="bg-slate-50 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[9px] font-black text-[#df5647] block uppercase">Band</span>
                            <strong className="text-xs font-black text-[#0b2860] font-mono">
                              {hasScore ? attempt.overallBandScore.toFixed(1) : 'â€”'}
                            </strong>
                          </div>
                        </div>

                        {/* Status & Actions */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100 gap-2">
                          <div>
                            {hasScore ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Ready Room 307
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                <Clock className="w-3 h-3 text-amber-600" /> Under Review
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {hasScore && (
                              <button
                                onClick={() => generateCandidateTRFPdf(candidate, attempt)}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#df5647] text-white text-[11px] font-bold"
                              >
                                <Download className="w-3 h-3" />
                                <span>TRF</span>
                              </button>
                            )}

                            {attempt && (
                              <button
                                onClick={() => handleOpenEvaluation(attempt)}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0b2860] text-white text-[11px] font-bold"
                              >
                                <Edit3 className="w-3 h-3 text-amber-300" />
                                <span>Grade</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteCandidate(candidate.id)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 3: SPEAKING EVALUATION LAB
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'speaking' && (
            <SpeakingEvaluationLab
              candidates={candidates}
              attempts={attempts}
              onDataUpdated={loadData}
            />
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 4: MOCK TEST QUESTION BUILDER
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'builder' && (
            <MockTestBuilder onTestPublished={loadData} />
          )}

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              TAB 5: SETTINGS & DATABASE MAINTENANCE
             â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {adminSection === 'settings' && (
            <div className="space-y-6">
              {/* Page Title */}
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0b2860] tracking-tight">
                  System Diagnostics &amp; Database Maintenance
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Configure assessment parameters, manage database records, and verify institutional system status.
                </p>
              </div>

              {/* Grid: System Info & Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Institutional Information */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#0b2860] text-amber-300 flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-sm">IELTS Academy BUBT</h3>
                      <p className="text-xs text-slate-500">Official Language Assessment Center</p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-500">Institutional Office</span>
                      <strong className="text-slate-800">Room 307, Building 01, BUBT Permanent Campus</strong>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-500">Scoring Engine</span>
                      <strong className="text-slate-800">Cambridge IELTS 9-Band Rubric (CEFR C2 to B1)</strong>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-500">Engine Version</span>
                      <strong className="text-slate-800 font-mono">v2.4 Enterprise Release</strong>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-500">Lead System Architect</span>
                      <strong className="text-slate-800">Masruf Rahman (masrufrahman.info)</strong>
                    </div>
                  </div>
                </div>

                {/* Master Reports & Backup */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#df5647] text-white flex items-center justify-center font-bold">
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-sm">Official Master Roster Exports</h3>
                      <p className="text-xs text-slate-500">Direct export for faculty audit &amp; university archival</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Generate the unified executive PDF report containing all registered candidate scores, CEFR bands, and Room 307 handover status, or export raw CSV data.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      onClick={() => generateBatchSummaryPdf(candidates, attempts)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-[#df5647] hover:bg-[#c94537] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Master PDF</span>
                    </button>
                    <button
                      onClick={() => exportBatchSummaryCsv(candidates, attempts)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold rounded-xl transition-all"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      <span>Export Master CSV</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Institutional Examination Passcode Configuration */}
              <div className="bg-white p-6 rounded-3xl border border-amber-200/90 shadow-xs space-y-4 bg-gradient-to-r from-amber-50/40 via-white to-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-700 flex items-center justify-center font-bold">
                      <KeyRound className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-sm">Institutional Exam Unlock Passcode</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          Active Gate Key
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Candidates taking locked institutional mock exams must enter this code or receive authorization from Room 307.
                      </p>
                    </div>
                  </div>

                  <div>
                    {isEditingCode ? (
                      <form onSubmit={handleUpdateUnlockCode} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newCodeInput}
                          onChange={(e) => setNewCodeInput(e.target.value.toUpperCase())}
                          placeholder="Enter new access passcode"
                          className="px-3 py-1.5 rounded-xl border border-amber-400 bg-white font-mono font-bold text-xs text-slate-900 uppercase focus:outline-hidden focus:ring-2 focus:ring-amber-500 w-36"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingCode(false)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 shadow-2xs font-mono font-black text-sm text-[#0b2860] tracking-wider">
                          {unlockCode}
                        </div>
                        <button
                          onClick={handleCopyCode}
                          className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1"
                          title="Copy Passcode"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                          <span className="hidden sm:inline">{copiedCode ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setNewCodeInput(unlockCode);
                            setIsEditingCode(true);
                          }}
                          className="px-3 py-1.5 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                        >
                          Change Passcode
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {codeNotice && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{codeNotice}</span>
                  </div>
                )}
              </div>

              {/* Database Operations Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold border border-amber-200">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">Database Control &amp; Demo Provisioning</h3>
                    <p className="text-xs text-slate-500">Seed sample records or purge candidate database for live exams</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-3">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">Load Sample Cambridge Demo Records</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Populate 8 realistic student candidates with essays, mock attempts, and authentic voice recordings for examiner evaluation practice.
                      </p>
                    </div>
                    <button
                      onClick={handleLoadDemoData}
                      className="w-full py-2.5 px-4 bg-[#0b2860] hover:bg-blue-900 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Seed Demo Candidates</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-red-50/50 border border-red-100 space-y-3">
                    <div>
                      <h4 className="font-bold text-red-900 text-xs">Reset All Candidate &amp; Attempt Records</h4>
                      <p className="text-[11px] text-red-600 mt-0.5">
                        Purge all candidate profiles and test submissions to start a fresh examination session. Test bank questions are preserved.
                      </p>
                    </div>
                    <button
                      onClick={handleClearDatabase}
                      className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset Database</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* â”€â”€ 3. Evaluation & Grading Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0b2860] text-white flex items-center justify-center font-bold">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Faculty Evaluation &amp; Scoring Panel</h3>
                  <p className="text-[11px] text-slate-500 font-mono">Attempt ID: {selectedAttempt.id}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedAttempt(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-800">
              {/* Listening & Reading Auto-scores */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Listening Module (Auto-Graded)</span>
                  <div className="text-lg font-black text-[#0b2860] font-mono">
                    Band {selectedAttempt.scores.listening.bandScore.toFixed(1)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({selectedAttempt.scores.listening.rawScore}/40 raw)
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Reading Module (Auto-Graded)</span>
                  <div className="text-lg font-black text-[#0b2860] font-mono">
                    Band {selectedAttempt.scores.reading.bandScore.toFixed(1)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({selectedAttempt.scores.reading.rawScore}/40 raw)
                    </span>
                  </div>
                </div>
              </div>

              {/* Writing Evaluation */}
              <div className="space-y-3 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-[#df5647]" />
                    <h4 className="font-bold text-slate-900 text-sm">Writing Module Assessment</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-600">Assign Band:</span>
                    <select
                      value={editingWritingBand}
                      onChange={(e) => setEditingWritingBand(parseFloat(e.target.value))}
                      className="px-2.5 py-1 font-bold rounded-lg border border-slate-300 bg-white"
                    >
                      {[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((b) => (
                        <option key={b} value={b}>
                          Band {b.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl space-y-1 text-slate-600">
                  <div className="flex justify-between font-semibold">
                    <span>Task 1 Word Count: {selectedAttempt.scores.writing.task1WordCount} words</span>
                    <span>Task 2 Word Count: {selectedAttempt.scores.writing.task2WordCount} words</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Examiner Writing Feedback:</label>
                  <textarea
                    rows={2}
                    value={editingWritingFeedback}
                    onChange={(e) => setEditingWritingFeedback(e.target.value)}
                    placeholder="Enter rubric remarks on Task Achievement, Coherence, Lexical Resource..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860]"
                  />
                </div>
              </div>

              {/* Speaking Evaluation */}
              <div className="space-y-3 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#df5647]" />
                    <h4 className="font-bold text-slate-900 text-sm">Speaking Module Assessment</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-600">Assign Band:</span>
                    <select
                      value={editingSpeakingBand}
                      onChange={(e) => setEditingSpeakingBand(parseFloat(e.target.value))}
                      className="px-2.5 py-1 font-bold rounded-lg border border-slate-300 bg-white text-[#df5647]"
                    >
                      {[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((b) => (
                        <option key={b} value={b}>
                          Band {b.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sub criteria */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 font-semibold block">Fluency &amp; Coherence</span>
                    <strong className="text-slate-900 font-mono">{fcScore.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 font-semibold block">Lexical Resource</span>
                    <strong className="text-slate-900 font-mono">{lrScore.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 font-semibold block">Grammatical Range</span>
                    <strong className="text-slate-900 font-mono">{graScore.toFixed(1)}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 font-semibold block">Pronunciation</span>
                    <strong className="text-slate-900 font-mono">{prScore.toFixed(1)}</strong>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Examiner Speaking Remarks:</label>
                  <textarea
                    rows={2}
                    value={editingSpeakingFeedback}
                    onChange={(e) => setEditingSpeakingFeedback(e.target.value)}
                    placeholder="Enter comments on acoustic delivery, intonation, lexical range..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860]"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
              <button
                onClick={() => setSelectedAttempt(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEvaluation}
                className="px-5 py-2 bg-[#df5647] hover:bg-[#c94537] text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
              >
                Save &amp; Update Official TRF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-4 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        <p>IELTS Academy BUBT Staff Portal â€¢ Product of BUBT TAFE &amp; Developed by Masruf Rahman (masrufrahman.info)</p>
      </footer>
    </div>
  );
}
