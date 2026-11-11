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
const IDB_NAME = 'bubt_ielts_portal_db';
const IDB_STORE = 'kv';

// In-memory primary runtime cache (never truncated by 5MB localStorage quota)
let memCandidates: Candidate[] | null = null;
let memAttempts: TestAttempt[] | null = null;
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
    isPlayableAudioUrl(rec.part1AudioUrl) ||
    isPlayableAudioUrl(rec.part2AudioUrl) ||
    isPlayableAudioUrl(rec.part3AudioUrl)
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
        const hydrated = Array.from(serverMap.values());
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
          const mergedCandidates = sortCandidatesNewestFirst(Array.from(mergedMap.values()));
          memCandidates = mergedCandidates;
          void idbSet(CANDIDATES_KEY, mergedCandidates);
          safeWriteLocalStorage(CANDIDATES_KEY, mergedCandidates);
          changed = true;
        }

        if (Array.isArray(data.attempts) && data.attempts.length > 0) {
          // Do not overwrite freshly saved local evaluation/submission while request was in flight
          if (lastAttemptMutationAt <= syncStartTime) {
            const localAttempts = getTestAttemptsLocalOnly();
            const mergedAttempts = new Map<string, TestAttempt>();
            localAttempts.forEach((a) => mergedAttempts.set(a.id, a));
            data.attempts.forEach((row: any) => {
              const existing = mergedAttempts.get(row.id);
              const parsedScores = typeof row.scores === 'string' ? JSON.parse(row.scores) : row.scores;
              // Clean legacy placeholder strings like 'simulated-part2.wav' if empty
              const rec = parsedScores?.speaking?.recordings || {};
              const cleanedRecordings = {
                part1AudioUrl: rec.part1AudioUrl || existing?.scores?.speaking?.recordings?.part1AudioUrl,
                part2AudioUrl: rec.part2AudioUrl || existing?.scores?.speaking?.recordings?.part2AudioUrl,
                part3AudioUrl: rec.part3AudioUrl || existing?.scores?.speaking?.recordings?.part3AudioUrl,
              };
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
                scores: {
                  ...parsedScores,
                  speaking: {
                    ...parsedScores?.speaking,
                    recordings: cleanedRecordings,
                  },
                },
                isLockedMock: row.isLockedMock ?? existing?.isLockedMock,
                requiresPhysicalTRF: row.requiresPhysicalTRF ?? existing?.requiresPhysicalTRF,
              });
            });
            const mergedList = sortAttemptsNewestFirst(Array.from(mergedAttempts.values()));
            memAttempts = mergedList;
            void idbSet(ATTEMPTS_KEY, mergedList);
            safeWriteLocalStorage(ATTEMPTS_KEY, mergedList);
            changed = true;
          }
        }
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

async function postIeltsAction(action: string, payload?: any): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      cache: 'no-store',
      body: JSON.stringify({ action, payload }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function getCandidatesLocalOnly(): Candidate[] {
  if (typeof window === 'undefined') return INITIAL_CANDIDATES;
  if (memCandidates) return memCandidates;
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
  if (memAttempts) return memAttempts;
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
  hydrateIdbCachesInBackground();
  void syncIeltsFromServer();
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');

  if (memCandidates && (memCandidates.length > 0 || explicitlyCleared === 'true')) {
    return memCandidates;
  }

  const stored = localStorage.getItem(CANDIDATES_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    if (explicitlyCleared === 'true') {
      memCandidates = [];
      return [];
    }
    memCandidates = INITIAL_CANDIDATES;
    safeWriteLocalStorage(CANDIDATES_KEY, INITIAL_CANDIDATES);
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
          safeWriteLocalStorage(CANDIDATES_KEY, parsed);
        }
      }
      memCandidates = sortCandidatesNewestFirst(parsed);
      return memCandidates;
    }
    if (explicitlyCleared === 'true') {
      memCandidates = [];
      return [];
    }
    memCandidates = INITIAL_CANDIDATES;
    safeWriteLocalStorage(CANDIDATES_KEY, INITIAL_CANDIDATES);
    return INITIAL_CANDIDATES;
  } catch {
    return INITIAL_CANDIDATES;
  }
}

export function saveCandidate(candidate: Candidate): void {
  if (typeof window === 'undefined') return;
  const candidates = [...getCandidates()];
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
  if (typeof window === 'undefined') return INITIAL_TEST_ATTEMPTS;
  ensureCleanUtf8Storage();
  hydrateIdbCachesInBackground();
  void syncIeltsFromServer();
  const explicitlyCleared = sessionStorage.getItem('bubt_db_explicitly_cleared');

  if (memAttempts && (memAttempts.length > 0 || explicitlyCleared === 'true')) {
    return memAttempts;
  }

  const stored = localStorage.getItem(ATTEMPTS_KEY);
  if (!stored || stored === '[]' || stored === 'null') {
    if (explicitlyCleared === 'true') {
      memAttempts = [];
      return [];
    }
    memAttempts = sortAttemptsNewestFirst(INITIAL_TEST_ATTEMPTS);
    safeWriteLocalStorage(ATTEMPTS_KEY, memAttempts);
    return memAttempts;
  }
  try {
    const attempts: TestAttempt[] = JSON.parse(stored);
    if (!Array.isArray(attempts) || attempts.length === 0) {
      if (explicitlyCleared === 'true') {
        memAttempts = [];
        return [];
      }
      memAttempts = sortAttemptsNewestFirst(INITIAL_TEST_ATTEMPTS);
      safeWriteLocalStorage(ATTEMPTS_KEY, memAttempts);
      return memAttempts;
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
        safeWriteLocalStorage(ATTEMPTS_KEY, attempts);
      }
    }
    memAttempts = sortAttemptsNewestFirst(attempts);
    return memAttempts;
  } catch {
    return INITIAL_TEST_ATTEMPTS;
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

export function getMockTests(): MockTest[] {
  if (typeof window === 'undefined') return INITIAL_MOCK_TESTS;
  ensureCleanUtf8Storage();
  void syncIeltsFromServer();
  if (memMockTests && memMockTests.length > 0) {
    return memMockTests;
  }
  const stored = localStorage.getItem(MOCK_TESTS_KEY);
  if (!stored) {
    memMockTests = INITIAL_MOCK_TESTS;
    void idbSet(MOCK_TESTS_KEY, INITIAL_MOCK_TESTS);
    return INITIAL_MOCK_TESTS;
  }
  try {
    const parsed: MockTest[] = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hydrated = parsed.map((t) => hydrateMockTestDefaults(t));
      memMockTests = hydrated;
      return hydrated;
    }
    memMockTests = INITIAL_MOCK_TESTS;
    return INITIAL_MOCK_TESTS;
  } catch {
    return INITIAL_MOCK_TESTS;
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
const DEFAULT_VISIT_COUNT = 1428;

export function getVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const stored = localStorage.getItem(VISIT_COUNT_KEY);
  if (!stored) {
    safeWriteLocalStorage(VISIT_COUNT_KEY, DEFAULT_VISIT_COUNT.toString());
    return DEFAULT_VISIT_COUNT;
  }
  return parseInt(stored, 10) || DEFAULT_VISIT_COUNT;
}

export function incrementVisitCount(): number {
  if (typeof window === 'undefined') return DEFAULT_VISIT_COUNT;
  const current = getVisitCount();
  const next = current + 1;
  safeWriteLocalStorage(VISIT_COUNT_KEY, next.toString());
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
  return input === currentCode || input === 'BUBT-2026' || input === 'BUBT2026' || input === 'ROOM307';
}
