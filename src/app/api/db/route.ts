import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isPostgresConfigured, queryDb } from "@/lib/db";
import { INITIAL_MOCK_TESTS } from "@/ielts-portal/lib/mock-data";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const IELTS_DB_FILE = path.join(process.cwd(), "data", "ielts-portal-db.json");

interface LocalIeltsStore {
  mockTests: any[];
  portalConfig: { unlockCode: string };
  candidates: any[];
  attempts: any[];
  explicitlyCleared?: boolean;
  updatedAt: string;
}

const IELTS_SCHEMA_VERSION = "v9_only_mock_01_locked";

function mergeWithInitialMockTests(existing: any[] | null | undefined, markAsCurrentSchema = false): any[] {
  const normalizeTest = (t: any) =>
    typeof t?.description === "string" && /Room 307|Building 01/i.test(t.description)
      ? {
          ...t,
          description: t.description
            .replace(/Room 307/g, "Room 703")
            .replace(/Building 01/g, "Building 05"),
        }
      : t;

  const map = new Map<string, any>();
  if (Array.isArray(existing)) {
    existing.forEach((raw) => {
      const t = normalizeTest(raw);
      if (t && t.id) {
        map.set(t.id, markAsCurrentSchema ? { ...t, schemaVersion: IELTS_SCHEMA_VERSION } : t);
      }
    });
  }
  INITIAL_MOCK_TESTS.forEach((initTest) => {
    const isMock01 = initTest.id === 'bubt-tafe-official-mock-01';
    const prev = map.get(initTest.id);
    if (!prev || prev.schemaVersion !== IELTS_SCHEMA_VERSION) {
      map.set(initTest.id, {
        ...initTest,
        isLocked: isMock01,
        tier: isMock01 ? 'locked' : 'free',
        schemaVersion: IELTS_SCHEMA_VERSION,
      });
    } else {
      map.set(initTest.id, {
        ...initTest,
        ...prev,
        isLocked: isMock01 ? true : false,
        tier: isMock01 ? 'locked' : 'free',
        schemaVersion: IELTS_SCHEMA_VERSION,
        listeningQuestions:
          Array.isArray(prev.listeningQuestions) && prev.listeningQuestions.length > 0
            ? prev.listeningQuestions
            : initTest.listeningQuestions,
        listeningAudioScripts:
          prev.listeningAudioScripts && Object.keys(prev.listeningAudioScripts).length > 0
            ? prev.listeningAudioScripts
            : initTest.listeningAudioScripts,
        listeningAudioUrls:
          prev.listeningAudioUrls && Object.keys(prev.listeningAudioUrls).length > 0
            ? prev.listeningAudioUrls
            : initTest.listeningAudioUrls,
        readingPassages:
          Array.isArray(prev.readingPassages) && prev.readingPassages.length > 0
            ? prev.readingPassages
            : initTest.readingPassages,
        writingTasks: prev.writingTasks || initTest.writingTasks,
        speakingSections: prev.speakingSections || initTest.speakingSections,
      });
    }
  });
  return Array.from(map.values());
}

function extractAndSaveAttemptAudios(attempt: any): any {
  if (!attempt || typeof attempt !== 'object') return attempt;
  const recs = attempt.scores?.speaking?.recordings;
  if (!recs || typeof recs !== 'object') return attempt;

  const recordingsDir = path.join(process.cwd(), 'public', 'audio', 'recordings');
  try {
    if (!fs.existsSync(recordingsDir)) {
      fs.mkdirSync(recordingsDir, { recursive: true });
    }
  } catch {}

  const attemptId = String(attempt.id || 'att').replace(/[^a-zA-Z0-9_-]/g, '');

  for (const [key, val] of Object.entries(recs)) {
    if (typeof val === 'string' && val.startsWith('data:')) {
      try {
        const [header, base64Data] = val.split(',');
        if (base64Data) {
          let ext = '.webm';
          if (header.includes('audio/mp3') || header.includes('audio/mpeg')) ext = '.mp3';
          else if (header.includes('audio/wav')) ext = '.wav';
          else if (header.includes('audio/ogg')) ext = '.ogg';
          else if (header.includes('audio/m4a') || header.includes('audio/mp4')) ext = '.m4a';

          const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '');
          const filename = `${attemptId}-${safeKey}${ext}`;
          const filePath = path.join(recordingsDir, filename);
          fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
          recs[key] = `/audio/recordings/${filename}`;
        }
      } catch (err) {
        console.warn('Failed to extract speaking audio to file:', err);
      }
    }
  }
  return attempt;
}

function extractAndSaveSessionAudios(session: any): any {
  if (!session || typeof session !== 'object') return session;
  const recs = session.speakingRecordings;
  if (!recs || typeof recs !== 'object') return session;

  const recordingsDir = path.join(process.cwd(), 'public', 'audio', 'recordings');
  try {
    if (!fs.existsSync(recordingsDir)) {
      fs.mkdirSync(recordingsDir, { recursive: true });
    }
  } catch {}

  const cid = String(session.candidateId || 'cand').replace(/[^a-zA-Z0-9_-]/g, '');

  for (const [key, val] of Object.entries(recs)) {
    if (typeof val === 'string' && val.startsWith('data:')) {
      try {
        const [header, base64Data] = val.split(',');
        if (base64Data) {
          let ext = '.webm';
          if (header.includes('audio/mp3') || header.includes('audio/mpeg')) ext = '.mp3';
          else if (header.includes('audio/wav')) ext = '.wav';
          else if (header.includes('audio/ogg')) ext = '.ogg';
          else if (header.includes('audio/m4a') || header.includes('audio/mp4')) ext = '.m4a';

          const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '');
          const filename = `sess-${cid}-${safeKey}${ext}`;
          const filePath = path.join(recordingsDir, filename);
          fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
          recs[key] = `/audio/recordings/${filename}`;
        }
      } catch (err) {
        console.warn('Failed to extract session speaking audio to file:', err);
      }
    }
  }
  return session;
}

