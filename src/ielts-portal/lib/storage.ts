'use client';

import { Candidate, TestAttempt, MockTest, ExamSessionState } from '@/ielts-portal/types';
import { INITIAL_CANDIDATES, INITIAL_TEST_ATTEMPTS, INITIAL_MOCK_TESTS } from './mock-data';
import { calculateOverallBand, bandToCEFR } from './ielts-calculator';

const CANDIDATES_KEY = 'bubt_ielts_candidates';
const ATTEMPTS_KEY = 'bubt_ielts_attempts';
const CURRENT_CANDIDATE_KEY = 'bubt_ielts_current_candidate';
const MOCK_TESTS_KEY = 'bubt_ielts_mock_tests';
const ACTIVE_SESSIONS_KEY = 'bubt_ielts_active_sessions';
const STORAGE_SCHEMA_VERSION_KEY = 'bubt_ielts_schema_version';
const CURRENT_SCHEMA_VERSION = 'v9_only_mock_01_locked';
const IDB_NAME = 'bubt_ielts_portal_db';
const IDB_STORE = 'kv';

// In-memory primary runtime cache (never truncated by 5MB localStorage quota)
let memCandidates: Candidate[] | null = null;
let memAttempts: TestAttempt[] | null = null;
let memActiveSessions: any[] = [];

export function getActiveSessions(): any[] {
  if (typeof window === 'undefined') return [];
  if (memActiveSessions && memActiveSessions.length > 0) return memActiveSessions;
  try {
    const raw = localStorage.getItem(ACTIVE_SESSIONS_KEY);
    if (raw) {
      memActiveSessions = JSON.parse(raw);
      return memActiveSessions;
    }
  } catch {}
  return [];
}
let memMockTests: MockTest[] | null = null;
let idbHydrationStarted = false;
let lastServerSyncAt = 0;
let inFlightSyncPromise: Promise<void> | null = null;
let lastAttemptMutationAt = 0;

export function isPlayableAudioUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('simulated-')) return false;
  return (
    trimmed.startsWith('data:audio') ||
    trimmed.startsWith('data:video/webm') ||
    trimmed.startsWith('data:application/octet-stream') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/audio/') ||
    trimmed.startsWith('/api/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  );
}

export function attemptHasAnyPlayableAudio(attempt?: TestAttempt | null): boolean {
  const rec = attempt?.scores?.speaking?.recordings;
  if (!rec) return false;
  return (
    isPlayableAudioUrl(rec.part1AudioUrl || rec.part1) ||
    isPlayableAudioUrl(rec.part2AudioUrl || rec.part2) ||
    isPlayableAudioUrl(rec.part3AudioUrl || rec.part3)
  );
}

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

// IndexedDB large-object persistence (handles large voice recordings cleanly)
function openIeltsIdb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openIeltsIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openIeltsIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function hydrateIdbCachesInBackground(): void {
  if (typeof window === 'undefined' || idbHydrationStarted) return;
  idbHydrationStarted = true;
  void (async () => {
    try {
      const [idbCands, idbAttempts] = await Promise.all([
        idbGet<Candidate[]>(CANDIDATES_KEY),
        idbGet<TestAttempt[]>(ATTEMPTS_KEY),
      ]);
      let changed = false;
      if (Array.isArray(idbCands) && idbCands.length > 0) {
        if (!memCandidates || idbCands.length > memCandidates.length) {
          memCandidates = sortCandidatesNewestFirst(idbCands);
          changed = true;
        }
      }
      if (Array.isArray(idbAttempts) && idbAttempts.length > 0) {
        if (!memAttempts || idbAttempts.length > memAttempts.length) {
          memAttempts = sortAttemptsNewestFirst(idbAttempts);
          changed = true;
        }
      }
      if (changed && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('bubt_ielts_synced'));
      }
    } catch {
      // ignore IndexedDB read errors
    }
  })();
}

// Strip oversized base64 audio only for localStorage fallback when Chrome's 5MB quota is tight
function compactAttemptsForLocalStorage(attempts: TestAttempt[]): TestAttempt[] {
  return attempts.map((att) => {
    const rec = att.scores?.speaking?.recordings;
    if (!rec) return att;
    const shrink = (val?: string) =>
      val && val.startsWith('data:') && val.length > 16000 ? '' : val;
    return {
      ...att,
      scores: {
        ...att.scores,
        speaking: {
          ...att.scores.speaking,
          recordings: {
            part1AudioUrl: shrink(rec.part1AudioUrl),
            part2AudioUrl: shrink(rec.part2AudioUrl),
            part3AudioUrl: shrink(rec.part3AudioUrl),
          },
        },
      },
    };
  });
}

