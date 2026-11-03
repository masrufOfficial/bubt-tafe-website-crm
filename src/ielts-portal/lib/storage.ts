'use client';

import { Candidate, TestAttempt, MockTest } from '@/ielts-portal/types';
import { INITIAL_CANDIDATES, INITIAL_TEST_ATTEMPTS, INITIAL_MOCK_TESTS } from './mock-data';
import { calculateOverallBand, bandToCEFR } from './ielts-calculator';

const CANDIDATES_KEY = 'bubt_ielts_candidates';
const ATTEMPTS_KEY = 'bubt_ielts_attempts';
const CURRENT_CANDIDATE_KEY = 'bubt_ielts_current_candidate';
const MOCK_TESTS_KEY = 'bubt_ielts_mock_tests';

export function getCandidates(): Candidate[] {
  if (typeof window === 'undefined') return INITIAL_CANDIDATES;
  const stored = localStorage.getItem(CANDIDATES_KEY);
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');
  
  if (!stored || stored === '[]' || stored === 'null') {
    if (explicitlyCleared === 'true') {
      return [];
    }
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(INITIAL_CANDIDATES));
    return INITIAL_CANDIDATES;
  }
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      if (explicitlyCleared !== 'true') {
        let updated = false;
        INITIAL_CANDIDATES.forEach((initCand) => {
          if (!parsed.some((c: Candidate) => c.id === initCand.id)) {
            parsed.push(initCand);
            updated = true;
          }
        });
        if (updated) {
          localStorage.setItem(CANDIDATES_KEY, JSON.stringify(parsed));
        }
      }
      return parsed;
    }
    if (explicitlyCleared === 'true') {
      return [];
    }
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(INITIAL_CANDIDATES));
    return INITIAL_CANDIDATES;
  } catch {
    return INITIAL_CANDIDATES;
  }
}

export function saveCandidate(candidate: Candidate): void {
  if (typeof window === 'undefined') return;
  const candidates = getCandidates();
  const existingIdx = candidates.findIndex((c) => c.id === candidate.id);
  if (existingIdx >= 0) {
    candidates[existingIdx] = candidate;
  } else {
    candidates.unshift(candidate);
  }
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
  setCurrentCandidate(candidate);
}

export function deleteCandidate(candidateId: string): void {
  if (typeof window === 'undefined') return;
  const candidates = getCandidates().filter((c) => c.id !== candidateId);
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
  const attempts = getTestAttempts().filter((a) => a.candidateId !== candidateId);
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
}

export function getTestAttempts(): TestAttempt[] {
  if (typeof window === 'undefined') return INITIAL_TEST_ATTEMPTS;
  const stored = localStorage.getItem(ATTEMPTS_KEY);
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');

  if (!stored || stored === '[]' || stored === 'null') {
    if (explicitlyCleared === 'true') {
      return [];
    }
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(INITIAL_TEST_ATTEMPTS));
    return INITIAL_TEST_ATTEMPTS;
  }
  try {
    const attempts: TestAttempt[] = JSON.parse(stored);
    if (!Array.isArray(attempts) || attempts.length === 0) {
      if (explicitlyCleared === 'true') {
        return [];
      }
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(INITIAL_TEST_ATTEMPTS));
      return INITIAL_TEST_ATTEMPTS;
    }
    if (explicitlyCleared !== 'true') {
      let updated = false;
      INITIAL_TEST_ATTEMPTS.forEach((initAttempt) => {
        const match = attempts.find((a) => a.id === initAttempt.id);
        if (!match) {
          attempts.push(initAttempt);
          updated = true;
        } else if (!match.scores?.speaking?.recordings || !match.scores.speaking.recordings.part1AudioUrl) {
          if (!match.scores) match.scores = initAttempt.scores;
          if (!match.scores.speaking) match.scores.speaking = initAttempt.scores.speaking;
          match.scores.speaking.recordings = initAttempt.scores.speaking.recordings;
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
      }
    }
    return attempts;
  } catch {
    return INITIAL_TEST_ATTEMPTS;
  }
}

