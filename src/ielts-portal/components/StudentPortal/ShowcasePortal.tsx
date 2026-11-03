'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { SoffitCanvas } from '@/ielts-portal/components/Background/SoffitCanvas';
import { Candidate, MockTest, TestAttempt } from '@/ielts-portal/types';
import { INITIAL_MOCK_TESTS } from '@/ielts-portal/lib/mock-data';
import { getMockTests, getTestAttempts } from '@/ielts-portal/lib/storage';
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
  Award,
  Download,
} from 'lucide-react';

interface ShowcasePortalProps {
  currentCandidate: Candidate | null;
  onStartExam: (test: MockTest) => void;
  onOpenRegisterModal: () => void;
}

export const ShowcasePortal: React.FC<ShowcasePortalProps> = ({
  currentCandidate,
  onStartExam,
  onOpenRegisterModal,
}) => {
  const [mockTests, setMockTests] = useState<MockTest[]>(INITIAL_MOCK_TESTS);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isOfficeNoticeOpen, setIsOfficeNoticeOpen] = useState(false);
  const [isStatusCheckOpen, setIsStatusCheckOpen] = useState(false);
  const [statusCandidateId, setStatusCandidateId] = useState('');
  const [statusResult, setStatusResult] = useState<{
    found: boolean;
    candidate?: Candidate;
    attempt?: TestAttempt;
    message?: string;
  } | null>(null);

  useEffect(() => {
    setMockTests(getMockTests());
  }, []);

  // â•â• The Entry Spring Cascade â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  useEffect(() => {
    const STEP_MS = 45;
    const FROM_Y = 14;
    const TENSION = 220;
    const FRICTION = 26;
    const MASS = 1;
    const PRECISION = 0.01;
    const SUBSTEP = 1 / 240;

    const root = document.documentElement;
    root.classList.add('lk-js');
    root.classList.add('dark-theme');

    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-rise]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let generation = 0;

    const rest = (el: HTMLElement) => {
      el.style.transform = '';
      el.style.opacity = '1';
      el.style.willChange = '';
    };

    const rise = (el: HTMLElement, delayMs: number, gen: number) => {
      el.style.opacity = '0';
      el.style.transform = `translate3d(0,${FROM_Y}px,0)`;
      el.style.willChange = 'transform, opacity';

      if (reduced) {
        window.setTimeout(() => {
          if (gen === generation) rest(el);
        }, delayMs);
        return;
      }

      let x = FROM_Y;
      let v = 0;
      let last: number | null = null;

      const frame = (now: number) => {
        if (gen !== generation) return;
        if (last === null) last = now;

        const dt = Math.min((now - last) / 1000, 0.064);
        last = now;

        const steps = Math.max(1, Math.ceil(dt / SUBSTEP));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          const a = (-TENSION * x - FRICTION * v) / MASS;
          v += a * h;
          x += v * h;
        }

        const p = 1 - x / FROM_Y;
        el.style.transform = `translate3d(0,${x.toFixed(3)}px,0)`;
        el.style.opacity = String(Math.max(0, Math.min(1, p)));

        if (Math.abs(x) < PRECISION && Math.abs(v) < PRECISION) return rest(el);
        requestAnimationFrame(frame);
      };

      window.setTimeout(() => {
        if (gen === generation) requestAnimationFrame(frame);
      }, delayMs);
    };

    const play = () => {
      const gen = ++generation;
      nodes.forEach((el) => {
        const order = Number(el.dataset.rise) || 0;
        rise(el, order * STEP_MS, gen);
      });
    };

    play();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') play();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      root.classList.remove('dark-theme');
    };
  }, []);

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const token = statusCandidateId.trim().toUpperCase();
    if (!token) return;

    const allAttempts = getTestAttempts();
    const matched = allAttempts.find((a) => a.candidateId.toUpperCase() === token);

    if (matched) {
      setStatusResult({
        found: true,
        attempt: matched,
        message:
          matched.status === 'evaluated'
            ? 'Evaluation complete! Your official TRF Certificate has been processed and is ready for pickup at BUBT TAFE Office Room 307.'
            : 'Your test is currently under review by our academic faculty. Please collect your physical TRF from Room 307 once 24-48 hours have elapsed.',
      });
    } else {
      setStatusResult({
        found: false,
        message: `No active examination record found for token "${token}". Please verify your Candidate ID or register for an exam.`,
      });
    }
  };

  return (
    <div className="lk-stage">
      {/* â”€â”€ WebGL2 Animated Gradient Canvas Background â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="lk-bg" id="lkBg">
        <SoffitCanvas />
      </div>

      {/* â”€â”€ Showcase UI Composition Floating on Top â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="sc">
        {/* Nav Bar */}
        <header className="sc-nav" data-rise="0">
          <nav className="sc-navlinks">
            <span
              className="sc-pill"
              onClick={() => setIsCatalogModalOpen(true)}
              title="Browse Cambridge Mock Tests"
            >
              Practice Tests
            </span>
            <span
              className="sc-pill"
              onClick={() => setIsCatalogModalOpen(true)}
              title="Cambridge 4 to 21 Archive"
            >
              Cambridge Archive
            </span>
            <span
              className="sc-pill"
              onClick={() => setIsOfficeNoticeOpen(true)}
              title="Office Result Collection Policy"
            >
              Office Results
            </span>
          </nav>

          <span className="sc-brand">BUBT TAFE IELTS Academy</span>

          <span
            className="sc-pill sc-pill-dark"
            onClick={() => {
              if (currentCandidate) {
                setIsCatalogModalOpen(true);
              } else {
                onOpenRegisterModal();
              }
            }}
          >
            {currentCandidate ? `ID: ${currentCandidate.id}` : 'Official Testing Portal'}
            <svg
              className="sc-arrow"
              viewBox="0 0 20 14.7279"
              fill="none"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 6.36396C0.447715 6.36396 0 6.81168 0 7.36396C0 7.91625 0.447715 8.36396 1 8.36396V7.36396V6.36396ZM19.7071 8.07107C20.0976 7.68054 20.0976 7.04738 19.7071 6.65685L13.3431 0.292893C12.9526 -0.097631 12.3195 -0.097631 11.9289 0.292893C11.5384 0.683418 11.5384 1.31658 11.9289 1.70711L17.5858 7.36396L11.9289 13.0208C11.5384 13.4113 11.5384 14.0445 11.9289 14.435C12.3195 14.8256 12.9526 14.8256 13.3431 14.435L19.7071 8.07107ZM1 7.36396V8.36396H19V7.36396V6.36396H1V7.36396Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </header>

        {/* The Window Plate: lets the WebGL2 gradient shine through */}
        <div className="sc-plate">
          <h1 className="sc-wordmark" data-rise="1">
            <span>I</span>
            <span>E</span>
            <span>L</span>
            <span>T</span>
            <span>S</span>
          </h1>
        </div>

        {/* Bottom Row */}
        <div className="sc-bottom">
          <div className="sc-lead">
            <p className="sc-para" data-rise="2">
              Official computer-delivered IELTS simulation covering Cambridge 4â€“21. Take your complete exam under authentic exam conditions. In accordance with university protocol, results are sealed for faculty evaluation and collected in person at the BUBT TAFE Office.
            </p>
            <div className="sc-cta" data-rise="3">
              <button
                className="sc-btn sc-btn-solid"
                onClick={() => {
                  if (currentCandidate) {
                    setIsCatalogModalOpen(true);
                  } else {
                    onOpenRegisterModal();
                  }
                }}
              >
                {currentCandidate ? 'Launch Mock Exam' : 'Register for Exam'}
              </button>
              <Link className="sc-btn sc-btn-ghost" href="/ielts-portal/admin">
                Admin Evaluation
              </Link>
            </div>
          </div>

          <div className="sc-card sc-card-stat" data-rise="4">
            <p className="sc-cardtitle">Cambridge.Archive</p>
            <div className="sc-statblock">
              <p className="sc-figure">336</p>
              <p className="sc-statfoot">Official Mock Tests</p>
            </div>
          </div>

          <div className="sc-card sc-card-tags" data-rise="5">
            <p className="sc-cardtitle">
              Sealed faculty evaluation with in-person office TRF collection
            </p>
            <div className="sc-tags">
              <span className="sc-pill sc-pill-chip">Listening</span>
              <span className="sc-pill sc-pill-chip">Reading</span>
              <span className="sc-pill sc-pill-chip">Writing</span>
              <span className="sc-pill sc-pill-chip">Speaking</span>
              <span
                className="sc-pill sc-pill-chip"
                style={{ cursor: 'pointer', background: '#303030' }}
                onClick={() => setIsStatusCheckOpen(true)}
              >
                Check Result Status â†’
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* â”€â”€ Mock Test Catalog Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#171717] border border-[#2a2a2a] text-[#f2f2f2] w-full max-w-4xl max-h-[85vh] rounded-3xl p-6 sm:p-8 flex flex-col gap-6 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div>
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest block mb-1">
                  Cambridge University Press Archive
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Available Computer-Delivered Mock Tests
                </h2>
              </div>
              <button
                onClick={() => setIsCatalogModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#242424] hover:bg-[#333333] flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Test Selection Grid */}
            <div className="overflow-y-auto space-y-4 pr-1">
              {mockTests.map((test) => (
                <div
                  key={test.id}
                  className="p-5 rounded-2xl bg-[#202020] border border-[#2a2a2a] hover:border-blue-500/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                        {test.type.toUpperCase()}
                      </span>
                      <h3 className="font-bold text-base text-white">{test.title}</h3>
                    </div>
                    <p className="text-xs text-neutral-400 max-w-xl line-clamp-2">
                      {test.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-neutral-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Headphones className="w-3.5 h-3.5 text-blue-400" /> 40 Qs
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-teal-400" /> 3 Passages
                      </span>
                      <span className="flex items-center gap-1">
                        <PenTool className="w-3.5 h-3.5 text-amber-400" /> 2 Tasks
                      </span>
                      <span className="flex items-center gap-1">
                        <Mic className="w-3.5 h-3.5 text-purple-400" /> 3 Parts
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCatalogModalOpen(false);
                      onStartExam(test);
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 flex-shrink-0"
                  >
                    <span>Start Test</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-xs text-neutral-400">
              <span>All 4 skills simulated in sequence under timed conditions.</span>
              <button
                onClick={() => {
                  setIsCatalogModalOpen(false);
                  setIsOfficeNoticeOpen(true);
                }}
                className="text-blue-400 hover:underline"
              >
                View Office Result Protocol â†’
              </button>
            </div>
          </div>
        </div>
      )}

      {/* â”€â”€ Official Office Result Notice Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {isOfficeNoticeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#171717] border border-[#2a2a2a] text-[#f2f2f2] w-full max-w-2xl rounded-3xl p-6 sm:p-8 flex flex-col gap-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Official Examination & Result Protocol
                  </h2>
                  <p className="text-xs text-neutral-400">
                    BUBT TAFE Academic Committee Regulations
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOfficeNoticeOpen(false)}
                className="w-10 h-10 rounded-full bg-[#242424] hover:bg-[#333333] flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              <div className="p-4 rounded-2xl bg-[#202020] border border-[#2a2a2a] space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Why Results Are Sealed</span>
                </div>
                <p>
                  To ensure authentic examination standards, scores are <strong>not published publicly online</strong> immediately after test submission. Certified faculty examiners individually review your <strong>Writing Task 1 &amp; Task 2 essays</strong> and listen to your <strong>Speaking recordings</strong> to produce an official Test Report Form (TRF).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#202020] border border-[#2a2a2a]">
                  <span className="text-neutral-400 block mb-1">Collection Venue:</span>
                  <strong className="text-white">BUBT TAFE Office, Room 307, Building 01</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-[#202020] border border-[#2a2a2a]">
                  <span className="text-neutral-400 block mb-1">Processing Time:</span>
                  <strong className="text-white">24 to 48 Hours</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-[#202020] border border-[#2a2a2a]">
                  <span className="text-neutral-400 block mb-1">Requirement:</span>
                  <strong className="text-blue-400">Present Candidate ID / Submission Slip</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-[#202020] border border-[#2a2a2a]">
                  <span className="text-neutral-400 block mb-1">Document Issued:</span>
                  <strong className="text-white">Physical TRF Certificate with CEFR Level</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => {
                  setIsOfficeNoticeOpen(false);
                  setIsStatusCheckOpen(true);
                }}
                className="text-xs text-blue-400 hover:underline"
              >
                Track Candidate Status â†’
              </button>
              <button
                onClick={() => setIsOfficeNoticeOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black font-bold text-xs transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* â”€â”€ Status Inquiry Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {isStatusCheckOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#171717] border border-[#2a2a2a] text-[#f2f2f2] w-full max-w-lg rounded-3xl p-6 sm:p-8 flex flex-col gap-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
              <h2 className="text-lg font-bold tracking-tight text-white">
                Check Examination Status
              </h2>
              <button
                onClick={() => {
                  setIsStatusCheckOpen(false);
                  setStatusResult(null);
                }}
                className="w-9 h-9 rounded-full bg-[#242424] hover:bg-[#333333] flex items-center justify-center text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-400">
              Enter the Candidate ID issued upon registration to check whether your mock exam evaluation is ready for collection at the office.
            </p>

            <form onSubmit={handleCheckStatus} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. TAFE-2026-101"
                  value={statusCandidateId}
                  onChange={(e) => setStatusCandidateId(e.target.value)}
                  className="flex-1 bg-[#202020] border border-[#333333] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all"
                >
                  Verify
                </button>
              </div>
            </form>

            {statusResult && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-2 ${
                  statusResult.found
                    ? statusResult.attempt?.status === 'evaluated'
                      ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
                      : 'bg-blue-950/40 border-blue-800 text-blue-200'
                    : 'bg-red-950/40 border-red-800 text-red-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {statusResult.found ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  <span>
                    {statusResult.found
                      ? `Status: ${
                          statusResult.attempt?.status === 'evaluated'
                            ? 'Ready for Office Collection'
                            : 'Under Faculty Review'
                        }`
                      : 'Record Not Found'}
                  </span>
                </div>
                <p className="leading-relaxed">{statusResult.message}</p>
                {statusResult.found && statusResult.attempt && (
                  <div className="pt-2 border-t border-white/10 text-[11px] text-neutral-300 space-y-1">
                    <div>
                      <strong>Exam:</strong> {statusResult.attempt.testTitle}
                    </div>
                    <div>
                      <strong>Submitted:</strong>{' '}
                      {statusResult.attempt.completedAt
                        ? statusResult.attempt.completedAt.replace('T', ' ').slice(0, 19)
                        : 'Recently'}
                    </div>
                    <div className="text-white font-semibold pt-1">
                      Please visit BUBT TAFE Office (Room 307, Building 01) to collect your physical TRF.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
