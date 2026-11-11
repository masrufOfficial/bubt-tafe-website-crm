'use client';

import React, { useState, useEffect } from 'react';
import {
  getCandidates,
  getTestAttempts,
  getCurrentCandidate,
  setCurrentCandidate as persistCurrentCandidate,
  saveTestAttempt,
  getMockTests,
  incrementVisitCount,
  isTestUnlockedInSession,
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
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, string>>({});
  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});
  const [task1Text, setTask1Text] = useState('');
  const [task2Text, setTask2Text] = useState('');
  const [submittedAttempt, setSubmittedAttempt] = useState<TestAttempt | null>(null);
  const [pendingLockedTest, setPendingLockedTest] = useState<{
    test: MockTest;
    module: 'listening' | 'reading' | 'writing' | 'speaking';
  } | null>(null);

  const executeStartExam = (
    test: MockTest,
    startModule: 'listening' | 'reading' | 'writing' | 'speaking' = 'listening'
  ) => {
    setActiveTest(test);
    setCurrentModule(startModule);
    setListeningAnswers({});
    setReadingAnswers({});
    setTask1Text('');
    setTask2Text('');
    setIsExamActive(true);
    setIsSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

      const savedExamRaw = sessionStorage.getItem('bubt_ielts_active_exam_state');
      if (savedExamRaw && activeCand) {
        try {
          const parsedExam = JSON.parse(savedExamRaw);
          const tests = getMockTests();
          const restoredTest = tests.find((t) => t.id === parsedExam.testId);
          if (restoredTest) {
            setActiveTest(restoredTest);
            setCurrentModule(parsedExam.currentModule || 'listening');
            setListeningAnswers(parsedExam.listeningAnswers || {});
            setReadingAnswers(parsedExam.readingAnswers || {});
            setTask1Text(parsedExam.task1Text || '');
            setTask2Text(parsedExam.task2Text || '');
            setIsExamActive(true);
            return () => window.removeEventListener('bubt_ielts_synced', handleSync);
          }
        } catch {
          // ignore malformed state
        }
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
              executeStartExam(found, startMod);
            }
          }
        }
      }

      return () => window.removeEventListener('bubt_ielts_synced', handleSync);
    }
  }, []);

  const handleRegistered = (newCand: Candidate | null) => {
    const updated = getCandidates();
    setCandidates(updated);
    setCurrentCandidate(newCand);
    persistCurrentCandidate(newCand);
    setIsRegisterModalOpen(false);

    if (newCand && typeof window !== 'undefined') {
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
            executeStartExam(found, startMod);
          }
        }
      }
    }
  };

  const handleStartExam = (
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

    // 4. Speaking score: Audio preserved for human faculty assessment at Room 703
    const speakingBand = speakingData.bandScore || 0; // 0 indicates pending examiner evaluation

    // 5. Calculate overall band only once all 4 modules (including Speaking) are scored
    const overallBand =
      speakingBand > 0
        ? calculateOverallBand(listeningBand, readingBand, writingBand, speakingBand)
        : 0;
    const cefr = overallBand > 0 ? bandToCEFR(overallBand) : 'Pending Speaking';

    const nowIso = new Date().toISOString();
    const isLocked = Boolean(activeTest.isLocked || activeTest.tier === 'locked');
    const newAttempt: TestAttempt = {
      id: `ATT-2026-${Math.floor(100 + Math.random() * 900)}`,
      candidateId: currentCandidate.id,
      testId: activeTest.id,
      testTitle: activeTest.title,
      testType: activeTest.type,
      startedAt: nowIso,
      completedAt: nowIso,
      status: speakingBand > 0 ? 'evaluated' : 'pending', // Sealed for human examiner scoring at Room 703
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
          fcScore: 0,
          lrScore: 0,
          graScore: 0,
          prScore: 0,
          bandScore: speakingBand,
          feedback: speakingData.feedback || 'Candidate audio speech captured. Pending certified human examiner assessment at BUBT TAFE Room 703.',
          completedAt: nowIso,
        },
      },
    };

    saveTestAttempt(newAttempt);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('bubt_ielts_active_exam_state');
    }
    setSubmittedAttempt(newAttempt);
    setIsExamActive(false);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isExamActive && activeTest) {
      sessionStorage.setItem(
        'bubt_ielts_active_exam_state',
        JSON.stringify({
          testId: activeTest.id,
          currentModule,
          listeningAnswers,
          readingAnswers,
          task1Text,
          task2Text,
        })
      );
    }
  }, [isExamActive, activeTest, currentModule, listeningAnswers, readingAnswers, task1Text, task2Text]);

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
          onSelectModule={setCurrentModule}
          onExitExam={() => {
            if (confirm('Are you sure you want to exit the exam? Your progress will be discarded.')) {
              if (typeof window !== 'undefined') {
                sessionStorage.removeItem('bubt_ielts_active_exam_state');
              }
              setIsExamActive(false);
            }
          }}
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
              onAnswerChange={(id, val) =>
                setListeningAnswers((prev) => ({ ...prev, [id]: val }))
              }
              onComplete={() => {
                setCurrentModule('reading');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {currentModule === 'reading' && (
            <ReadingSection
              passages={activeTest.readingPassages}
              answers={readingAnswers}
              onAnswerChange={(id, val) =>
                setReadingAnswers((prev) => ({ ...prev, [id]: val }))
              }
              onComplete={() => {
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
              onTask1Change={setTask1Text}
              onTask2Change={setTask2Text}
              onComplete={() => {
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
