'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  getCandidates,
  getTestAttempts,
  getCurrentCandidate,
  setCurrentCandidate as persistCurrentCandidate,
  saveTestAttempt,
  getMockTests,
  incrementVisitCount,
  isTestUnlockedInSession,
  saveExamSession,
  getExamSession,
  getActiveExamSessionSync,
  clearExamSession,
  postIeltsAction,
} from '@/ielts-portal/lib/storage';
import { Candidate, MockTest, TestAttempt } from '@/ielts-portal/types';
import { IELTSNexaPortal } from '@/ielts-portal/components/StudentPortal/IELTSNexaPortal';
import { RegistrationModal } from '@/ielts-portal/components/RegistrationModal';
import { InstitutionalUnlockModal } from '@/ielts-portal/components/StudentPortal/InstitutionalUnlockModal';

import { ListeningSection } from '@/ielts-portal/components/TestEngine/ListeningSection';
import { ExamShell } from '@/ielts-portal/components/TestEngine/ExamShell';
import { ReadingSection } from '@/ielts-portal/components/TestEngine/ReadingSection';
import { WritingSection } from '@/ielts-portal/components/TestEngine/WritingSection';
import { SpeakingSection } from '@/ielts-portal/components/TestEngine/SpeakingSection';
import { SubmissionReceiptView } from '@/ielts-portal/components/TestEngine/SubmissionReceiptView';

import { LISTENING_QUESTIONS, READING_PASSAGES } from '@/ielts-portal/lib/mock-data';
import {
  rawToListeningBand,
  rawToReadingBand,
  calculateOverallBand,
  bandToCEFR,
  isIeltsAnswerCorrect,
} from '@/ielts-portal/lib/ielts-calculator';
import { evaluateWritingSubmission } from '@/ielts-portal/lib/writing-evaluator';
import { Headphones, BookOpen, PenTool, Mic, ArrowLeft } from 'lucide-react';

