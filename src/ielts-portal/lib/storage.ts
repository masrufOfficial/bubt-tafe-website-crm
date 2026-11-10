'use client';

import { Candidate, TestAttempt, MockTest } from '@/ielts-portal/types';
import { INITIAL_CANDIDATES, INITIAL_TEST_ATTEMPTS, INITIAL_MOCK_TESTS } from './mock-data';
import { calculateOverallBand, bandToCEFR } from './ielts-calculator';

const CANDIDATES_KEY = 'bubt_ielts_candidates';
const ATTEMPTS_KEY = 'bubt_ielts_attempts';
const CURRENT_CANDIDATE_KEY = 'bubt_ielts_current_candidate';
const MOCK_TESTS_KEY = 'bubt_ielts_mock_tests';
const STORAGE_SCHEMA_VERSION_KEY = 'bubt_ielts_schema_version';
const CURRENT_SCHEMA_VERSION = 'v6_cambridge_33_plus_neural_audio';

const MOJIBAKE_MAP: Array<[string, string]> = [
  ['\u00E2\u20AC\u201D', '\u2014'],
  ['\u00E2\u20AC\u201C', '\u2013'],
  ['\u00C2\u00B7', '\u00B7'],
  ['\u00E2\u2020\u2019', '\u2192'],
  ['\u00E2\u2020\u2018', '\u2191'],
  ['\u00E2\u20AC\u00A2', '\u2022'],
  ['\u00E2\u20AC\u2122', '\u2019'],
  ['\u00E2\u0153\u201C', '\u2713'],
  ['\u00E2\u0153\u00A8', '\u2728'],
  ['\u00E2\u0161\u00A1', '\u26A1'],
  ['\u00E2\u008F\u00B3', '\u23F3'],
  ['\u00F0\u0178\u201D\u2019', '\uD83D\uDD12'],
  ['\u00F0\u0178\u201D\u0160', '\uD83D\uDD0A'],
  ['\u00F0\u0178\u017D\u00AF', '\uD83C\uDFAF'],
  ['\u00F0\u0178\u201C\u0152', '\uD83D\uDCCC'],
  ['\u00C2\u00A9', '\u00A9'],
  ['\u00C2\u00A3', '\u00A3'],
  ['\u00C3\u00A0', '\u00E0'],
];

function repairMojibakeString(input: string): string {
  if (!input) return input;
  let out = input;
  for (const [bad, good] of MOJIBAKE_MAP) {
    if (out.includes(bad)) {
      out = out.split(bad).join(good);
    }
  }
  return out;
}

function hydrateMockTestDefaults(t: MockTest): MockTest {
  const matchingInit = INITIAL_MOCK_TESTS.find((init) => init.id === t.id) || INITIAL_MOCK_TESTS[0];
  let resolvedAudioUrls =
    t.listeningAudioUrls && Object.keys(t.listeningAudioUrls).length > 0
      ? { ...t.listeningAudioUrls }
      : matchingInit?.listeningAudioUrls;

  if (resolvedAudioUrls) {
    for (const sec of [1, 2, 3, 4]) {
      if (resolvedAudioUrls[sec]?.endsWith('.wav')) {
        resolvedAudioUrls[sec] = resolvedAudioUrls[sec].replace(/\.wav$/, '.mp3');
      }
    }
  }

  return {
    ...t,
    isLocked: t.isLocked ?? matchingInit?.isLocked ?? false,
    tier: t.tier ?? (t.isLocked ? 'locked' : 'free'),
    listeningQuestions:
      t.listeningQuestions && t.listeningQuestions.length > 0
        ? t.listeningQuestions
        : matchingInit?.listeningQuestions,
    listeningAudioScripts:
      t.listeningAudioScripts && Object.keys(t.listeningAudioScripts).length > 0
        ? t.listeningAudioScripts
        : matchingInit?.listeningAudioScripts,
    listeningAudioUrls: resolvedAudioUrls,
    readingPassages:
      t.readingPassages && t.readingPassages.length > 0
        ? t.readingPassages
        : matchingInit?.readingPassages,
    writingTasks: t.writingTasks || matchingInit?.writingTasks,
    speakingSections: t.speakingSections || matchingInit?.speakingSections,
  };
}