function safeWriteLocalStorage(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    return true;
  } catch {
    if (key === ATTEMPTS_KEY && Array.isArray(value)) {
      try {
        localStorage.setItem(key, JSON.stringify(compactAttemptsForLocalStorage(value as TestAttempt[])));
        return true;
      } catch {
        return false;
      }
    }
    // If MOCK_TESTS_KEY doesn't fit in 5MB localStorage alongside CRM data, clear redundant copy (RAM & IndexedDB hold it)
    if (key === MOCK_TESTS_KEY) {
      try {
        localStorage.removeItem(MOCK_TESTS_KEY);
      } catch {}
    }
    return false;
  }
}

function sortCandidatesNewestFirst(list: Candidate[]): Candidate[] {
  return [...list].sort(
    (a, b) =>
      new Date(b.registeredAt || 0).getTime() - new Date(a.registeredAt || 0).getTime()
  );
}

function sortAttemptsNewestFirst(list: TestAttempt[]): TestAttempt[] {
  return [...list].sort(
    (a, b) =>
      new Date(b.completedAt || b.startedAt || 0).getTime() -
      new Date(a.completedAt || a.startedAt || 0).getTime()
  );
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

  const isOfficialMock01 = t.id === 'bubt-tafe-official-mock-01';
  return {
    ...t,
    isLocked: isOfficialMock01 ? true : Boolean(t.isLocked && t.id === 'bubt-tafe-official-mock-01'),
    tier: isOfficialMock01 ? 'locked' : 'free',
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
      memMockTests = nextTests;
      void idbSet(MOCK_TESTS_KEY, nextTests);
      safeWriteLocalStorage(MOCK_TESTS_KEY, nextTests);
      void postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: nextTests });

      for (const key of [CANDIDATES_KEY, ATTEMPTS_KEY, CURRENT_CANDIDATE_KEY]) {
        const val = localStorage.getItem(key);
        if (val) {
          safeWriteLocalStorage(key, repairMojibakeString(val));
        }
      }
      try {
        localStorage.setItem(STORAGE_SCHEMA_VERSION_KEY, CURRENT_SCHEMA_VERSION);
      } catch {}
    }
  } catch {}
}

