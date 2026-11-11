import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isPostgresConfigured, queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const LOCAL_ANALYTICS_FILE = path.join(process.cwd(), "data", "site-analytics.json");
const BOT_UA_PATTERN = /(bot|crawler|spider|slurp|headlesschrome|lighthouse|pingdom|uptimerobot)/i;

let schemaEnsured = false;

interface LocalVisit {
  path: string;
  sessionId: string;
  isIelts: boolean;
  referrer: string;
  visitedAt: string;
}

async function ensureAnalyticsSchema(): Promise<void> {
  if (!isPostgresConfigured || schemaEnsured) return;
  await queryDb(`
    CREATE TABLE IF NOT EXISTS public.site_visits (
      id BIGSERIAL PRIMARY KEY,
      path TEXT NOT NULL,
      session_id TEXT NOT NULL,
      is_ielts BOOLEAN NOT NULL DEFAULT FALSE,
      referrer TEXT,
      visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_site_visits_visited_at ON public.site_visits (visited_at DESC);
    CREATE INDEX IF NOT EXISTS idx_site_visits_session_path ON public.site_visits (session_id, path, visited_at DESC);
  `);
  schemaEnsured = true;
}

function readLocalVisits(): LocalVisit[] {
  try {
    if (fs.existsSync(LOCAL_ANALYTICS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(LOCAL_ANALYTICS_FILE, "utf-8"));
      if (Array.isArray(raw)) return raw;
    }
  } catch {
    // ignore
  }
  return [];
}

function writeLocalVisits(visits: LocalVisit[]): void {
  try {
    const dir = path.dirname(LOCAL_ANALYTICS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_ANALYTICS_FILE, JSON.stringify(visits.slice(-10000), null, 2), "utf-8");
  } catch {
    // ignore
  }
}