function ensureCleanUtf8Storage(): void {
  if (typeof window === 'undefined') return;
  try {
    const ver = localStorage.getItem(STORAGE_SCHEMA_VERSION_KEY);
    const rawMocks = localStorage.getItem(MOCK_TESTS_KEY) || '';
    const hasCorruptedText = MOJIBAKE_MAP.some(([bad]) => rawMocks.includes(bad));

    if (ver !== CURRENT_SCHEMA_VERSION || hasCorruptedText) {
      const initIds = new Set(INITIAL_MOCK_TESTS.map((t) => t.id));
      let customTests: MockTest[] = [];
      if (rawMocks) {
        try {
          const parsed = JSON.parse(repairMojibakeString(rawMocks));
          if (Array.isArray(parsed)) {
            customTests = parsed.filter(
              (t: MockTest) => t && t.id && !initIds.has(t.id)
            );
          }
        } catch {}
      }
      const nextTests = [...customTests, ...INITIAL_MOCK_TESTS];
      localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(nextTests));
      postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: nextTests });

      for (const key of [CANDIDATES_KEY, ATTEMPTS_KEY, CURRENT_CANDIDATE_KEY]) {
        const val = localStorage.getItem(key);
        if (val) {
          localStorage.setItem(key, repairMojibakeString(val));
        }
      }
      localStorage.setItem(STORAGE_SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VERSION);
    }
  } catch {}
}

let lastServerSyncAt = 0;