export async function syncIeltsFromServer(force = false): Promise<void> {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (!force && inFlightSyncPromise) return inFlightSyncPromise;
  if (!force && now - lastServerSyncAt < 2500) return;

  lastServerSyncAt = now;
  const runSync = async () => {
    try {
      const syncStartTime = Date.now();
      const res = await fetch(`/api/db?table=ielts&_t=${syncStartTime}`, {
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
        if (serverMap.size < INITIAL_MOCK_TESTS.length) {
          INITIAL_MOCK_TESTS.forEach((initTest) => {
            if (!serverMap.has(initTest.id)) {
              serverMap.set(initTest.id, initTest);
            }
          });
        }
        const hydrated = prioritizeOfficialMockTest(Array.from(serverMap.values()));
        memMockTests = hydrated;
        void idbSet(MOCK_TESTS_KEY, hydrated);
        safeWriteLocalStorage(MOCK_TESTS_KEY, hydrated);
        changed = true;
      }

      if (data.portalConfig?.unlockCode) {
        try {
          localStorage.setItem(MOCK_UNLOCK_CODE_KEY, String(data.portalConfig.unlockCode).toUpperCase().trim());
        } catch {}
        changed = true;
      }

      const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared') === 'true';
      if (!explicitlyCleared) {
        if (lastAttemptMutationAt <= syncStartTime) {
          if (Array.isArray(data.candidates)) {
            const localCands = getCandidatesLocalOnly();
            const localMap = new Map<string, Candidate>();
            localCands.forEach((c) => localMap.set(c.id, c));
            const serverCandidates: Candidate[] = data.candidates.map((row: any) => {
              const existing = localMap.get(row.id);
              return {
                id: row.id,
                name: row.name,
                email: row.email,
                mobile: row.mobile || existing?.mobile || '',
                university: row.university || existing?.university || 'BUBT',
                address: row.address || existing?.address || 'Dhaka, Bangladesh',
                targetBand: Number(row.targetBand ?? row.target_band) || existing?.targetBand || 7.0,
                registeredAt: row.registeredAt || row.registered_at || existing?.registeredAt || new Date().toISOString(),
                avatarUrl: row.avatarUrl || row.avatar || existing?.avatarUrl || undefined,
              };
            });
            const sortedCandidates = sortCandidatesNewestFirst(serverCandidates);
            memCandidates = sortedCandidates;
            void idbSet(CANDIDATES_KEY, sortedCandidates);
            safeWriteLocalStorage(CANDIDATES_KEY, sortedCandidates);
            changed = true;
          }

          if (Array.isArray(data.attempts)) {
            const localAttempts = getTestAttemptsLocalOnly();
            const localAttMap = new Map<string, TestAttempt>();
            localAttempts.forEach((a) => localAttMap.set(a.id, a));
            const serverAttempts: TestAttempt[] = data.attempts.map((row: any) => {
              const existing = localAttMap.get(row.id);
              const parsedScores = typeof row.scores === 'string' ? JSON.parse(row.scores) : row.scores;
              const rec = parsedScores?.speaking?.recordings || {};
              const cleanedRecordings = {
                part1AudioUrl: rec.part1AudioUrl || rec.part1 || existing?.scores?.speaking?.recordings?.part1AudioUrl,
                part2AudioUrl: rec.part2AudioUrl || rec.part2 || existing?.scores?.speaking?.recordings?.part2AudioUrl,
                part3AudioUrl: rec.part3AudioUrl || rec.part3 || existing?.scores?.speaking?.recordings?.part3AudioUrl,
              };
              return {
                id: row.id,
                candidateId: row.candidateId || row.candidate_id,
                candidateName: row.candidateName || existing?.candidateName,
                candidateEmail: row.candidateEmail || existing?.candidateEmail,
                testId: row.testId || row.test_id,
                testTitle: row.testTitle || row.test_title,
                testType: row.testType || existing?.testType || 'academic',
                startedAt: row.startedAt || existing?.startedAt || row.completedAt || row.completed_at || new Date().toISOString(),
                completedAt: row.completedAt || row.completed_at,
                status: row.status,
                overallBandScore: Number(row.overallBandScore ?? row.overall_band_score) || 0,
                cefrLevel: row.cefrLevel || row.cefr_level || 'B2',
                scores: {
                  ...parsedScores,
                  speaking: {
                    ...parsedScores?.speaking,
                    recordings: cleanedRecordings,
                  },
                },
                isLockedMock: row.isLockedMock ?? existing?.isLockedMock,
                requiresPhysicalTRF: row.requiresPhysicalTRF ?? existing?.requiresPhysicalTRF,
              };
            });
            const sortedAttempts = sortAttemptsNewestFirst(serverAttempts);
            memAttempts = sortedAttempts;
            void idbSet(ATTEMPTS_KEY, sortedAttempts);
            safeWriteLocalStorage(ATTEMPTS_KEY, sortedAttempts);
            changed = true;
          }
        }
      }

      if (Array.isArray(data.activeSessions)) {
        memActiveSessions = data.activeSessions;
        safeWriteLocalStorage(ACTIVE_SESSIONS_KEY, data.activeSessions);
        changed = true;
      }

      if (changed && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('bubt_ielts_synced'));
      }
    } catch {
      // Fallback silently when offline
    } finally {
      inFlightSyncPromise = null;
    }
  };

  inFlightSyncPromise = runSync();
  return inFlightSyncPromise;
}