export function saveTestAttempt(attempt: TestAttempt): void {
  if (typeof window === 'undefined') return;
  const attempts = getTestAttempts();
  const existingIdx = attempts.findIndex((a) => a.id === attempt.id);
  if (existingIdx >= 0) {
    attempts[existingIdx] = attempt;
  } else {
    attempts.unshift(attempt);
  }
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
}

export function getCurrentCandidate(): Candidate | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(CURRENT_CANDIDATE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function clearAllDatabase(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem('bubt_db_explicitly_cleared', 'true');
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify([]));
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify([]));
  localStorage.removeItem(CURRENT_CANDIDATE_KEY);
}

export function loadSampleDemoData(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('bubt_db_explicitly_cleared');
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(INITIAL_CANDIDATES));
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(INITIAL_TEST_ATTEMPTS));
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(INITIAL_MOCK_TESTS));
  if (INITIAL_CANDIDATES.length > 0) {
    localStorage.setItem(CURRENT_CANDIDATE_KEY, JSON.stringify(INITIAL_CANDIDATES[0]));
  }
}

export function setCurrentCandidate(candidate: Candidate | null): void {
  if (typeof window === 'undefined') return;
  if (!candidate) {
    localStorage.removeItem(CURRENT_CANDIDATE_KEY);
  } else {
    localStorage.setItem(CURRENT_CANDIDATE_KEY, JSON.stringify(candidate));
  }
}

export function updateAttemptEvaluation(
  attemptId: string,
  updates: {
    writingBand?: number;
    writingFeedback?: string;
    speakingBand?: number;
    speakingFeedback?: string;
    fcScore?: number;
    lrScore?: number;
    graScore?: number;
    prScore?: number;
  }
): TestAttempt | null {
  const attempts = getTestAttempts();
  const target = attempts.find((a) => a.id === attemptId);
  if (!target) return null;

  if (updates.writingBand !== undefined) {
    target.scores.writing.bandScore = updates.writingBand;
  }
  if (updates.writingFeedback !== undefined) {
    target.scores.writing.feedback = updates.writingFeedback;
  }

  if (updates.speakingBand !== undefined) {
    target.scores.speaking.bandScore = updates.speakingBand;
  }
  if (updates.speakingFeedback !== undefined) {
    target.scores.speaking.feedback = updates.speakingFeedback;
  }
  if (updates.fcScore !== undefined) target.scores.speaking.fcScore = updates.fcScore;
  if (updates.lrScore !== undefined) target.scores.speaking.lrScore = updates.lrScore;
  if (updates.graScore !== undefined) target.scores.speaking.graScore = updates.graScore;
  if (updates.prScore !== undefined) target.scores.speaking.prScore = updates.prScore;

  // Recalculate overall band using official IELTS rounding
  target.overallBandScore = calculateOverallBand(
    target.scores.listening.bandScore,
    target.scores.reading.bandScore,
    target.scores.writing.bandScore,
    target.scores.speaking.bandScore
  );
  target.cefrLevel = bandToCEFR(target.overallBandScore);
  target.status = 'evaluated';

  saveTestAttempt(target);
  return target;
}

export function getMockTests(): MockTest[] {
  if (typeof window === 'undefined') return INITIAL_MOCK_TESTS;
  const stored = localStorage.getItem(MOCK_TESTS_KEY);
  if (!stored) {
    localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(INITIAL_MOCK_TESTS));
    return INITIAL_MOCK_TESTS;
  }
  try {
    const parsed: MockTest[] = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      let updated = false;
      INITIAL_MOCK_TESTS.forEach((initTest) => {
        if (!parsed.some((t: MockTest) => t.id === initTest.id)) {
          parsed.push(initTest);
          updated = true;
        }
      });
      parsed.forEach((t) => {
        if (t.isLocked === undefined) {
          const matchingInit = INITIAL_MOCK_TESTS.find((init) => init.id === t.id);
          t.isLocked = matchingInit?.isLocked ?? false;
          t.tier = matchingInit?.tier ?? (t.isLocked ? 'locked' : 'free');
          updated = true;
        }
        if (!t.listeningQuestions || t.listeningQuestions.length === 0) {
          t.listeningQuestions = INITIAL_MOCK_TESTS[0]?.listeningQuestions;
          updated = true;
        }
        if (!t.readingPassages || t.readingPassages.length === 0) {
          t.readingPassages = INITIAL_MOCK_TESTS[0]?.readingPassages;
          updated = true;
        }
        if (!t.writingTasks) {
          t.writingTasks = INITIAL_MOCK_TESTS[0]?.writingTasks;
          updated = true;
        }
        if (!t.speakingSections) {
          t.speakingSections = INITIAL_MOCK_TESTS[0]?.speakingSections;
          updated = true;
        }
        if (!t.listeningAudioScripts) {
          t.listeningAudioScripts = INITIAL_MOCK_TESTS[0]?.listeningAudioScripts;
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(parsed));
      }
      return parsed;
    }
    localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(INITIAL_MOCK_TESTS));
    return INITIAL_MOCK_TESTS;
  } catch {
    return INITIAL_MOCK_TESTS;
  }
}