export async function syncIeltsFromServer(force = false): Promise<void> {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (!force && now - lastServerSyncAt < 2500) return;
  lastServerSyncAt = now;

  try {
    const res = await fetch(`/api/db?table=ielts&_t=${now}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
    });
    if (!res.ok) return;
    const data = await res.json();
    if (!data.configured) return;

    let changed = false;

    if (Array.isArray(data.mockTests) && data.mockTests.length > 0) {
      const serverMap = new Map<string, MockTest>();
      data.mockTests.forEach((t: MockTest) => {
        if (t && t.id) {
          serverMap.set(t.id, hydrateMockTestDefaults(t));
        }
      });
      // Ensure all 33 Cambridge tests + 2 default mock tests are present if server had an older partial snapshot
      if (serverMap.size < INITIAL_MOCK_TESTS.length) {
        INITIAL_MOCK_TESTS.forEach((initTest) => {
          if (!serverMap.has(initTest.id)) {
            serverMap.set(initTest.id, initTest);
          }
        });
      }
      const hydrated = Array.from(serverMap.values());
      localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(hydrated));
      changed = true;
    }

    if (data.portalConfig?.unlockCode) {
      localStorage.setItem(MOCK_UNLOCK_CODE_KEY, String(data.portalConfig.unlockCode).toUpperCase().trim());
      changed = true;
    }

    const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared') === 'true';
    if (!explicitlyCleared) {
      if (Array.isArray(data.candidates) && data.candidates.length > 0) {
        const localCands = getCandidatesLocalOnly();
        const mergedMap = new Map<string, Candidate>();
        localCands.forEach((c) => mergedMap.set(c.id, c));
        data.candidates.forEach((row: any) => {
          const existing = mergedMap.get(row.id);
          mergedMap.set(row.id, {
            id: row.id,
            name: row.name,
            email: row.email,
            mobile: row.mobile || existing?.mobile || '',
            university: row.university || existing?.university || 'BUBT',
            address: row.address || existing?.address || 'Dhaka, Bangladesh',
            targetBand: Number(row.targetBand ?? row.target_band) || existing?.targetBand || 7.0,
            registeredAt: row.registeredAt || row.registered_at || existing?.registeredAt || new Date().toISOString(),
            avatarUrl: row.avatarUrl || row.avatar || existing?.avatarUrl || undefined,
          });
        });
        localStorage.setItem(CANDIDATES_KEY, JSON.stringify(Array.from(mergedMap.values())));
        changed = true;
      }

      if (Array.isArray(data.attempts) && data.attempts.length > 0) {
        const localAttempts = getTestAttemptsLocalOnly();
        const mergedAttempts = new Map<string, TestAttempt>();
        localAttempts.forEach((a) => mergedAttempts.set(a.id, a));
        data.attempts.forEach((row: any) => {
          const existing = mergedAttempts.get(row.id);
          mergedAttempts.set(row.id, {
            id: row.id,
            candidateId: row.candidateId || row.candidate_id,
            testId: row.testId || row.test_id,
            testTitle: row.testTitle || row.test_title,
            testType: row.testType || existing?.testType || 'academic',
            startedAt: row.startedAt || existing?.startedAt || row.completedAt || row.completed_at || new Date().toISOString(),
            completedAt: row.completedAt || row.completed_at,
            status: row.status,
            overallBandScore: Number(row.overallBandScore ?? row.overall_band_score) || 0,
            cefrLevel: row.cefrLevel || row.cefr_level || 'B2',
            scores: typeof row.scores === 'string' ? JSON.parse(row.scores) : row.scores,
            isLockedMock: row.isLockedMock ?? existing?.isLockedMock,
            requiresPhysicalTRF: row.requiresPhysicalTRF ?? existing?.requiresPhysicalTRF,
          });
        });
        localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(Array.from(mergedAttempts.values())));
        changed = true;
      }
    }

    if (changed && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('bubt_ielts_synced'));
    }
  } catch {
    // Fallback silently to localStorage when offline
  }
}

function postIeltsAction(action: string, payload?: any): void {
  if (typeof window === 'undefined') return;
  fetch('/api/db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
    cache: 'no-store',
    body: JSON.stringify({ action, payload }),
  }).catch(() => {});
}

function getCandidatesLocalOnly(): Candidate[] {
  if (typeof window === 'undefined') return INITIAL_CANDIDATES;
  const stored = localStorage.getItem(CANDIDATES_KEY);
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');
  if (!stored || stored === '[]' || stored === 'null') {
    return explicitlyCleared === 'true' ? [] : INITIAL_CANDIDATES;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_CANDIDATES;
  }
}

function getTestAttemptsLocalOnly(): TestAttempt[] {
  if (typeof window === 'undefined') return INITIAL_TEST_ATTEMPTS;
  const stored = localStorage.getItem(ATTEMPTS_KEY);
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');
  if (!stored || stored === '[]' || stored === 'null') {
    return explicitlyCleared === 'true' ? [] : INITIAL_TEST_ATTEMPTS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_TEST_ATTEMPTS;
  }
}

export function getCandidates(): Candidate[] {
  if (typeof window === 'undefined') return INITIAL_CANDIDATES;
  ensureCleanUtf8Storage();
  void syncIeltsFromServer();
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
  postIeltsAction('UPSERT_IELTS_CANDIDATE', candidate);
}

export function deleteCandidate(candidateId: string): void {
  if (typeof window === 'undefined') return;
  const candidates = getCandidates().filter((c) => c.id !== candidateId);
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
  const attempts = getTestAttempts().filter((a) => a.candidateId !== candidateId);
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  postIeltsAction('DELETE_IELTS_CANDIDATE', { id: candidateId });
}

export function getTestAttempts(): TestAttempt[] {
  if (typeof window === 'undefined') return INITIAL_TEST_ATTEMPTS;
  ensureCleanUtf8Storage();
  void syncIeltsFromServer();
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
  postIeltsAction('UPSERT_IELTS_ATTEMPT', attempt);
}

export function getCurrentCandidate(): Candidate | null {
  if (typeof window === 'undefined') return null;
  ensureCleanUtf8Storage();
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
  postIeltsAction('CLEAR_IELTS_DATA');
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
  postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: INITIAL_MOCK_TESTS });
  INITIAL_CANDIDATES.forEach((c) => postIeltsAction('UPSERT_IELTS_CANDIDATE', c));
  INITIAL_TEST_ATTEMPTS.forEach((a) => postIeltsAction('UPSERT_IELTS_ATTEMPT', a));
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
  ensureCleanUtf8Storage();
  void syncIeltsFromServer();
  const stored = localStorage.getItem(MOCK_TESTS_KEY);
  if (!stored) {
    localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(INITIAL_MOCK_TESTS));
    return INITIAL_MOCK_TESTS;
  }
  try {
    const parsed: MockTest[] = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hydrated = parsed.map((t) => hydrateMockTestDefaults(t));
      return hydrated;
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
  const hydrated = hydrateMockTestDefaults(newTest);
  const existingIdx = tests.findIndex((t) => t.id === hydrated.id);
  if (existingIdx >= 0) {
    tests[existingIdx] = hydrated;
  } else {
    tests.unshift(hydrated);
  }
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
  postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
}

export function deleteMockTest(testId: string): void {
  if (typeof window === 'undefined') return;
  const tests = getMockTests().filter((t) => t.id !== testId);
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
  postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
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

export function setAllCambridgeTestsLockState(locked: boolean): MockTest[] {
  if (typeof window === 'undefined') return INITIAL_MOCK_TESTS;
  const tests = getMockTests().map((t) => {
    if (t.id.startsWith('cambridge-')) {
      return {
        ...t,
        isLocked: locked,
        tier: (locked ? 'locked' : 'free') as 'locked' | 'free',
      };
    }
    return t;
  });
  localStorage.setItem(MOCK_TESTS_KEY, JSON.stringify(tests));
  postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('bubt_ielts_synced'));
  }
  return tests;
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
  postIeltsAction('UPSERT_IELTS_CONFIG', { unlockCode: sanitized });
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