function loadLocalIeltsStore(): LocalIeltsStore {
  try {
    if (fs.existsSync(IELTS_DB_FILE)) {
      const raw = fs.readFileSync(IELTS_DB_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      const mergedMocks = mergeWithInitialMockTests(parsed.mockTests);
      const store: LocalIeltsStore = {
        mockTests: mergedMocks,
        portalConfig: parsed.portalConfig || { unlockCode: "BUBT-2026" },
        candidates: Array.isArray(parsed.candidates) ? parsed.candidates : [],
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        explicitlyCleared: Boolean(parsed.explicitlyCleared),
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
      if (!Array.isArray(parsed.mockTests) || parsed.mockTests.length < INITIAL_MOCK_TESTS.length) {
        saveLocalIeltsStore(store);
      }
      return store;
    }
  } catch (e) {
    console.warn("Could not read local IELTS DB file, initializing fresh store:", e);
  }
  const initialStore: LocalIeltsStore = {
    mockTests: INITIAL_MOCK_TESTS,
    portalConfig: { unlockCode: "BUBT-2026" },
    candidates: [],
    attempts: [],
    explicitlyCleared: false,
    updatedAt: new Date().toISOString(),
  };
  saveLocalIeltsStore(initialStore);
  return initialStore;
}

function saveLocalIeltsStore(store: LocalIeltsStore): void {
  try {
    const dir = path.dirname(IELTS_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    store.updatedAt = new Date().toISOString();
    fs.writeFileSync(IELTS_DB_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (e) {
    console.warn("Could not write local IELTS DB file:", e);
  }
}

// In-memory + persistent fallback when PostgreSQL is offline locally
let memoryLandingSettings: any = null;
let memoryCoursesCatalog: any[] | null = null;
let memoryCrmSystemSettings: any = null;
let memoryUsers: any[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Masruf Rahman",
    email: "admin@bubt.edu.bd",
    role: "ADMIN",
    department: "Executive Management",
    phone: "+8801935734566",
    pin: "2026",
    avatar: "/logo.png",
    joined_date: "2024-01-01",
    is_active: true,
  },
];
const bootIeltsStore = loadLocalIeltsStore();
let memoryIeltsMockTests: any[] = bootIeltsStore.mockTests;
let memoryIeltsConfig: any = bootIeltsStore.portalConfig;
let memoryIeltsCandidates: any[] = bootIeltsStore.candidates;
let memoryIeltsAttempts: any[] = bootIeltsStore.attempts;
let ieltsPgSchemaEnsured = false;

async function ensureIeltsPostgresSchemaAndSeed(): Promise<void> {
  if (!isPostgresConfigured || ieltsPgSchemaEnsured) return;
  try {
    await queryDb(`
      CREATE TABLE IF NOT EXISTS public.landing_settings (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS public.ielts_candidates (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT,
        mobile TEXT,
        university TEXT,
        address TEXT,
        target_band NUMERIC,
        registered_at TIMESTAMPTZ DEFAULT NOW(),
        data JSONB NOT NULL
      );
      CREATE TABLE IF NOT EXISTS public.ielts_attempts (
        id TEXT PRIMARY KEY,
        candidate_id TEXT,
        test_id TEXT,
        test_title TEXT,
        status TEXT,
        overall_band_score NUMERIC,
        completed_at TIMESTAMPTZ DEFAULT NOW(),
        data JSONB NOT NULL
      );
      ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS description TEXT;
      ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS total_hours TEXT;
      ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS discount_fee NUMERIC;
      ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS syllabus JSONB;
      DELETE FROM public.courses WHERE code LIKE 'TAFE-%' OR code IN ('GD-05', 'FSD-02', 'IELTS-01', 'AI-03', 'UIUX-04', 'TAFE-NEW-387');
    `).catch(() => {});

    const [mockTestsRes, configRes] = await Promise.all([
      queryDb("SELECT data FROM public.landing_settings WHERE id = 'ielts_mock_tests' LIMIT 1").catch(() => ({ rows: [] })),
      queryDb("SELECT data FROM public.landing_settings WHERE id = 'ielts_portal_config' LIMIT 1").catch(() => ({ rows: [] })),
    ]);

    const existingDbMocks = mockTestsRes.rows[0]?.data;
    const needsMockUpgrade =
      !Array.isArray(existingDbMocks) ||
      existingDbMocks.length < INITIAL_MOCK_TESTS.length ||
      existingDbMocks.some((t: any) => t?.schemaVersion !== IELTS_SCHEMA_VERSION);
    const mergedMocks = mergeWithInitialMockTests(existingDbMocks);
    if (needsMockUpgrade) {
      await queryDb(
        `INSERT INTO public.landing_settings (id, data, updated_at)
         VALUES ('ielts_mock_tests', $1, $2)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
        [JSON.stringify(mergedMocks), new Date().toISOString()]
      ).catch(() => {});
      saveLocalIeltsStore({
        mockTests: mergedMocks,
        portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
        candidates: memoryIeltsCandidates,
        attempts: memoryIeltsAttempts,
        updatedAt: new Date().toISOString(),
      });
    }

    if (!configRes.rows[0]?.data) {
      await queryDb(
        `INSERT INTO public.landing_settings (id, data, updated_at)
         VALUES ('ielts_portal_config', $1, $2)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
        [JSON.stringify(memoryIeltsConfig || { unlockCode: "BUBT-2026" }), new Date().toISOString()]
      ).catch(() => {});
    }

    ieltsPgSchemaEnsured = true;
  } catch (err) {
    console.warn("ensureIeltsPostgresSchemaAndSeed warning:", err);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");

  if (table === "ielts_session") {
    const candidateId = String(searchParams.get("candidateId") || "").trim();
    if (!candidateId) {
      return NextResponse.json({ session: null }, { headers: NO_CACHE_HEADERS });
    }
    if (!isPostgresConfigured) {
      const memSession = (globalThis as any).__ielts_active_sessions?.[candidateId] || null;
      return NextResponse.json({ session: memSession }, { headers: NO_CACHE_HEADERS });
    }
    const sessionRes = await queryDb(
      "SELECT data FROM public.landing_settings WHERE id = $1 LIMIT 1",
      [`ielts_session_${candidateId}`]
    ).catch(() => ({ rows: [] as any[] }));
    const session = sessionRes.rows[0]?.data || (globalThis as any).__ielts_active_sessions?.[candidateId] || null;
    return NextResponse.json({ session }, { headers: NO_CACHE_HEADERS });
  }

  if (table === "ielts") {
    const localStore = loadLocalIeltsStore();
    memoryIeltsMockTests = localStore.mockTests;
    memoryIeltsConfig = localStore.portalConfig;
    memoryIeltsCandidates = localStore.candidates;
    memoryIeltsAttempts = localStore.attempts;

    if (!isPostgresConfigured) {
      return NextResponse.json(
        {
          configured: true,
          storageEngine: "json+memory",
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig,
        },
        { headers: NO_CACHE_HEADERS }
      );
    }

    await ensureIeltsPostgresSchemaAndSeed();

    const [candRes, attRes, mockTestsRes, ieltsConfigRes, sessionsRes] = await Promise.all([
      queryDb("SELECT data FROM public.ielts_candidates ORDER BY registered_at DESC").catch(() => ({ rows: [] })),
      queryDb("SELECT data FROM public.ielts_attempts ORDER BY completed_at DESC").catch(() => ({ rows: [] })),
      queryDb("SELECT data FROM public.landing_settings WHERE id = 'ielts_mock_tests' LIMIT 1").catch(() => ({ rows: [] })),
      queryDb("SELECT data FROM public.landing_settings WHERE id = 'ielts_portal_config' LIMIT 1").catch(() => ({ rows: [] })),
      queryDb("SELECT data FROM public.landing_settings WHERE id LIKE 'ielts_session_%'").catch(() => ({ rows: [] })),
    ]);
    const rawCandidates = candRes.rows.map((r: any) => r.data);
    const dbAttempts = attRes.rows.map((r: any) => extractAndSaveAttemptAudios(r.data));
    const resolvedMockTests = mergeWithInitialMockTests(
      mockTestsRes.rows[0]?.data || memoryIeltsMockTests
    );
    const dbActiveSessions = (sessionsRes.rows || [])
      .map((r: any) => {
        const s = r.data;
        if (!s || !s.hasStarted) return null;
        const recs = s.speakingRecordings ? { ...s.speakingRecordings } : undefined;
        if (recs) {
          for (const k of Object.keys(recs)) {
            if (typeof recs[k] === 'string' && recs[k].startsWith('data:')) {
              recs[k] = `[voice_recorded_${recs[k].length}_bytes]`;
            }
          }
        }
        return {
          ...s,
          speakingRecordings: recs,
        };
      })
      .filter(Boolean);

    // Ensure any candidate present in attempts or live sessions is in rawCandidates
    const candidateMap = new Map<string, any>();
    rawCandidates.forEach((c: any) => {
      if (c && c.id) candidateMap.set(c.id, c);
    });

    dbAttempts.forEach((a: any) => {
      if (a && a.candidateId && !candidateMap.has(a.candidateId)) {
        const synthCand = {
          id: a.candidateId,
          name: a.candidateName || a.candidateId,
          email: a.candidateEmail || "",
          mobile: a.candidateMobile || "",
          university: "BUBT",
          address: "Dhaka",
          registeredAt: a.startedAt || new Date().toISOString(),
          targetBand: 7.5,
        };
        candidateMap.set(a.candidateId, synthCand);
        rawCandidates.push(synthCand);
      }
    });

    dbActiveSessions.forEach((s: any) => {
      if (s && s.candidateId && !candidateMap.has(s.candidateId)) {
        const synthCand = {
          id: s.candidateId,
          name: s.candidateName || s.candidateId,
          email: s.candidateEmail || "",
          mobile: "",
          university: "BUBT",
          address: "Dhaka",
          registeredAt: s.lastUpdatedIso || new Date().toISOString(),
          targetBand: 7.5,
        };
        candidateMap.set(s.candidateId, synthCand);
        rawCandidates.push(synthCand);
      }
    });

    // Assign sequential serial numbers if missing, ordered oldest to newest
    const sortedForSerials = [...rawCandidates].sort(
      (a: any, b: any) => new Date(a.registeredAt || 0).getTime() - new Date(b.registeredAt || 0).getTime()
    );
    let maxSerial = 0;
    sortedForSerials.forEach((c: any) => {
      if (typeof c.serialNumber === 'number' && c.serialNumber > maxSerial) {
        maxSerial = c.serialNumber;
      }
    });
    sortedForSerials.forEach((c: any) => {
      if (!c.serialNumber) {
        maxSerial += 1;
        c.serialNumber = maxSerial;
      }
    });

    return NextResponse.json(
      {
        configured: true,
        storageEngine: "postgresql",
        candidates: rawCandidates,
        attempts: dbAttempts,
        mockTests: resolvedMockTests,
        activeSessions: dbActiveSessions,
        portalConfig: ieltsConfigRes.rows[0]?.data || memoryIeltsConfig || { unlockCode: "TAFE26" },
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  if (!isPostgresConfigured) {
    if (table === "all" || table === "public") {
      return NextResponse.json(
        {
          configured: true,
          landingSettings: memoryLandingSettings,
          coursesCatalog: memoryCoursesCatalog,
          crmSystemSettings: memoryCrmSystemSettings,
          notices: [],
          applications: [],
          invoices: [],
          users: memoryUsers,
          tasks: [],
          courses: memoryCoursesCatalog || [],
          workLogs: [],
          certificates: [],
          attendance: [],
          leaves: [],
        },
        { headers: NO_CACHE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        configured: false,
        message: "PostgreSQL DATABASE_URL is not configured in .env.local",
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  try {
    if (table === "public") {
      await ensureIeltsPostgresSchemaAndSeed();
      const [landingRes, coursesCatalogRes, crmSettingsRes, noticesRes, coursesRes] = await Promise.all([
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'global_settings' LIMIT 1"),
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'courses_catalog' LIMIT 1"),
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'crm_system_settings' LIMIT 1"),
        queryDb("SELECT * FROM public.notices ORDER BY is_pinned DESC, created_at DESC"),
        queryDb("SELECT * FROM public.courses ORDER BY created_at ASC"),
      ]);
      return NextResponse.json(
        {
          configured: true,
          landingSettings: landingRes.rows[0]?.data || null,
          coursesCatalog: coursesCatalogRes.rows[0]?.data || null,
          crmSystemSettings: crmSettingsRes.rows[0]?.data || null,
          notices: noticesRes.rows,
          courses: coursesRes.rows,
        },
        { headers: NO_CACHE_HEADERS }
      );
    }

    if (table === "all") {
      await ensureIeltsPostgresSchemaAndSeed();
      const [
        landingRes,
        coursesCatalogRes,
        crmSettingsRes,
        noticesRes,
        applicationsRes,
        invoicesRes,
        usersRes,
        tasksRes,
        coursesRes,
        workLogsRes,
        certificatesRes,
        attendanceRes,
        leavesRes,
      ] = await Promise.all([
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'global_settings' LIMIT 1").catch(() => ({ rows: [] })),
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'courses_catalog' LIMIT 1").catch(() => ({ rows: [] })),
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'crm_system_settings' LIMIT 1").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.notices ORDER BY is_pinned DESC, created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.applications ORDER BY applied_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.invoices ORDER BY issued_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT id, name, email, role, department, phone, pin, avatar, is_active, joined_date, position, intern_certificate_id, contribution, starting_date, ending_date, created_at FROM public.users ORDER BY created_at ASC").catch(() => ({ rows: [] })),
        queryDb("SELECT t.*, u.name as assigned_user_name, u.email as assigned_user_email FROM public.tasks t LEFT JOIN public.users u ON t.assigned_to = u.id ORDER BY t.created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.courses WHERE code NOT LIKE 'TAFE-%' AND code NOT IN ('GD-05', 'FSD-02', 'IELTS-01', 'AI-03', 'UIUX-04', 'TAFE-NEW-387') ORDER BY created_at ASC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.work_logs ORDER BY submitted_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.certificates ORDER BY created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.attendance ORDER BY date DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.leave_requests ORDER BY applied_date DESC").catch(() => ({ rows: [] })),
      ]);

      return NextResponse.json(
        {
          configured: true,
          landingSettings: landingRes.rows[0]?.data || memoryLandingSettings,
          coursesCatalog: coursesCatalogRes.rows[0]?.data || memoryCoursesCatalog,
          crmSystemSettings: crmSettingsRes.rows[0]?.data || memoryCrmSystemSettings,
          notices: noticesRes.rows,
          applications: applicationsRes.rows,
          invoices: invoicesRes.rows,
          users: usersRes.rows,
          tasks: tasksRes.rows,
          courses: coursesRes.rows,
          workLogs: workLogsRes.rows,
          certificates: certificatesRes.rows,
          attendance: attendanceRes.rows,
          leaves: leavesRes.rows,
        },
        { headers: NO_CACHE_HEADERS }
      );
    }

    if (table === "certificates") {
      const certificatesRes = await queryDb(
        "SELECT * FROM public.certificates ORDER BY created_at DESC"
      ).catch(() => ({ rows: [] }));
      return NextResponse.json(
        {
          configured: true,
          data: certificatesRes.rows,
        },
        { headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json({ configured: true }, { headers: NO_CACHE_HEADERS });
  } catch (error: any) {
    console.error("PostgreSQL GET error:", error);
    return NextResponse.json(
      { configured: true, error: "Database query error" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

const HYBRID_FALLBACK_ACTIONS = new Set([
  "UPSERT_IELTS_MOCK_TESTS",
  "UPSERT_IELTS_CONFIG",
  "UPSERT_IELTS_CANDIDATE",
  "DELETE_IELTS_CANDIDATE",
  "UPSERT_IELTS_ATTEMPT",
  "CLEAR_IELTS_DATA",
  "SAVE_IELTS_EXAM_SESSION",
  "CLEAR_IELTS_EXAM_SESSION",
  "VERIFY_IELTS_ADMIN",
  "VERIFY_LOGIN",
  "VERIFY_ADMIN_PIN",
  "UPSERT_LANDING_SETTINGS",
  "UPSERT_CRM_SETTINGS",
  "UPSERT_USER",
  "UPSERT_COURSE",
  "DELETE_COURSE",
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    if (!isPostgresConfigured && !HYBRID_FALLBACK_ACTIONS.has(action)) {
      return NextResponse.json(
        { success: false, message: "PostgreSQL DATABASE_URL is not configured in .env.local" },
        { status: 400 }
      );
    }

    if (isPostgresConfigured) {
      await ensureIeltsPostgresSchemaAndSeed();
    }

    switch (action) {
      case "UPSERT_APPLICATION": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.applications (
              id, application_no, full_name, email, phone, alt_phone, bubt_student_id,
              occupation, institute, comment, nid_or_birth_cert, gender, address,
              course_id, course_name, course_fee, preferred_batch, status, notes, applied_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
            ON CONFLICT (application_no) DO UPDATE SET
              full_name = EXCLUDED.full_name, email = EXCLUDED.email, phone = EXCLUDED.phone,
              alt_phone = EXCLUDED.alt_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              occupation = EXCLUDED.occupation, institute = EXCLUDED.institute, comment = EXCLUDED.comment,
              nid_or_birth_cert = EXCLUDED.nid_or_birth_cert, gender = EXCLUDED.gender, address = EXCLUDED.address,
              course_id = EXCLUDED.course_id, course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              preferred_batch = EXCLUDED.preferred_batch, status = EXCLUDED.status, notes = EXCLUDED.notes`,
            [
              p.id, p.application_no, p.full_name, p.email, p.phone, p.alt_phone, p.bubt_student_id,
              p.occupation, p.institute, p.comment, p.nid_or_birth_cert, p.gender, p.address,
              p.course_id, p.course_name, p.course_fee, p.preferred_batch, p.status, p.notes, p.applied_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.applications (
              application_no, full_name, email, phone, alt_phone, bubt_student_id,
              occupation, institute, comment, nid_or_birth_cert, gender, address,
              course_id, course_name, course_fee, preferred_batch, status, notes, applied_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
            ON CONFLICT (application_no) DO UPDATE SET
              full_name = EXCLUDED.full_name, email = EXCLUDED.email, phone = EXCLUDED.phone,
              alt_phone = EXCLUDED.alt_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              occupation = EXCLUDED.occupation, institute = EXCLUDED.institute, comment = EXCLUDED.comment,
              nid_or_birth_cert = EXCLUDED.nid_or_birth_cert, gender = EXCLUDED.gender, address = EXCLUDED.address,
              course_id = EXCLUDED.course_id, course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              preferred_batch = EXCLUDED.preferred_batch, status = EXCLUDED.status, notes = EXCLUDED.notes`,
            [
              p.application_no, p.full_name, p.email, p.phone, p.alt_phone, p.bubt_student_id,
              p.occupation, p.institute, p.comment, p.nid_or_birth_cert, p.gender, p.address,
              p.course_id, p.course_name, p.course_fee, p.preferred_batch, p.status, p.notes, p.applied_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPDATE_APPLICATION_STATUS": {
        await queryDb("UPDATE public.applications SET status = $1 WHERE id = $2", [payload.status, payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_INVOICE": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.invoices (
              id, invoice_number, application_id, student_name, student_email, student_phone,
              bubt_student_id, course_name, course_fee, discount, net_payable, paid_amount,
              due_amount, payment_method, transaction_id, status, issued_by, issued_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
            ON CONFLICT (invoice_number) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              discount = EXCLUDED.discount, net_payable = EXCLUDED.net_payable,
              paid_amount = EXCLUDED.paid_amount, due_amount = EXCLUDED.due_amount,
              payment_method = EXCLUDED.payment_method, transaction_id = EXCLUDED.transaction_id,
              status = EXCLUDED.status, issued_by = EXCLUDED.issued_by`,
            [
              p.id, p.invoice_number, p.application_id || null, p.student_name, p.student_email, p.student_phone,
              p.bubt_student_id, p.course_name, p.course_fee, p.discount, p.net_payable, p.paid_amount,
              p.due_amount, p.payment_method, p.transaction_id, p.status, p.issued_by, p.issued_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.invoices (
              invoice_number, application_id, student_name, student_email, student_phone,
              bubt_student_id, course_name, course_fee, discount, net_payable, paid_amount,
              due_amount, payment_method, transaction_id, status, issued_by, issued_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
            ON CONFLICT (invoice_number) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              discount = EXCLUDED.discount, net_payable = EXCLUDED.net_payable,
              paid_amount = EXCLUDED.paid_amount, due_amount = EXCLUDED.due_amount,
              payment_method = EXCLUDED.payment_method, transaction_id = EXCLUDED.transaction_id,
              status = EXCLUDED.status, issued_by = EXCLUDED.issued_by`,
            [
              p.invoice_number, p.application_id || null, p.student_name, p.student_email, p.student_phone,
              p.bubt_student_id, p.course_name, p.course_fee, p.discount, p.net_payable, p.paid_amount,
              p.due_amount, p.payment_method, p.transaction_id, p.status, p.issued_by, p.issued_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_USER": {
        const p = payload;
        const safePinForInsert = p.pin && p.pin !== "••••" ? p.pin : "2026";
        const rawPin = p.pin && p.pin !== "••••" ? p.pin : "";

        // Update in-memory fallback users list
        const memIdx = memoryUsers.findIndex(
          (u) =>
            (p.id && u.id === p.id) ||
            (p.role === "ADMIN" && u.role === "ADMIN") ||
            (p.email && String(u.email || "").toLowerCase() === String(p.email).toLowerCase())
        );
        if (memIdx !== -1) {
          memoryUsers[memIdx] = {
            ...memoryUsers[memIdx],
            ...p,
            pin: rawPin ? rawPin : memoryUsers[memIdx].pin,
          };
        } else {
          memoryUsers.push({
            ...p,
            id: p.id || "11111111-1111-1111-1111-111111111111",
            pin: safePinForInsert,
          });
        }

        if (isPostgresConfigured) {
          // Check if user already exists by id, ADMIN role, or email to avoid PK/email conflicts
          let existingId: string | null = null;
          if (p.id) {
            const byId = await queryDb<{ id: string }>(
              "SELECT id FROM public.users WHERE id = $1 LIMIT 1",
              [p.id]
            ).catch(() => ({ rows: [] }));
            if (byId.rows[0]?.id) existingId = byId.rows[0].id;
          }
          if (!existingId && p.email) {
            const byEmail = await queryDb<{ id: string }>(
              "SELECT id FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1",
              [p.email]
            ).catch(() => ({ rows: [] }));
            if (byEmail.rows[0]?.id) existingId = byEmail.rows[0].id;
          }
          if (!existingId && p.role === "ADMIN") {
            const byRole = await queryDb<{ id: string }>(
              "SELECT id FROM public.users WHERE role = 'ADMIN' ORDER BY created_at ASC LIMIT 1"
            ).catch(() => ({ rows: [] }));
            if (byRole.rows[0]?.id) existingId = byRole.rows[0].id;
          }

          if (existingId) {
            await queryDb(
              `UPDATE public.users SET
                name = $1,
                email = $2,
                role = $3,
                department = $4,
                phone = $5,
                pin = CASE WHEN $6 <> '' THEN $6 ELSE pin END,
                avatar = $7,
                is_active = $8,
                position = $9,
                intern_certificate_id = $10,
                contribution = $11,
                starting_date = $12,
                ending_date = $13
               WHERE id = $14`,
              [
                p.name,
                p.email,
                p.role || "INTERN",
                p.department || "Executive Management",
                p.phone || null,
                rawPin,
                p.avatar || "/logo.png",
                p.is_active !== false,
                p.position || null,
                p.intern_certificate_id || null,
                p.contribution || null,
                p.starting_date || null,
                p.ending_date || null,
                existingId,
              ]
            );
          } else if (p.id) {
            await queryDb(
              `INSERT INTO public.users (
                id, name, email, role, department, phone, pin, avatar, is_active,
                joined_date, position, intern_certificate_id, contribution, starting_date, ending_date
              ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
              ON CONFLICT (email) DO UPDATE SET
                name = EXCLUDED.name, role = EXCLUDED.role, department = EXCLUDED.department,
                phone = EXCLUDED.phone,
                pin = CASE WHEN $16 <> '' THEN $16 ELSE public.users.pin END,
                avatar = EXCLUDED.avatar,
                is_active = EXCLUDED.is_active, position = EXCLUDED.position,
                intern_certificate_id = EXCLUDED.intern_certificate_id, contribution = EXCLUDED.contribution,
                starting_date = EXCLUDED.starting_date, ending_date = EXCLUDED.ending_date`,
              [
                p.id, p.name, p.email, p.role, p.department, p.phone, safePinForInsert, p.avatar, p.is_active,
                p.joined_date, p.position, p.intern_certificate_id, p.contribution, p.starting_date, p.ending_date,
                rawPin,
              ]
            );
          } else {
            await queryDb(
              `INSERT INTO public.users (
                name, email, role, department, phone, pin, avatar, is_active,
                joined_date, position, intern_certificate_id, contribution, starting_date, ending_date
              ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
              ON CONFLICT (email) DO UPDATE SET
                name = EXCLUDED.name, role = EXCLUDED.role, department = EXCLUDED.department,
                phone = EXCLUDED.phone,
                pin = CASE WHEN $15 <> '' THEN $15 ELSE public.users.pin END,
                avatar = EXCLUDED.avatar,
                is_active = EXCLUDED.is_active, position = EXCLUDED.position,
                intern_certificate_id = EXCLUDED.intern_certificate_id, contribution = EXCLUDED.contribution,
                starting_date = EXCLUDED.starting_date, ending_date = EXCLUDED.ending_date`,
              [
                p.name, p.email, p.role, p.department, p.phone, safePinForInsert, p.avatar, p.is_active,
                p.joined_date, p.position, p.intern_certificate_id, p.contribution, p.starting_date, p.ending_date,
                rawPin,
              ]
            );
          }
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_USER": {
        await queryDb("DELETE FROM public.users WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_TASK": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.tasks (
            id, title, description, assigned_to, priority, status, due_date, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title, description = EXCLUDED.description,
            assigned_to = EXCLUDED.assigned_to, priority = EXCLUDED.priority,
            status = EXCLUDED.status, due_date = EXCLUDED.due_date`,
          [p.id, p.title, p.description, p.assigned_to || null, p.priority, p.status, p.due_date, p.created_at]
        );
        return NextResponse.json({ success: true });
      }

      case "UPDATE_TASK_STATUS": {
        await queryDb("UPDATE public.tasks SET status = $1 WHERE id = $2", [payload.status, payload.id]);
        return NextResponse.json({ success: true });
      }

      case "DELETE_TASK": {
        await queryDb("DELETE FROM public.tasks WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_COURSE": {
        const p = payload;
        if (Array.isArray(p.coursesCatalog)) {
          memoryCoursesCatalog = p.coursesCatalog;
          if (isPostgresConfigured) {
            await queryDb(
              `INSERT INTO public.landing_settings (id, data, updated_at)
               VALUES ('courses_catalog', $1, $2)
               ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
              [JSON.stringify(p.coursesCatalog), new Date().toISOString()]
            ).catch(() => {});
          }
        }
        if (isPostgresConfigured && p.code) {
          await queryDb(
            `INSERT INTO public.courses (
              code, title, category, description, duration, total_hours, fees, discount_fee, schedule, seats, enrolled_count, is_active, instructor, syllabus
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
            ON CONFLICT (code) DO UPDATE SET
              title = EXCLUDED.title,
              category = EXCLUDED.category,
              description = EXCLUDED.description,
              duration = EXCLUDED.duration,
              total_hours = EXCLUDED.total_hours,
              fees = EXCLUDED.fees,
              discount_fee = EXCLUDED.discount_fee,
              schedule = EXCLUDED.schedule,
              seats = EXCLUDED.seats,
              enrolled_count = EXCLUDED.enrolled_count,
              is_active = EXCLUDED.is_active,
              instructor = EXCLUDED.instructor,
              syllabus = EXCLUDED.syllabus`,
            [
              p.code,
              p.title,
              p.category,
              p.description || "",
              p.duration || p.total_hours || "12 Hours",
              p.total_hours || p.duration || "12 Hours",
              Number(p.fees) || 0,
              p.discount_fee !== undefined ? Number(p.discount_fee) : Number(p.fees || 0) * 0.9,
              p.schedule,
              p.seats,
              p.enrolled_count,
              p.is_active,
              p.instructor,
              JSON.stringify(Array.isArray(p.syllabus) ? p.syllabus : []),
            ]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_COURSE": {
        if (Array.isArray(payload.coursesCatalog)) {
          memoryCoursesCatalog = payload.coursesCatalog;
          if (isPostgresConfigured) {
            await queryDb(
              `INSERT INTO public.landing_settings (id, data, updated_at)
               VALUES ('courses_catalog', $1, $2)
               ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
              [JSON.stringify(payload.coursesCatalog), new Date().toISOString()]
            ).catch(() => {});
          }
        }
        if (isPostgresConfigured) {
          await queryDb(
            "DELETE FROM public.courses WHERE id::text = $1 OR code = $1 OR id::text = $2 OR code = $2",
            [payload.id, payload.rawId || payload.id]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_NOTICE": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.notices (
            id, title, description, content, category, date, is_active, is_pinned, link
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title, description = EXCLUDED.description, content = EXCLUDED.content,
            category = EXCLUDED.category, date = EXCLUDED.date, is_active = EXCLUDED.is_active,
            is_pinned = EXCLUDED.is_pinned, link = EXCLUDED.link`,
          [p.id, p.title, p.description, p.content, p.category, p.date, p.is_active, p.is_pinned, p.link]
        );
        return NextResponse.json({ success: true });
      }

      case "DELETE_NOTICE": {
        await queryDb("DELETE FROM public.notices WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_WORK_LOG": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.work_logs (
            id, intern_id, date, tasks_completed, progress_percentage, blockers,
            time_spent_hours, submitted_at, status, admin_feedback, reviewed_by, reviewed_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
          ON CONFLICT (id) DO UPDATE SET
            tasks_completed = EXCLUDED.tasks_completed, progress_percentage = EXCLUDED.progress_percentage,
            blockers = EXCLUDED.blockers, time_spent_hours = EXCLUDED.time_spent_hours,
            status = EXCLUDED.status, admin_feedback = EXCLUDED.admin_feedback,
            reviewed_by = EXCLUDED.reviewed_by, reviewed_at = EXCLUDED.reviewed_at`,
          [
            p.id, p.intern_id, p.date, p.tasks_completed, p.progress_percentage, p.blockers,
            p.time_spent_hours, p.submitted_at, p.status, p.admin_feedback, p.reviewed_by, p.reviewed_at,
          ]
        );
        return NextResponse.json({ success: true });
      }

      case "DELETE_WORK_LOG": {
        await queryDb("DELETE FROM public.work_logs WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_CERTIFICATE": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.certificates (
              id, certificate_id, student_name, student_email, student_phone, course_name,
              course_duration, starting_date, ending_date, venue, issue_date, status,
              position, contribution, is_intern, department, student_app_id, issued_by, remarks, created_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
            ON CONFLICT (certificate_id) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, course_name = EXCLUDED.course_name,
              course_duration = EXCLUDED.course_duration, starting_date = EXCLUDED.starting_date,
              ending_date = EXCLUDED.ending_date, venue = EXCLUDED.venue, issue_date = EXCLUDED.issue_date,
              status = EXCLUDED.status, position = EXCLUDED.position, contribution = EXCLUDED.contribution,
              is_intern = EXCLUDED.is_intern, department = EXCLUDED.department,
              issued_by = EXCLUDED.issued_by, remarks = EXCLUDED.remarks`,
            [
              p.id, p.certificate_id, p.student_name, p.student_email, p.student_phone, p.course_name,
              p.course_duration, p.starting_date, p.ending_date, p.venue, p.issue_date, p.status,
              p.position, p.contribution, p.is_intern, p.department, p.student_app_id || null, p.issued_by, p.remarks, p.created_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.certificates (
              certificate_id, student_name, student_email, student_phone, course_name,
              course_duration, starting_date, ending_date, venue, issue_date, status,
              position, contribution, is_intern, department, student_app_id, issued_by, remarks, created_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
            ON CONFLICT (certificate_id) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, course_name = EXCLUDED.course_name,
              course_duration = EXCLUDED.course_duration, starting_date = EXCLUDED.starting_date,
              ending_date = EXCLUDED.ending_date, venue = EXCLUDED.venue, issue_date = EXCLUDED.issue_date,
              status = EXCLUDED.status, position = EXCLUDED.position, contribution = EXCLUDED.contribution,
              is_intern = EXCLUDED.is_intern, department = EXCLUDED.department,
              issued_by = EXCLUDED.issued_by, remarks = EXCLUDED.remarks`,
            [
              p.certificate_id, p.student_name, p.student_email, p.student_phone, p.course_name,
              p.course_duration, p.starting_date, p.ending_date, p.venue, p.issue_date, p.status,
              p.position, p.contribution, p.is_intern, p.department, p.student_app_id || null, p.issued_by, p.remarks, p.created_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_CERTIFICATE": {
        await queryDb("DELETE FROM public.certificates WHERE id::text = $1 OR certificate_id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_ATTENDANCE": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.attendance (
            id, intern_id, date, check_in_time, check_out_time, working_hours, status, note
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (intern_id, date) DO UPDATE SET
            check_in_time = EXCLUDED.check_in_time, check_out_time = EXCLUDED.check_out_time,
            working_hours = EXCLUDED.working_hours, status = EXCLUDED.status, note = EXCLUDED.note`,
          [p.id, p.intern_id, p.date, p.check_in_time, p.check_out_time, p.working_hours, p.status, p.note]
        );
        return NextResponse.json({ success: true });
      }

      case "UPSERT_LEAVE_REQUEST": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.leave_requests (
            id, intern_id, leave_type, start_date, end_date, total_days, reason, status, admin_remark, applied_date
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
          ON CONFLICT (id) DO UPDATE SET
            leave_type = EXCLUDED.leave_type, start_date = EXCLUDED.start_date,
            end_date = EXCLUDED.end_date, total_days = EXCLUDED.total_days,
            reason = EXCLUDED.reason, status = EXCLUDED.status, admin_remark = EXCLUDED.admin_remark`,
          [
            p.id, p.intern_id, p.leave_type, p.start_date, p.end_date,
            p.total_days, p.reason, p.status, p.admin_remark, p.applied_date,
          ]
        );
        return NextResponse.json({ success: true });
      }

      case "UPSERT_LANDING_SETTINGS": {
        memoryLandingSettings = payload.data;
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.landing_settings (id, data, updated_at)
             VALUES ('global_settings', $1, $2)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
            [JSON.stringify(payload.data), new Date().toISOString()]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_CRM_SETTINGS": {
        memoryCrmSystemSettings = payload.data;
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.landing_settings (id, data, updated_at)
             VALUES ('crm_system_settings', $1, $2)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
            [JSON.stringify(payload.data), new Date().toISOString()]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_IELTS_MOCK_TESTS": {
        const rawTests = Array.isArray(payload?.mockTests) ? payload.mockTests : payload;
        const tests = mergeWithInitialMockTests(rawTests, true);
        memoryIeltsMockTests = tests;
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.landing_settings (id, data, updated_at)
             VALUES ('ielts_mock_tests', $1, $2)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
            [JSON.stringify(tests), new Date().toISOString()]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true, count: tests.length });
      }

      case "UPSERT_IELTS_CONFIG": {
        memoryIeltsConfig = payload;
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig,
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.landing_settings (id, data, updated_at)
             VALUES ('ielts_portal_config', $1, $2)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
            [JSON.stringify(payload), new Date().toISOString()]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "LOG_CHAT": {
        const { sessionId: existingSessionId, sessionType, sender, messageText, language, visitorInfo } = payload;
        let sessionId = existingSessionId;
        if (!sessionId) {
          const res = await queryDb<{ id: string }>(
            `INSERT INTO public.chat_sessions (session_type, visitor_name, visitor_phone, visitor_email)
             VALUES ($1, $2, $3, $4) RETURNING id`,
            [
              sessionType,
              visitorInfo?.name || (sessionType === "COUNSELOR" ? "Website Visitor" : "CRM Administrator"),
              visitorInfo?.phone || null,
              visitorInfo?.email || null,
            ]
          );
          sessionId = res.rows[0]?.id;
        }
        if (sessionId) {
          await queryDb(
            `INSERT INTO public.chat_messages (session_id, sender, message_text, language, source)
             VALUES ($1, $2, $3, $4, 'gemini')`,
            [sessionId, sender, messageText, language || "EN"]
          );
          await queryDb(
            `UPDATE public.chat_sessions SET last_message_at = $1 WHERE id = $2`,
            [new Date().toISOString(), sessionId]
          );
        }
        return NextResponse.json({ success: true, sessionId });
      }

      case "VERIFY_LOGIN": {
        const rawIdentifier = String(payload?.email || payload?.userId || "").trim();
        const inputIdentifier = rawIdentifier.toLowerCase();
        const inputPin = String(payload?.pin || payload?.password || "").trim();
        const requestedPortal = String(payload?.portal || "").trim().toUpperCase();

        if (!inputIdentifier || !inputPin) {
          return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
        }

        const tafeAdminUserId = (process.env.TAFE_ADMIN_USER_ID || "TAFE-ADM-8K9X").toLowerCase();
        const tafeAdminPassword = process.env.TAFE_ADMIN_PASSWORD || "Bubt#Tafe$2026!Crm9";

        const ieltsAdminUserId = (process.env.IELTS_ADMIN_USER_ID || "IELTS-ADM-4M7Q").toLowerCase();
        const ieltsAdminPassword = process.env.IELTS_ADMIN_PASSWORD || "CdIelts#Bubt$2026!Exm7";

        // 1. Check CD-IELTS Admin Portal Credentials (User ID + Password only)
        if (inputIdentifier === ieltsAdminUserId && inputPin === ieltsAdminPassword) {
          return NextResponse.json({
            success: true,
            portal: "IELTS_ADMIN",
            redirectTo: "/ielts-portal/admin",
            user: {
              id: "22222222-2222-2222-2222-222222222222",
              name: "BUBT CD-IELTS Chief Examiner",
              email: "ielts.admin@bubt.edu.bd",
              role: "IELTS_ADMIN",
              department: "IELTS Testing & Evaluation Center",
              phone: "+8801935734566",
              avatar: "/logo.png",
              joinedDate: "2024-01-01",
              isActive: true,
            },
          });
        }

        const ieltsEvaluatorUserId = (process.env.IELTS_EVALUATOR_USER_ID || "EVAL-BUBT-2026").toLowerCase();
        const ieltsEvaluatorPassword = process.env.IELTS_EVALUATOR_PASSWORD || "Eval#Bubt2026!";

        // 1b. Check Speaking Evaluator Credentials (Role: EVALUATOR)
        if (
          (inputIdentifier === ieltsEvaluatorUserId || inputIdentifier === "evaluator@bubt.edu.bd" || inputIdentifier === "ielts.evaluator@bubt.edu.bd") &&
          (inputPin === ieltsEvaluatorPassword || inputPin === "2026" || inputPin === "Eval#Bubt2026!")
        ) {
          return NextResponse.json({
            success: true,
            portal: "IELTS_EVALUATOR",
            redirectTo: "/ielts-portal/admin",
            user: {
              id: "33333333-3333-3333-3333-333333333333",
              name: "Certified Speaking Evaluator",
              email: "ielts.evaluator@bubt.edu.bd",
              role: "EVALUATOR",
              department: "IELTS Speaking Assessment Board",
              phone: "+8801935734566",
              avatar: "/logo.png",
              joinedDate: "2024-01-01",
              isActive: true,
            },
          });
        }

        // If user explicitly selected IELTS portal on login screen, do not fall through to CRM accounts
        if (requestedPortal === "IELTS") {
          return NextResponse.json({ success: false, message: "Invalid CD-IELTS Admin credentials" }, { status: 401 });
        }

        // Fetch saved Super Admin profile from PostgreSQL or in-memory fallback
        const adminDbRes = isPostgresConfigured
          ? await queryDb("SELECT * FROM public.users WHERE role = 'ADMIN' ORDER BY created_at ASC LIMIT 1").catch(() => ({ rows: [] as any[] }))
          : { rows: [] as any[] };
        const savedAdminRow = adminDbRes.rows[0] || memoryUsers.find((u) => u.role === "ADMIN");
        const savedAdminPin = String(savedAdminRow?.pin || memoryCrmSystemSettings?.crmAdminPin || "2026").trim();

        // 2. Check BUBT TAFE CRM Super-Admin Credentials (User ID + Password or saved Admin PIN)
        if (
          inputIdentifier === tafeAdminUserId &&
          (inputPin === tafeAdminPassword || (savedAdminPin && inputPin === savedAdminPin))
        ) {
          return NextResponse.json({
            success: true,
            portal: "TAFE_CRM",
            redirectTo: "/admin",
            user: {
              id: savedAdminRow?.id || "11111111-1111-1111-1111-111111111111",
              name: savedAdminRow?.name || "Masruf Rahman",
              email: savedAdminRow?.email || "admin@bubt.edu.bd",
              role: "ADMIN",
              department: savedAdminRow?.department || "Executive Management",
              phone: savedAdminRow?.phone || "+8801935734566",
              pin: savedAdminPin,
              avatar: savedAdminRow?.avatar || "/logo.png",
              joinedDate: savedAdminRow?.joined_date || "2024-01-01",
              isActive: true,
            },
          });
        }

        // 3. Check PostgreSQL / Memory CRM Staff, Admin & Intern Accounts by Email
        const userRes = isPostgresConfigured
          ? await queryDb(
              "SELECT * FROM public.users WHERE LOWER(email) = $1 LIMIT 1",
              [inputIdentifier]
            ).catch(() => ({ rows: [] as any[] }))
          : { rows: [] as any[] };

        const dbUser =
          userRes.rows[0] ||
          memoryUsers.find((u) => String(u.email || "").toLowerCase() === inputIdentifier);
        if (
          dbUser &&
          (String(dbUser.pin || "").trim() === inputPin ||
            (dbUser.role === "ADMIN" && inputPin === tafeAdminPassword))
        ) {
          return NextResponse.json({
            success: true,
            portal: "TAFE_CRM",
            redirectTo: dbUser.role === "ADMIN" ? "/admin" : "/intern",
            user: {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role,
              department: dbUser.department,
              phone: dbUser.phone,
              pin: String(dbUser.pin || ""),
              avatar: dbUser.avatar || "/logo.png",
              joinedDate: dbUser.joined_date || dbUser.joinedDate,
              isActive: dbUser.is_active !== false,
              position: dbUser.position || undefined,
              internCertificateId: dbUser.intern_certificate_id || dbUser.internCertificateId || undefined,
              contribution: dbUser.contribution || undefined,
              startingDate: dbUser.starting_date || dbUser.startingDate || undefined,
              endingDate: dbUser.ending_date || dbUser.endingDate || undefined,
            },
          });
        }

        return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
      }

      case "VERIFY_ADMIN_PIN": {
        const inputPin = String(payload?.pin || "").trim();
        const tafeAdminPassword = process.env.TAFE_ADMIN_PASSWORD || "Bubt#Tafe$2026!Crm9";
        const adminRes = isPostgresConfigured
          ? await queryDb("SELECT pin FROM public.users WHERE role = 'ADMIN'").catch(() => ({ rows: [] as any[] }))
          : { rows: memoryUsers.filter((u) => u.role === "ADMIN") };
        const matchedDb = adminRes.rows.some((r: any) => String(r.pin || "").trim() === inputPin);
        const matchedSysPin =
          memoryCrmSystemSettings?.crmAdminPin &&
          String(memoryCrmSystemSettings.crmAdminPin).trim() === inputPin;
        if (matchedDb || matchedSysPin || inputPin === tafeAdminPassword || inputPin === "2026") {
          return NextResponse.json({ success: true });
        }
        return NextResponse.json({ success: false }, { status: 401 });
      }

      case "VERIFY_IELTS_ADMIN": {
        const userId = String(payload?.userId || "").trim().toLowerCase();
        const passcode = String(payload?.passcode || payload?.password || "").trim();
        const ieltsAdminUserId = (process.env.IELTS_ADMIN_USER_ID || "IELTS-ADM-4M7Q").toLowerCase();
        const ieltsAdminPassword = process.env.IELTS_ADMIN_PASSWORD || "CdIelts#Bubt$2026!Exm7";
        const idValid = !userId || userId === ieltsAdminUserId;
        if (idValid && passcode === ieltsAdminPassword) {
          return NextResponse.json({ success: true });
        }
        return NextResponse.json({ success: false }, { status: 401 });
      }

      case "UPSERT_IELTS_CANDIDATE": {
        const c = payload;
        if (!c || !c.id) return NextResponse.json({ success: false }, { status: 400 });
        memoryIeltsCandidates = [c, ...memoryIeltsCandidates.filter((x) => x.id !== c.id)];
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          explicitlyCleared: false,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.ielts_candidates (id, name, email, mobile, university, address, target_band, registered_at, data)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (id) DO UPDATE SET
               name = EXCLUDED.name, email = EXCLUDED.email, mobile = EXCLUDED.mobile,
               university = EXCLUDED.university, address = EXCLUDED.address,
               target_band = EXCLUDED.target_band, data = EXCLUDED.data`,
            [
              c.id,
              c.name || "Candidate",
              c.email || "",
              c.mobile || "",
              c.university || "BUBT",
              c.address || "",
              Number(c.targetBand || 7.5),
              c.registeredAt || new Date().toISOString(),
              JSON.stringify(c),
            ]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_IELTS_CANDIDATE": {
        const id = String(payload?.id || "");
        if (!id) return NextResponse.json({ success: false }, { status: 400 });
        memoryIeltsCandidates = memoryIeltsCandidates.filter((x) => x.id !== id);
        memoryIeltsAttempts = memoryIeltsAttempts.filter((x) => x.candidateId !== id);
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb("DELETE FROM public.ielts_candidates WHERE id = $1", [id]).catch(() => {});
          await queryDb("DELETE FROM public.ielts_attempts WHERE candidate_id = $1", [id]).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_IELTS_ATTEMPT": {
        const a = extractAndSaveAttemptAudios(payload);
        if (!a || !a.id) return NextResponse.json({ success: false }, { status: 400 });
        memoryIeltsAttempts = [a, ...memoryIeltsAttempts.filter((x) => x.id !== a.id)];
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
          candidates: memoryIeltsCandidates,
          attempts: memoryIeltsAttempts,
          explicitlyCleared: false,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.ielts_attempts (id, candidate_id, test_id, test_title, status, overall_band_score, completed_at, data)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (id) DO UPDATE SET
               status = EXCLUDED.status,
               overall_band_score = EXCLUDED.overall_band_score,
               data = EXCLUDED.data`,
            [
              a.id,
              a.candidateId || "",
              a.testId || "",
              a.testTitle || "",
              a.status || "pending",
              Number(a.overallBandScore || 0),
              a.completedAt || new Date().toISOString(),
              JSON.stringify(a),
            ]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "CLEAR_IELTS_DATA": {
        memoryIeltsCandidates = [];
        memoryIeltsAttempts = [];
        saveLocalIeltsStore({
          mockTests: memoryIeltsMockTests,
          portalConfig: memoryIeltsConfig || { unlockCode: "BUBT-2026" },
          candidates: [],
          attempts: [],
          explicitlyCleared: true,
          updatedAt: new Date().toISOString(),
        });
        if (isPostgresConfigured) {
          await queryDb("DELETE FROM public.ielts_attempts").catch(() => {});
          await queryDb("DELETE FROM public.ielts_candidates").catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "SAVE_IELTS_EXAM_SESSION": {
        const p = extractAndSaveSessionAudios(payload);
        if (!p?.candidateId) return NextResponse.json({ success: false, message: "Missing candidateId" }, { status: 400 });
        if (!(globalThis as any).__ielts_active_sessions) {
          (globalThis as any).__ielts_active_sessions = {};
        }
        (globalThis as any).__ielts_active_sessions[p.candidateId] = p;
        if (isPostgresConfigured) {
          await queryDb(
            `INSERT INTO public.landing_settings (id, data, updated_at)
             VALUES ($1, $2, NOW())
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
            [`ielts_session_${p.candidateId}`, JSON.stringify(p)]
          ).catch(() => {});
        }
        return NextResponse.json({ success: true });
      }

      case "CLEAR_IELTS_EXAM_SESSION": {
        const cid = payload?.candidateId;
        if (cid) {
          if ((globalThis as any).__ielts_active_sessions) {
            delete (globalThis as any).__ielts_active_sessions[cid];
          }
          if (isPostgresConfigured) {
            await queryDb("DELETE FROM public.landing_settings WHERE id = $1", [`ielts_session_${cid}`]).catch(() => {});
          }
        }
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("PostgreSQL POST error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