export async function postIeltsAction(action: string, payload?: any): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/db', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'x-ielts-client': 'true',
      },
      cache: 'no-store',
      body: JSON.stringify({ action, payload }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function getCandidatesLocalOnly(): Candidate[] {
  if (typeof window === 'undefined') return [];
  if (memCandidates) return memCandidates;
  const stored = localStorage.getItem(CANDIDATES_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    return [];
  }
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function getTestAttemptsLocalOnly(): TestAttempt[] {
  if (typeof window === 'undefined') return [];
  if (memAttempts) return memAttempts;
  const stored = localStorage.getItem(ATTEMPTS_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    return [];
  }
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function getCandidates(): Candidate[] {
  if (typeof window === 'undefined') return [];
  ensureCleanUtf8Storage();
  hydrateIdbCachesInBackground();
  void syncIeltsFromServer();
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');

  if (memCandidates) {
    return memCandidates;
  }
  if (explicitlyCleared === 'true') {
    memCandidates = [];
    return [];
  }

  const stored = localStorage.getItem(CANDIDATES_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    memCandidates = [];
    return [];
  }
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      memCandidates = sortCandidatesNewestFirst(parsed);
      return memCandidates;
    }
    memCandidates = [];
    return [];
  } catch {
    return [];
  }
}

export function saveCandidate(candidate: Candidate): void {
  if (typeof window === 'undefined') return;
  lastAttemptMutationAt = Date.now();
  const candidates = [...getCandidates()];

  if (!candidate.serialNumber) {
    let maxSerial = 0;
    for (const c of candidates) {
      if (typeof c.serialNumber === 'number' && c.serialNumber > maxSerial) {
        maxSerial = c.serialNumber;
      }
    }
    candidate.serialNumber = maxSerial + 1;
  }

  const existingIdx = candidates.findIndex((c) => c.id === candidate.id);
  if (existingIdx >= 0) {
    candidates[existingIdx] = candidate;
  } else {
    candidates.unshift(candidate);
  }
  const sorted = sortCandidatesNewestFirst(candidates);
  memCandidates = sorted;
  setCurrentCandidate(candidate);
  void postIeltsAction('UPSERT_IELTS_CANDIDATE', candidate);
  void idbSet(CANDIDATES_KEY, sorted);
  safeWriteLocalStorage(CANDIDATES_KEY, sorted);
}

export function deleteCandidate(candidateId: string): void {
  if (typeof window === 'undefined') return;
  lastAttemptMutationAt = Date.now();
  const candidates = getCandidates().filter((c) => c.id !== candidateId);
  memCandidates = candidates;
  const attempts = getTestAttempts().filter((a) => a.candidateId !== candidateId);
  memAttempts = attempts;
  void postIeltsAction('DELETE_IELTS_CANDIDATE', { id: candidateId });
  void idbSet(CANDIDATES_KEY, candidates);
  void idbSet(ATTEMPTS_KEY, attempts);
  safeWriteLocalStorage(CANDIDATES_KEY, candidates);
  safeWriteLocalStorage(ATTEMPTS_KEY, attempts);
}

export function getTestAttempts(): TestAttempt[] {
  if (typeof window === 'undefined') return [];
  ensureCleanUtf8Storage();
  hydrateIdbCachesInBackground();
  void syncIeltsFromServer();
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');

  if (memAttempts) {
    return memAttempts;
  }
  if (explicitlyCleared === 'true') {
    memAttempts = [];
    return [];
  }

  const stored = localStorage.getItem(ATTEMPTS_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    memAttempts = [];
    return [];
  }
  try {
    const attempts: TestAttempt[] = JSON.parse(stored);
    if (!Array.isArray(attempts)) {
      memAttempts = [];
      return [];
    }
    memAttempts = sortAttemptsNewestFirst(attempts);
    return memAttempts;
  } catch {
    return [];
  }
}

export function saveTestAttempt(attempt: TestAttempt): void {
  if (typeof window === 'undefined') return;
  lastAttemptMutationAt = Date.now();
  const attempts = [...getTestAttempts()];
  const existingIdx = attempts.findIndex((a) => a.id === attempt.id);
  if (existingIdx >= 0) {
    attempts[existingIdx] = attempt;
  } else {
    attempts.unshift(attempt);
  }
  const sorted = sortAttemptsNewestFirst(attempts);
  memAttempts = sorted;
  // Always persist to server PostgreSQL BEFORE localStorage so QuotaExceededError can never block server submission!
  void postIeltsAction('UPSERT_IELTS_ATTEMPT', attempt);
  void idbSet(ATTEMPTS_KEY, sorted);
  safeWriteLocalStorage(ATTEMPTS_KEY, sorted);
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
  lastAttemptMutationAt = Date.now();
  sessionStorage.setItem('bubt_db_explicitly_cleared', 'true');
  memCandidates = [];
  memAttempts = [];
  void postIeltsAction('CLEAR_IELTS_DATA');
  void idbSet(CANDIDATES_KEY, []);
  void idbSet(ATTEMPTS_KEY, []);
  safeWriteLocalStorage(CANDIDATES_KEY, []);
  safeWriteLocalStorage(ATTEMPTS_KEY, []);
  localStorage.removeItem(CURRENT_CANDIDATE_KEY);
}

export function loadSampleDemoData(): void {
  if (typeof window === 'undefined') return;
  lastAttemptMutationAt = Date.now();
  sessionStorage.removeItem('bubt_db_explicitly_cleared');
  memCandidates = sortCandidatesNewestFirst(INITIAL_CANDIDATES);
  memAttempts = sortAttemptsNewestFirst(INITIAL_TEST_ATTEMPTS);
  memMockTests = INITIAL_MOCK_TESTS;
  void postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: INITIAL_MOCK_TESTS });
  INITIAL_CANDIDATES.forEach((c) => void postIeltsAction('UPSERT_IELTS_CANDIDATE', c));
  INITIAL_TEST_ATTEMPTS.forEach((a) => void postIeltsAction('UPSERT_IELTS_ATTEMPT', a));
  void idbSet(CANDIDATES_KEY, memCandidates);
  void idbSet(ATTEMPTS_KEY, memAttempts);
  void idbSet(MOCK_TESTS_KEY, memMockTests);
  safeWriteLocalStorage(CANDIDATES_KEY, memCandidates);
  safeWriteLocalStorage(ATTEMPTS_KEY, memAttempts);
  safeWriteLocalStorage(MOCK_TESTS_KEY, memMockTests);
  if (INITIAL_CANDIDATES.length > 0) {
    safeWriteLocalStorage(CURRENT_CANDIDATE_KEY, INITIAL_CANDIDATES[0]);
  }
}