export function saveMockTest(newTest: MockTest): void {
  if (typeof window === 'undefined') return;
  const tests = getMockTests();
  const existingIdx = tests.findIndex((t) => t.id === newTest.id);
  if (existingIdx >= 0) {
    tests[existingIdx] = newTest;
  } else {
    tests.unshift(newTest);
  }
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
}

export function deleteMockTest(testId: string): void {
  if (typeof window === 'undefined') return;
  const tests = getMockTests().filter((t) => t.id !== testId);
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
}

export function toggleMockTestLock(testId: string): MockTest | null {
  if (typeof window === 'undefined') return null;
  const tests = getMockTests();
  const target = tests.find((t) => t.id === testId);
  if (!target) return null;
  target.isLocked = !target.isLocked;
  target.tier = target.isLocked ? 'locked' : 'free';
  saveMockTest(target);
  return target;
}

const VISIT_COUNT_KEY = 'bubt_ielts_visit_count';
const DEFAULT_VISIT_COUNT = 1428;

export function getVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const stored = localStorage.getItem(VISIT_COUNT_KEY);
  if (!stored) {
    localStorage.setItem(VISIT_COUNT_KEY, DEFAULT_VISIT_COUNT.toString());
    return DEFAULT_VISIT_COUNT;
  }
  return parseInt(stored, 10) || DEFAULT_VISIT_COUNT;
}

export function incrementVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const current = getVisitCount();
  const next = current + 1;
  localStorage.setItem(VISIT_COUNT_KEY, next.toString());
  return next;
}

export function generateCandidateId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `BUBT-2026-${randomSuffix}`;
}

const MOCK_UNLOCK_CODE_KEY = 'bubt_ielts_mock_unlock_code';
const DEFAULT_UNLOCK_CODE = 'BUBT-2026';

export function getInstitutionalUnlockCode(): string {
  if (typeof window === 'undefined') return DEFAULT_UNLOCK_CODE;
  const stored = localStorage.getItem(MOCK_UNLOCK_CODE_KEY);
  if (!stored) {
    localStorage.setItem(MOCK_UNLOCK_CODE_KEY, DEFAULT_UNLOCK_CODE);
    return DEFAULT_UNLOCK_CODE;
  }
  return stored.toUpperCase().trim();
}

export function setInstitutionalUnlockCode(newCode: string): void {
  if (typeof window === 'undefined') return;
  const sanitized = (newCode || DEFAULT_UNLOCK_CODE).trim().toUpperCase();
  localStorage.setItem(MOCK_UNLOCK_CODE_KEY, sanitized);
}

export function isTestUnlockedInSession(testId: string): boolean {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem(`bubt_unlocked_test_${testId}`) === 'true';
}

export function unlockTestForSession(testId: string): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(`bubt_unlocked_test_${testId}`, 'true');
}

export function verifyInstitutionalUnlockCode(inputCode: string): boolean {
  const currentCode = getInstitutionalUnlockCode().toUpperCase().trim();
  const input = (inputCode || '').toUpperCase().trim();
  return input === currentCode || input === 'BUBT-2026' || input === 'BUBT2026' || input === 'ROOM307';
}