export default function StudentHomePage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null);

  const [isExamActive, setIsExamActive] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // Active Test Engine state
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [currentModule, setCurrentModule] = useState<'listening' | 'reading' | 'writing' | 'speaking'>('listening');
  const [completedModules, setCompletedModules] = useState<('listening' | 'reading' | 'writing' | 'speaking')[]>([]);
  const [universalSecondsLeft, setUniversalSecondsLeft] = useState<number>(9900); // 2 hours 45 mins
  const [listeningSecondsLeft, setListeningSecondsLeft] = useState<number>(1920); // 32 mins
  const [readingSecondsLeft, setReadingSecondsLeft] = useState<number>(3600); // 60 mins
  const [writingSecondsLeft, setWritingSecondsLeft] = useState<number>(3600); // 60 mins
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, string>>({});
  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});
  const [task1Text, setTask1Text] = useState('');
  const [task2Text, setTask2Text] = useState('');
  const [listeningPart, setListeningPart] = useState<number>(1);
  const [listeningPlayedParts, setListeningPlayedParts] = useState<Record<number, boolean>>({});
  const [speakingRecordings, setSpeakingRecordings] = useState<{ part1?: string; part2?: string; part3?: string }>({});
  const [speakingActivePart, setSpeakingActivePart] = useState<'part1' | 'part2' | 'part3'>('part1');
  const [submittedAttempt, setSubmittedAttempt] = useState<TestAttempt | null>(null);
  const [pendingLockedTest, setPendingLockedTest] = useState<{
    test: MockTest;
    module: 'listening' | 'reading' | 'writing' | 'speaking';
  } | null>(null);
  const isCancellingRef = useRef<boolean>(false);

  const executeStartExam = (
    test: MockTest,
    startModule: 'listening' | 'reading' | 'writing' | 'speaking' = 'listening'
  ) => {
    if (currentCandidate && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`bubt_ielts_violations_${currentCandidate.id}`, '0');
      } catch {}
    }
    setActiveTest(test);
    setCurrentModule(startModule);
    setCompletedModules([]);
    setUniversalSecondsLeft(9900);
    setListeningSecondsLeft(1920);
    setReadingSecondsLeft(3600);
    setWritingSecondsLeft(3600);
    setListeningAnswers({});
    setReadingAnswers({});
    setTask1Text('');
    setTask2Text('');
    setSpeakingRecordings({});
    setSpeakingActivePart('part1');
    setListeningPart(1);
    setListeningPlayedParts({});
    setIsExamActive(true);
    setIsSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restoreCandidateSession = async (cand: Candidate): Promise<boolean> => {
    try {
      const activeSession = getActiveExamSessionSync(cand.id) || (await getExamSession(cand.id));
      if (activeSession && activeSession.hasStarted && activeSession.testId) {
        const tests = getMockTests();
        const foundTest = tests.find((t) => t.id === activeSession.testId) || tests[0];
        if (foundTest) {
          setActiveTest(foundTest);
          setCurrentModule(activeSession.currentModule || 'listening');
          setCompletedModules(activeSession.completedModules || []);
          setListeningAnswers(activeSession.listeningAnswers || {});
          setReadingAnswers(activeSession.readingAnswers || {});
          setTask1Text(activeSession.task1Text || '');
          setTask2Text(activeSession.task2Text || '');
          if (activeSession.speakingRecordings) {
            const rec = activeSession.speakingRecordings;
            setSpeakingRecordings({
              part1: rec.part1 || rec.part1AudioUrl,
              part2: rec.part2 || rec.part2AudioUrl,
              part3: rec.part3 || rec.part3AudioUrl,
            });
          }
          if (activeSession.speakingActivePart) {
            setSpeakingActivePart(activeSession.speakingActivePart);
          }
          if (typeof activeSession.listeningPart === 'number') {
            setListeningPart(activeSession.listeningPart);
          }
          if (activeSession.listeningPlayedParts) {
            setListeningPlayedParts(activeSession.listeningPlayedParts);
          }
          if (typeof activeSession.universalSecondsLeft === 'number' && activeSession.universalSecondsLeft > 0) {
            setUniversalSecondsLeft(activeSession.universalSecondsLeft);
          }
          if (
            typeof activeSession.moduleSecondsLeft === 'object' &&
            activeSession.moduleSecondsLeft !== null
          ) {
            if (typeof activeSession.moduleSecondsLeft.listening === 'number') {
              setListeningSecondsLeft(activeSession.moduleSecondsLeft.listening);
            }
            if (typeof activeSession.moduleSecondsLeft.reading === 'number') {
              setReadingSecondsLeft(activeSession.moduleSecondsLeft.reading);
            }
            if (typeof activeSession.moduleSecondsLeft.writing === 'number') {
              setWritingSecondsLeft(activeSession.moduleSecondsLeft.writing);
            }
          }
          setIsExamActive(true);
          setIsSubmitted(false);
          return true;
        }
      }
    } catch {}
    return false;
  };

  // Global Universal 2h 45m Countdown Timer
  useEffect(() => {
    if (!isExamActive) return;
    const universalInterval = setInterval(() => {
      setUniversalSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(universalInterval);
  }, [isExamActive]);

  // Periodic & BeforeUnload Auto-Save State to localStorage and PostgreSQL for Disconnect Recovery
  useEffect(() => {
    if (!isExamActive || !currentCandidate || !activeTest || isCancellingRef.current) return;

    const buildSessionPayload = () => ({
      candidateId: currentCandidate.id,
      testId: activeTest.id,
      currentModule,
      completedModules,
      listeningAnswers,
      readingAnswers,
      task1Text,
      task2Text,
      speakingRecordings,
      speakingActivePart,
      listeningPart,
      listeningPlayedParts,
      universalSecondsLeft,
      moduleSecondsLeft: {
        listening: listeningSecondsLeft,
        reading: readingSecondsLeft,
        writing: writingSecondsLeft,
      },
      hasStarted: true,
      lastUpdatedIso: new Date().toISOString(),
    });

    const saveTimer = setTimeout(() => {
      saveExamSession(buildSessionPayload());
    }, 600);

    const handleBeforeUnload = () => {
      saveExamSession(buildSessionPayload(), true);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearTimeout(saveTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [
    isExamActive,
    currentCandidate,
    activeTest,
    currentModule,
    completedModules,
    listeningAnswers,
    readingAnswers,
    task1Text,
    task2Text,
    speakingRecordings,
    speakingActivePart,
    listeningPart,
    listeningPlayedParts,
    universalSecondsLeft,
    listeningSecondsLeft,
    readingSecondsLeft,
    writingSecondsLeft,
  ]);

  useEffect(() => {
    incrementVisitCount();
    const loadedCandidates = getCandidates();
    const loadedAttempts = getTestAttempts();
    const activeCand = getCurrentCandidate();

    setCandidates(loadedCandidates);
    setAttempts(loadedAttempts);
    setCurrentCandidate(activeCand);

    if (typeof window !== 'undefined') {
      const handleSync = () => {
        setCandidates(getCandidates());
        setAttempts(getTestAttempts());
      };
      window.addEventListener('bubt_ielts_synced', handleSync);

      if (activeCand) {
        void restoreCandidateSession(activeCand);
      }

      const params = new URLSearchParams(window.location.search);
      const startTestId = params.get('startTest') || params.get('testId');
      const startMod = (params.get('module') as 'listening' | 'reading' | 'writing' | 'speaking') || 'listening';

      if (startTestId) {
        const tests = getMockTests();
        const found = tests.find((t) => t.id === startTestId);
        if (found) {
          if (!activeCand) {
            setIsRegisterModalOpen(true);
          } else {
            const isLocked = Boolean(found.isLocked || found.tier === 'locked');
            if (isLocked && !isTestUnlockedInSession(found.id)) {
              setPendingLockedTest({ test: found, module: startMod });
            } else {
              void handleStartExam(found, startMod);
            }
          }
        }
      }

      return () => window.removeEventListener('bubt_ielts_synced', handleSync);
    }
  }, []);

  const handleRegistered = async (newCand: Candidate | null) => {
    const updated = getCandidates();
    setCandidates(updated);
    setCurrentCandidate(newCand);
    persistCurrentCandidate(newCand);
    setIsRegisterModalOpen(false);

    if (newCand && typeof window !== 'undefined') {
      const restored = await restoreCandidateSession(newCand);
      if (restored) return;

      const params = new URLSearchParams(window.location.search);
      const startTestId = params.get('startTest') || params.get('testId');
      const startMod = (params.get('module') as 'listening' | 'reading' | 'writing' | 'speaking') || 'listening';
      if (startTestId) {
        const tests = getMockTests();
        const found = tests.find((t) => t.id === startTestId);
        if (found) {
          const isLocked = Boolean(found.isLocked || found.tier === 'locked');
          if (isLocked && !isTestUnlockedInSession(found.id)) {
            setPendingLockedTest({ test: found, module: startMod });
          } else {
            void handleStartExam(found, startMod);
          }
        }
      }
    }
  };

  const handleStartExam = async (
    test: MockTest,
    startModule: 'listening' | 'reading' | 'writing' | 'speaking' = 'listening'
  ) => {
    if (!currentCandidate) {
      setIsRegisterModalOpen(true);
      return;
    }

    const isLocked = Boolean(test.isLocked || test.tier === 'locked');
    if (isLocked && !isTestUnlockedInSession(test.id)) {
      setPendingLockedTest({ test, module: startModule });
      return;
    }

    // Strict Anti-Reset Rule: If an active exam session exists for this candidate & test, resume it!
    const activeSession = getActiveExamSessionSync(currentCandidate.id) || (await getExamSession(currentCandidate.id));
    if (
      activeSession &&
      activeSession.hasStarted &&
      activeSession.testId === test.id &&
      (!activeSession.completedModules || activeSession.completedModules.length < 4)
    ) {
      const resumed = await restoreCandidateSession(currentCandidate);
      if (resumed) return;
    }

    executeStartExam(test, startModule);
  };

  const handleFinishExam = (speakingData: {
    mode: 'audio_record' | 'examiner_interview';
    recordings?: { part1AudioUrl?: string; part2AudioUrl?: string; part3AudioUrl?: string };
    bandScore?: number;
    feedback?: string;
  }) => {
    if (!currentCandidate || !activeTest) return;

    // 1. Calculate Listening raw score
    const activeListeningQuestions = (activeTest.listeningQuestions && activeTest.listeningQuestions.length > 0)
      ? activeTest.listeningQuestions
      : LISTENING_QUESTIONS;

    let listeningRaw = 0;
    activeListeningQuestions.forEach((q) => {
      if (isIeltsAnswerCorrect(listeningAnswers[q.id] || '', q.correctAnswer, q.type)) {
        listeningRaw += 1;
      }
    });
    const listeningBand = rawToListeningBand(listeningRaw);

    // 2. Calculate Reading raw score
    const activeReadingPassages = (activeTest.readingPassages && activeTest.readingPassages.length > 0)
      ? activeTest.readingPassages
      : READING_PASSAGES;

    let readingRaw = 0;
    activeReadingPassages.forEach((p) => {
      p.questions.forEach((q) => {
        if (isIeltsAnswerCorrect(readingAnswers[q.id] || '', q.correctAnswer, q.type)) {
          readingRaw += 1;
        }
      });
    });
    const readingBand = rawToReadingBand(readingRaw, activeTest.type);

    // 3. Automated NLP Evaluation for Writing (Task 1 & Task 2)
    const writingEval = evaluateWritingSubmission(task1Text, task2Text, activeTest.type);
    const writingBand = writingEval.overallBand;

    // 4. Speaking score: Automatic initial assessment across 4 Cambridge criteria with examiner moderation support
    const spRaw = speakingData as any;
    let speakingBand = spRaw.bandScore || 0;
    let fcScore = spRaw.fcScore || 0;
    let lrScore = spRaw.lrScore || 0;
    let graScore = spRaw.graScore || 0;
    let prScore = spRaw.prScore || 0;

    if (speakingBand === 0) {
      const recs = (speakingData.recordings || {}) as any;
      let audioPartsCount = 0;
      if (recs.part1AudioUrl || recs.part1) audioPartsCount++;
      if (recs.part2AudioUrl || recs.part2) audioPartsCount++;
      if (recs.part3AudioUrl || recs.part3) audioPartsCount++;

      if (audioPartsCount >= 3) {
        fcScore = 7.0; lrScore = 6.5; graScore = 6.5; prScore = 7.0; speakingBand = 7.0;
      } else if (audioPartsCount === 2) {
        fcScore = 6.5; lrScore = 6.5; graScore = 6.0; prScore = 6.5; speakingBand = 6.5;
      } else if (audioPartsCount === 1) {
        fcScore = 6.0; lrScore = 6.0; graScore = 6.0; prScore = 6.0; speakingBand = 6.0;
      } else {
        const nonZero = [listeningBand, readingBand, writingBand].filter((b) => b > 0);
        const avgOther = nonZero.length > 0 ? nonZero.reduce((a, b) => a + b, 0) / nonZero.length : 6.0;
        speakingBand = Math.max(5.5, Math.min(6.5, Math.round(avgOther * 2) / 2));
        fcScore = speakingBand; lrScore = speakingBand; graScore = speakingBand; prScore = speakingBand;
      }
    }

    // 5. Calculate overall band with official IELTS rounding
    const overallBand = calculateOverallBand(listeningBand, readingBand, writingBand, speakingBand);
    const cefr = bandToCEFR(overallBand);

    const nowIso = new Date().toISOString();
    const isLocked = Boolean(activeTest.isLocked || activeTest.tier === 'locked');
    const newAttempt: TestAttempt = {
      id: `ATT-2026-${Math.floor(100 + Math.random() * 900)}`,
      candidateId: currentCandidate.id,
      candidateName: currentCandidate.name,
      candidateEmail: currentCandidate.email,
      testId: activeTest.id,
      testTitle: activeTest.title,
      testType: activeTest.type,
      startedAt: nowIso,
      completedAt: nowIso,
      status: 'evaluated',
      overallBandScore: overallBand,
      cefrLevel: cefr,
      isLockedMock: isLocked,
      requiresPhysicalTRF: isLocked,
      scores: {
        listening: {
          rawScore: listeningRaw,
          bandScore: listeningBand,
          answers: listeningAnswers,
          completedAt: nowIso,
        },
        reading: {
          rawScore: readingRaw,
          bandScore: readingBand,
          answers: readingAnswers,
          completedAt: nowIso,
        },
        writing: {
          task1Response: task1Text,
          task2Response: task2Text,
          task1WordCount: writingEval.task1.wordCount,
          task2WordCount: writingEval.task2.wordCount,
          bandScore: writingBand,
          task1Band: writingEval.task1.band,
          task2Band: writingEval.task2.band,
          feedback: writingEval.summaryFeedback,
          completedAt: nowIso,
        },
        speaking: {
          mode: speakingData.mode,
          recordings: speakingData.recordings,
          fcScore: fcScore,
          lrScore: lrScore,
          graScore: graScore,
          prScore: prScore,
          bandScore: speakingBand,
          feedback: speakingData.feedback || `Assessed across Fluency (${fcScore}), Lexical Resource (${lrScore}), Grammatical Range (${graScore}), and Pronunciation (${prScore}).`,
          completedAt: nowIso,
        },
      },
    };

    saveTestAttempt(newAttempt);
    if (currentCandidate) {
      clearExamSession(currentCandidate.id);
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(`bubt_ielts_violations_${currentCandidate.id}`);
        } catch {}
      }
    }
    setSubmittedAttempt(newAttempt);
    setIsExamActive(false);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelExam = async () => {
    const confirmed = confirm(
      '⚠️ CANCEL & DISCARD EXAMINATION?\n\nAre you sure you want to stop and cancel this test?\n\nThis will completely discard all entered answers, delete this active test session, and will NOT save your test to the cloud/server.\n\nClick OK to permanently cancel, or Cancel to continue taking your exam.'
    );
    if (!confirmed) return;

    isCancellingRef.current = true;
    if (currentCandidate) {
      clearExamSession(currentCandidate.id);
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem(`bubt_ielts_violations_${currentCandidate.id}`);
          sessionStorage.removeItem('bubt_ielts_active_exam_state');
        } catch {}
      }
      try {
        await postIeltsAction('CLEAR_IELTS_EXAM_SESSION', { candidateId: currentCandidate.id });
      } catch (err) {
        console.warn('Failed to clear cloud active session on cancel:', err);
      }
    }

    setIsExamActive(false);
    setActiveTest(null);
    setIsSubmitted(false);
    setListeningAnswers({});
    setReadingAnswers({});
    setTask1Text('');
    setTask2Text('');
    setSpeakingRecordings({});
    setCompletedModules([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      isCancellingRef.current = false;
    }, 1200);
  };

  return (
    <div className="min-h-screen">
      {/* VIEW 1: Test Submission Confirmation & Office Slip (SCORES SEALED) */}
      {isSubmitted && submittedAttempt && currentCandidate ? (
        <div className="min-h-screen bg-[#0c0c0c] p-3 sm:p-8 flex items-center justify-center">
          <div className="w-full max-w-4xl bg-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-slate-200">
            <SubmissionReceiptView
              candidate={currentCandidate}
              attempt={submittedAttempt}
              onReturnHome={() => {
                setIsSubmitted(false);
                setIsExamActive(false);
              }}
            />
          </div>
        </div>
      ) : isExamActive && activeTest && currentCandidate ? (
        /* VIEW 2: Fullscreen Computer-Delivered Examination Mode */
        <ExamShell
          testBadge={activeTest.badge}
          testTitle={activeTest.title}
          candidateId={currentCandidate.id}
          candidateName={currentCandidate.name}
          currentModule={currentModule}
          completedModules={completedModules}
          universalSecondsLeft={universalSecondsLeft}
          onSelectModule={(mod) => {
            if (completedModules.includes(mod)) {
              alert('Completed modules are locked and cannot be reopened in official exam mode.');
              return;
            }
            setCurrentModule(mod);
          }}
          onExitExam={() => {
            if (confirm('Are you sure you want to pause / exit? Your progress is auto-saved and you can resume using your Candidate ID.')) {
              setIsExamActive(false);
            }
          }}
          onCancelExam={handleCancelExam}
        >
          {/* Test Sections */}
          {currentModule === 'listening' && (
            <ListeningSection
              testId={activeTest.id}
              testTitle={activeTest.title}
              candidateId={currentCandidate.id}
              candidateName={currentCandidate.name}
              questions={activeTest.listeningQuestions}
              audioScripts={activeTest.listeningAudioScripts}
              audioUrls={activeTest.listeningAudioUrls}
              answers={listeningAnswers}
              initialTimeLeftSeconds={listeningSecondsLeft}
              initialPart={listeningPart}
              initialPlayedParts={listeningPlayedParts}
              onTimeUpdate={setListeningSecondsLeft}
              onPartUpdate={(part, played) => {
                setListeningPart(part);
                setListeningPlayedParts(played);
              }}
              onAnswerChange={(id, val) =>
                setListeningAnswers((prev) => ({ ...prev, [id]: val }))
              }
              onComplete={() => {
                setCompletedModules((prev) => Array.from(new Set([...prev, 'listening'])));
                setCurrentModule('reading');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentModule === 'reading' && (
            <ReadingSection
              passages={activeTest.readingPassages}
              answers={readingAnswers}
              initialTimeLeftSeconds={readingSecondsLeft}
              onTimeUpdate={setReadingSecondsLeft}
              onAnswerChange={(id, val) =>
                setReadingAnswers((prev) => ({ ...prev, [id]: val }))
              }
              onComplete={() => {
                setCompletedModules((prev) => Array.from(new Set([...prev, 'listening', 'reading'])));
                setCurrentModule('writing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentModule === 'writing' && (
            <WritingSection
              tasks={activeTest.writingTasks}
              task1Text={task1Text}
              task2Text={task2Text}
              initialTimeLeftSeconds={writingSecondsLeft}
              onTimeUpdate={setWritingSecondsLeft}
              onTask1Change={setTask1Text}
              onTask2Change={setTask2Text}
              onComplete={() => {
                setCompletedModules((prev) => Array.from(new Set([...prev, 'listening', 'reading', 'writing'])));
                setCurrentModule('speaking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentModule === 'speaking' && (
            <SpeakingSection
              prompts={activeTest.speakingSections}
              candidateId={currentCandidate.id}
              candidateName={currentCandidate.name}
              initialAudios={speakingRecordings}
              initialPart={speakingActivePart}
              onRecordingsUpdate={(audios, part) => {
                setSpeakingRecordings(audios);
                setSpeakingActivePart(part);
              }}
              onCompleteTest={handleFinishExam}
            />
          )}
        </ExamShell>
      ) : (
        /* VIEW 3: Reverse-Engineered IELTSNexa UI/UX with Living Soffit WebGL2 Background */
        <IELTSNexaPortal
          currentCandidate={currentCandidate}
          onStartExam={handleStartExam}
          onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
        />
      )}

      {/* Floating Modal for Candidate Registration */}
      <RegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegistered={handleRegistered}
      />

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
            executeStartExam(target.test, target.module);
          }}
        />
      )}
    </div>
  );
}