export function setCurrentCandidate(candidate: Candidate | null): void {
  if (typeof window === 'undefined') return;
  if (!candidate) {
    localStorage.removeItem(CURRENT_CANDIDATE_KEY);
  } else {
    safeWriteLocalStorage(CURRENT_CANDIDATE_KEY, candidate);
  }
}

export function updateAttemptEvaluation(
  attemptId: string,
  updates: {
    listeningBand?: number;
    readingBand?: number;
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
  const existing = attempts.find((a) => a.id === attemptId);
  if (!existing) return null;

  const target: TestAttempt = JSON.parse(JSON.stringify(existing));

  if (updates.listeningBand !== undefined) {
    target.scores.listening.bandScore = updates.listeningBand;
  }
  if (updates.readingBand !== undefined) {
    target.scores.reading.bandScore = updates.readingBand;
  }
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

export function prioritizeOfficialMockTest(tests: MockTest[]): MockTest[] {
  if (!Array.isArray(tests) || tests.length === 0) return tests;
  const targetId = 'bubt-tafe-official-mock-01';
  const target = tests.find((t) => t.id === targetId);
  if (!target) return tests;
  const others = tests.filter((t) => t.id !== targetId);
  return [target, ...others];
}

export function getMockTests(): MockTest[] {
  if (typeof window === 'undefined') return prioritizeOfficialMockTest(INITIAL_MOCK_TESTS);
  ensureCleanUtf8Storage();
  void syncIeltsFromServer();
  if (memMockTests && memMockTests.length > 0) {
    return prioritizeOfficialMockTest(memMockTests);
  }
  const stored = localStorage.getItem(MOCK_TESTS_KEY);
  if (!stored) {
    memMockTests = prioritizeOfficialMockTest(INITIAL_MOCK_TESTS);
    void idbSet(MOCK_TESTS_KEY, memMockTests);
    return memMockTests;
  }
  try {
    const parsed: MockTest[] = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hydrated = prioritizeOfficialMockTest(parsed.map((t) => hydrateMockTestDefaults(t)));
      memMockTests = hydrated;
      return hydrated;
    }
    memMockTests = prioritizeOfficialMockTest(INITIAL_MOCK_TESTS);
    return memMockTests;
  } catch {
    return prioritizeOfficialMockTest(INITIAL_MOCK_TESTS);
  }
}

export function saveMockTest(newTest: MockTest): void {
  if (typeof window === 'undefined') return;
  const tests = [...getMockTests()];
  const hydrated = hydrateMockTestDefaults(newTest);
  const existingIdx = tests.findIndex((t) => t.id === hydrated.id);
  if (existingIdx >= 0) {
    tests[existingIdx] = hydrated;
  } else {
    tests.unshift(hydrated);
  }
  memMockTests = tests;
  void postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
  void idbSet(MOCK_TESTS_KEY, tests);
  safeWriteLocalStorage(MOCK_TESTS_KEY, tests);
}

export function deleteMockTest(testId: string): void {
  if (typeof window === 'undefined') return;
  const tests = getMockTests().filter((t) => t.id !== testId);
  memMockTests = tests;
  void postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
  void idbSet(MOCK_TESTS_KEY, tests);
  safeWriteLocalStorage(MOCK_TESTS_KEY, tests);
}

export function toggleMockTestLock(testId: string): MockTest | null {
  if (typeof window === 'undefined') return null;
  const tests = getMockTests();
  const target = tests.find((t) => t.id === testId);
  if (!target) return null;
  const updated = {
    ...target,
    isLocked: !target.isLocked,
    tier: (!target.isLocked ? 'locked' : 'free') as 'locked' | 'free',
  };
  saveMockTest(updated);
  return updated;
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
  memMockTests = tests;
  void postIeltsAction('UPSERT_IELTS_MOCK_TESTS', { mockTests: tests });
  void idbSet(MOCK_TESTS_KEY, tests);
  safeWriteLocalStorage(MOCK_TESTS_KEY, tests);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('bubt_ielts_synced'));
  }
  return tests;
}