function getDhakaDateKey(d: Date): string {
  // Use Asia/Dhaka (+06:00) calendar day so midnight matches BUBT local date
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatDayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function buildDailySkeleton(days: number): Array<{ date: string; label: string; visits: number; uniqueVisitors: number; ieltsVisits: number }> {
  const out: Array<{ date: string; label: string; visits: number; uniqueVisitors: number; ieltsVisits: number }> = [];
  const now = new Date();
  const dhakaTodayStr = getDhakaDateKey(now);
  const [y, m, d] = dhakaTodayStr.split("-").map(Number);
  const baseUtc = Date.UTC(y, (m || 1) - 1, d || 1);

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(baseUtc - i * 86400 * 1000);
    const iso = dt.toISOString().slice(0, 10);
    out.push({
      date: iso,
      label: formatDayLabel(iso),
      visits: 0,
      uniqueVisitors: 0,
      ieltsVisits: 0,
    });
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return NextResponse.json({ recorded: false, reason: "bot" }, { headers: NO_CACHE_HEADERS });
    }

    const body = await req.json().catch(() => ({}));
    const rawPath = String(body?.path || "/").trim().slice(0, 200);
    const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

    // Never count admin or preview routes as public visitor traffic
    if (
      cleanPath.startsWith("/admin") ||
      cleanPath.startsWith("/ielts-portal/admin") ||
      cleanPath.startsWith("/loader-preview") ||
      cleanPath.startsWith("/api/")
    ) {
      return NextResponse.json({ recorded: false, reason: "admin_route" }, { headers: NO_CACHE_HEADERS });
    }

    const sessionId = String(body?.sessionId || "anon").trim().slice(0, 80) || "anon";
    const referrer = String(body?.referrer || "").trim().slice(0, 250);
    const isIelts = cleanPath.startsWith("/ielts-portal");

    if (isPostgresConfigured) {
      await ensureAnalyticsSchema();
      // Deduplicate rapid double-fires/reloads of exact same path by the same session within 10 minutes
      const recent = await queryDb<{ id: string }>(
        `SELECT id FROM public.site_visits
         WHERE session_id = $1 AND path = $2 AND visited_at > NOW() - INTERVAL '10 minutes'
         LIMIT 1`,
        [sessionId, cleanPath]
      );
      if (recent.rows.length > 0) {
        return NextResponse.json({ recorded: false, reason: "dedup" }, { headers: NO_CACHE_HEADERS });
      }
      await queryDb(
        `INSERT INTO public.site_visits (path, session_id, is_ielts, referrer)
         VALUES ($1, $2, $3, $4)`,
        [cleanPath, sessionId, isIelts, referrer || null]
      );
      return NextResponse.json({ recorded: true }, { headers: NO_CACHE_HEADERS });
    }

    const visits = readLocalVisits();
    const tenMinAgo = Date.now() - 10 * 60 * 1000;
    const dup = visits.some(
      (v) => v.sessionId === sessionId && v.path === cleanPath && new Date(v.visitedAt).getTime() > tenMinAgo
    );
    if (!dup) {
      visits.push({ path: cleanPath, sessionId, isIelts, referrer, visitedAt: new Date().toISOString() });
      writeLocalVisits(visits);
    }
    return NextResponse.json({ recorded: !dup }, { headers: NO_CACHE_HEADERS });
  } catch (err: any) {
    console.error("Analytics POST error:", err);
    return NextResponse.json({ recorded: false, error: err?.message }, { status: 500, headers: NO_CACHE_HEADERS });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawDays = parseInt(searchParams.get("days") || "14", 10);
    const days = [7, 14, 30].includes(rawDays) ? rawDays : 14;

    const skeleton = buildDailySkeleton(days);
    const dayMap = new Map(skeleton.map((d) => [d.date, d]));
    const todayKey = getDhakaDateKey(new Date());

    if (isPostgresConfigured) {
      await ensureAnalyticsSchema();

      const [totalsRes, todayRes, dailyRes, topPagesRes] = await Promise.all([
        queryDb<{ total_visits: string; unique_visitors: string; ielts_visits: string }>(`
          SELECT
            COUNT(*)::text AS total_visits,
            COUNT(DISTINCT session_id)::text AS unique_visitors,
            COUNT(*) FILTER (WHERE is_ielts)::text AS ielts_visits
          FROM public.site_visits
        `),
        queryDb<{ today_visits: string; today_unique: string }>(`
          SELECT
            COUNT(*)::text AS today_visits,
            COUNT(DISTINCT session_id)::text AS today_unique
          FROM public.site_visits
          WHERE (visited_at AT TIME ZONE 'Asia/Dhaka')::date = (NOW() AT TIME ZONE 'Asia/Dhaka')::date
        `),
        queryDb<{ day: string; visits: string; unique_visitors: string; ielts_visits: string }>(
          `SELECT
            TO_CHAR((visited_at AT TIME ZONE 'Asia/Dhaka')::date, 'YYYY-MM-DD') AS day,
            COUNT(*)::text AS visits,
            COUNT(DISTINCT session_id)::text AS unique_visitors,
            COUNT(*) FILTER (WHERE is_ielts)::text AS ielts_visits
           FROM public.site_visits
           WHERE visited_at >= NOW() - ($1::int * INTERVAL '1 day') - INTERVAL '1 day'
           GROUP BY 1
           ORDER BY 1 ASC`,
          [days]
        ),
        queryDb<{ path: string; visits: string }>(
          `SELECT path, COUNT(*)::text AS visits
           FROM public.site_visits
           GROUP BY path
           ORDER BY COUNT(*) DESC
           LIMIT 6`
        ),
      ]);

      for (const row of dailyRes.rows) {
        const slot = dayMap.get(row.day);
        if (slot) {
          slot.visits = parseInt(row.visits, 10) || 0;
          slot.uniqueVisitors = parseInt(row.unique_visitors, 10) || 0;
          slot.ieltsVisits = parseInt(row.ielts_visits, 10) || 0;
        }
      }

      const totals = totalsRes.rows[0] || { total_visits: "0", unique_visitors: "0", ielts_visits: "0" };
      const today = todayRes.rows[0] || { today_visits: "0", today_unique: "0" };

      return NextResponse.json(
        {
          configured: true,
          days,
          totalVisits: parseInt(totals.total_visits, 10) || 0,
          uniqueVisitors: parseInt(totals.unique_visitors, 10) || 0,
          ieltsVisits: parseInt(totals.ielts_visits, 10) || 0,
          todayVisits: parseInt(today.today_visits, 10) || 0,
          todayUniqueVisitors: parseInt(today.today_unique, 10) || 0,
          todayDate: todayKey,
          dailySeries: skeleton,
          topPages: topPagesRes.rows.map((p) => ({ path: p.path, count: parseInt(p.visits, 10) || 0 })),
        },
        { headers: NO_CACHE_HEADERS }
      );
    }

    // Local fallback
    const visits = readLocalVisits();
    const uniqueAll = new Set<string>();
    const todayUniqueSet = new Set<string>();
    const dayUniques = new Map<string, Set<string>>();
    const pathCounts = new Map<string, number>();
    let todayVisits = 0;
    let ieltsVisits = 0;

    for (const v of visits) {
      uniqueAll.add(v.sessionId);
      if (v.isIelts) ieltsVisits += 1;
      pathCounts.set(v.path, (pathCounts.get(v.path) || 0) + 1);
      const dayKey = getDhakaDateKey(new Date(v.visitedAt));
      if (dayKey === todayKey) {
        todayVisits += 1;
        todayUniqueSet.add(v.sessionId);
      }
      const slot = dayMap.get(dayKey);
      if (slot) {
        slot.visits += 1;
        if (v.isIelts) slot.ieltsVisits += 1;
        if (!dayUniques.has(dayKey)) dayUniques.set(dayKey, new Set());
        dayUniques.get(dayKey)!.add(v.sessionId);
      }
    }
    for (const [k, set] of dayUniques.entries()) {
      const slot = dayMap.get(k);
      if (slot) slot.uniqueVisitors = set.size;
    }

    return NextResponse.json(
      {
        configured: true,
        days,
        totalVisits: visits.length,
        uniqueVisitors: uniqueAll.size,
        ieltsVisits,
        todayVisits,
        todayUniqueVisitors: todayUniqueSet.size,
        todayDate: todayKey,
        dailySeries: skeleton,
        topPages: Array.from(pathCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([p, count]) => ({ path: p, count })),
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error("Analytics GET error:", err);
    return NextResponse.json(
      {
        configured: false,
        days: 14,
        totalVisits: 0,
        uniqueVisitors: 0,
        ieltsVisits: 0,
        todayVisits: 0,
        todayUniqueVisitors: 0,
        dailySeries: buildDailySkeleton(14),
        topPages: [],
      },
      { headers: NO_CACHE_HEADERS }
    );
  }
}

