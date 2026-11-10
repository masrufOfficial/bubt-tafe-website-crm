import { NextResponse } from "next/server";
import { isPostgresConfigured, queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

// In-memory server-side cache for local/serverless session
let serverLandingSettings: any = null;
let serverNotices: any[] = [];

export async function GET() {
  if (isPostgresConfigured) {
    try {
      const settingsRes = await queryDb(
        "SELECT data FROM public.landing_settings WHERE id = 'global_settings' LIMIT 1"
      );
      const noticesRes = await queryDb(
        "SELECT * FROM public.notices ORDER BY is_pinned DESC, created_at DESC"
      );

      if (settingsRes.rows[0]?.data) {
        serverLandingSettings = settingsRes.rows[0].data;
      }
      if (noticesRes.rows?.length) {
        serverNotices = noticesRes.rows;
      }

      return NextResponse.json(
        {
          landingSettings: settingsRes.rows[0]?.data || serverLandingSettings,
          notices: noticesRes.rows || serverNotices,
          source: "postgresql",
        },
        { headers: NO_CACHE_HEADERS }
      );
    } catch (e) {
      console.warn("PostgreSQL API error, serving fallback", e);
    }
  }

  return NextResponse.json(
    {
      landingSettings: serverLandingSettings,
      notices: serverNotices,
      source: "server_memory",
    },
    { headers: NO_CACHE_HEADERS }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, settings, notices, noticeId } = body;

    if (action === "UPDATE_SETTINGS" && settings) {
      serverLandingSettings = settings;

      if (isPostgresConfigured) {
        await queryDb(
          `INSERT INTO public.landing_settings (id, data, updated_at)
           VALUES ('global_settings', $1, $2)
           ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
          [JSON.stringify(settings), new Date().toISOString()]
        );
      }

      return NextResponse.json({ success: true, settings: serverLandingSettings });
    }

    if (action === "UPDATE_NOTICES" && notices) {
      serverNotices = notices;

      if (isPostgresConfigured) {
        for (const n of notices) {
          await queryDb(
            `INSERT INTO public.notices (id, title, description, content, category, date, is_active, is_pinned, link)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             ON CONFLICT (id) DO UPDATE SET
               title = EXCLUDED.title, description = EXCLUDED.description, content = EXCLUDED.content,
               category = EXCLUDED.category, date = EXCLUDED.date, is_active = EXCLUDED.is_active,
               is_pinned = EXCLUDED.is_pinned, link = EXCLUDED.link`,
            [
              n.id,
              n.title,
              n.description || n.content,
              n.content,
              n.category || "GENERAL",
              n.date || new Date().toISOString().split("T")[0],
              n.isActive !== false,
              n.isPinned || false,
              n.link || null,
            ]
          );
        }
      }

      return NextResponse.json({ success: true, notices: serverNotices });
    }

    if (action === "DELETE_NOTICE" && noticeId) {
      serverNotices = serverNotices.filter((n) => n.id !== noticeId);

      if (isPostgresConfigured) {
        await queryDb("DELETE FROM public.notices WHERE id = $1", [noticeId]);
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