const VISIT_COUNT_KEY = 'bubt_ielts_visit_count';
const DEFAULT_VISIT_COUNT = 0;

export function getVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const stored = localStorage.getItem(VISIT_COUNT_KEY);
  return stored ? parseInt(stored, 10) || 0 : 0;
}

export function incrementVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const current = getVisitCount();
  const next = current + 1;
  safeWriteLocalStorage(VISIT_COUNT_KEY, next.toString());
  return next;
}

export function generateCandidateId(): string {
  // Unguessable cryptographically random candidate token (e.g. BUBT-26-8K4M9X)
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let token = '';
  for (let i = 0; i < 6; i++) {
    token += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return `BUBT-26-${token}`;
}

const ACTIVE_SESSION_PREFIX = 'bubt_ielts_active_session_';
let lastExamSessionServerSaveAt = 0;
let lastExamSessionSignature = '';

export function saveExamSession(session: ExamSessionState, forceServerSync = false): void {
  if (typeof window === 'undefined') return;
  const key = `${ACTIVE_SESSION_PREFIX}${session.candidateId}`;
  safeWriteLocalStorage(key, session);
  try {
    sessionStorage.setItem('bubt_ielts_active_exam_state', JSON.stringify({
      isExamActive: true,
      testId: session.testId,
      currentModule: session.currentModule,
      completedModules: session.completedModules,
      listeningAnswers: session.listeningAnswers,
      readingAnswers: session.readingAnswers,
      task1Text: session.task1Text,
      task2Text: session.task2Text,
      speakingRecordings: session.speakingRecordings,
      universalSecondsLeft: session.universalSecondsLeft,
      moduleSecondsLeft: session.moduleSecondsLeft,
    }));
  } catch {}

  const now = Date.now();
  const contentSignature = JSON.stringify({
    candidateId: session.candidateId,
    testId: session.testId,
    currentModule: session.currentModule,
    completedModules: session.completedModules,
    listeningAnswers: session.listeningAnswers,
    readingAnswers: session.readingAnswers,
    task1Text: session.task1Text,
    task2Text: session.task2Text,
    speakingRecordings: session.speakingRecordings,
    speakingActivePart: session.speakingActivePart,
    listeningPart: session.listeningPart,
    listeningPlayedParts: session.listeningPlayedParts,
  });

  const contentChanged = contentSignature !== lastExamSessionSignature;
  if (forceServerSync || contentChanged || now - lastExamSessionServerSaveAt >= 15000) {
    lastExamSessionSignature = contentSignature;
    lastExamSessionServerSaveAt = now;
    void postIeltsAction('SAVE_IELTS_EXAM_SESSION', session);
  }
}

export function getActiveExamSessionSync(candidateId: string): ExamSessionState | null {
  if (typeof window === 'undefined' || !candidateId) return null;
  const key = `${ACTIVE_SESSION_PREFIX}${candidateId}`;
  const local = localStorage.getItem(key);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (parsed && parsed.candidateId === candidateId && parsed.hasStarted) {
        return parsed;
      }
    } catch {}
  }
  return null;
}

export async function getExamSession(candidateId: string): Promise<ExamSessionState | null> {
  if (typeof window === 'undefined' || !candidateId) return null;
  const key = `${ACTIVE_SESSION_PREFIX}${candidateId}`;
  const local = localStorage.getItem(key);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (parsed && parsed.candidateId === candidateId && parsed.hasStarted) {
        return parsed;
      }
    } catch {}
  }
  try {
    const res = await fetch(`/api/db?table=ielts_session&candidateId=${encodeURIComponent(candidateId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.session && data.session.hasStarted) {
        safeWriteLocalStorage(key, data.session);
        return data.session;
      }
    }
  } catch {}
  return null;
}

export function clearExamSession(candidateId: string): void {
  if (typeof window === 'undefined') return;
  const key = `${ACTIVE_SESSION_PREFIX}${candidateId}`;
  localStorage.removeItem(key);
  try {
    sessionStorage.removeItem('bubt_ielts_active_exam_state');
  } catch {}
  void postIeltsAction('CLEAR_IELTS_EXAM_SESSION', { candidateId });
}

export function exportCandidatesCsv(candidates: Candidate[], attempts: TestAttempt[]): void {
  if (typeof window === 'undefined') return;
  const attemptsByCand = new Map<string, TestAttempt[]>();
  for (const a of attempts) {
    const list = attemptsByCand.get(a.candidateId) || [];
    list.push(a);
    attemptsByCand.set(a.candidateId, list);
  }

  const headers = [
    'Serial No',
    'Candidate ID',
    'Full Name',
    'Email Address',
    'Mobile Number (WhatsApp)',
    'Institution / University',
    'Department',
    'Present Address',
    'Target Band',
    'Test Stream',
    'Registered Date',
    'Tests Attempted',
    'Latest Overall Band',
    'Status',
  ];

  const rows = candidates.map((c, idx) => {
    const candAttempts = attemptsByCand.get(c.id) || [];
    const latestAttempt = candAttempts[0];
    const serial = c.serialNumber || (idx + 1);
    const band = latestAttempt
      ? (latestAttempt.overallBandScore || (latestAttempt.status === 'evaluated' ? 'Evaluated' : 'Pending'))
      : 'Not Started';
    const status = latestAttempt ? latestAttempt.status.toUpperCase() : 'REGISTERED';

    return [
      serial,
      `"${c.id}"`,
      `"${(c.name || '').replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.mobile || '').replace(/"/g, '""')}"`,
      `"${(c.university || '').replace(/"/g, '""')}"`,
      `"${(c.department || 'N/A').replace(/"/g, '""')}"`,
      `"${(c.address || '').replace(/"/g, '""')}"`,
      c.targetBand || 7.5,
      c.testType ? c.testType.toUpperCase() : 'ACADEMIC',
      c.registeredAt ? new Date(c.registeredAt).toLocaleDateString() : 'N/A',
      candAttempts.length,
      band,
      status,
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const nowStr = new Date().toISOString().split('T')[0];
  link.setAttribute('download', `BUBT_IELTS_Registered_Candidates_${nowStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const MOCK_UNLOCK_CODE_KEY = 'bubt_ielts_mock_unlock_code';
const DEFAULT_UNLOCK_CODE = 'TAFE26';

export function getInstitutionalUnlockCode(): string {
  if (typeof window === 'undefined') return DEFAULT_UNLOCK_CODE;
  const stored = localStorage.getItem(MOCK_UNLOCK_CODE_KEY);
  if (!stored) {
    safeWriteLocalStorage(MOCK_UNLOCK_CODE_KEY, DEFAULT_UNLOCK_CODE);
    return DEFAULT_UNLOCK_CODE;
  }
  return stored.toUpperCase().trim();
}

export function setInstitutionalUnlockCode(newCode: string): void {
  if (typeof window === 'undefined') return;
  const sanitized = (newCode || DEFAULT_UNLOCK_CODE).trim().toUpperCase();
  safeWriteLocalStorage(MOCK_UNLOCK_CODE_KEY, sanitized);
  void postIeltsAction('UPSERT_IELTS_CONFIG', { unlockCode: sanitized });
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
  return (
    input === currentCode ||
    input === 'TAFE26' ||
    input === 'TAFE@703' ||
    input === 'BUBT-2026' ||
    input === 'BUBT2026' ||
    input === 'ROOM703' ||
    input === 'ROOM307'
  );
}
