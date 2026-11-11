import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface ListeningSyncSession {
  sessionId: string;
  testId: string;
  testTitle: string;
  part: number;
  audioUrl: string;
  isPlaying: boolean;
  currentTime: number;
  playbackSpeed: number;
  command?: "play" | "pause" | "restart" | "part" | "sync";
  commandSeq: number;
  candidateId?: string;
  candidateName?: string;
  mobileConnected: boolean;
  lastMobilePing?: number;
  updatedAt: number;
}

const listeningSessions = new Map<string, ListeningSyncSession>();

const CLEANUP_THRESHOLD_MS = 4 * 60 * 60 * 1000;
const MAX_ACTIVE_SESSIONS = 250;

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [key, value] of listeningSessions.entries()) {
    if (now - value.updatedAt > CLEANUP_THRESHOLD_MS) {
      listeningSessions.delete(key);
    }
  }
  while (listeningSessions.size >= MAX_ACTIVE_SESSIONS) {
    const oldestKey = listeningSessions.keys().next().value;
    if (!oldestKey) break;
    listeningSessions.delete(oldestKey);
  }
}

export async function POST(request: NextRequest) {
  try {
    pruneExpiredSessions();
    const body = await request.json();
    const sessionId = String(body.sessionId || "").trim().slice(0, 64);

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required." },
        { status: 400 }
      );
    }

    const existing = listeningSessions.get(sessionId);
    const now = Date.now();
    const role = body.role === "mobile" ? "mobile" : "desktop";

    if (role === "mobile") {
      const updated: ListeningSyncSession = existing
        ? {
            ...existing,
            mobileConnected: true,
            lastMobilePing: now,
            updatedAt: now,
          }
        : {
            sessionId,
            testId: String(body.testId || "bubt-ielts-mock-1").slice(0, 64),
            testTitle: String(body.testTitle || "IELTS Academic Listening").slice(0, 140),
            part: Math.min(4, Math.max(1, Number(body.part) || 1)),
            audioUrl: String(body.audioUrl || "/audio/mock1-section1.mp3").slice(0, 300),
            isPlaying: false,
            currentTime: 0,
            playbackSpeed: 1.0,
            commandSeq: 1,
            candidateId: body.candidateId ? String(body.candidateId).slice(0, 64) : undefined,
            candidateName: body.candidateName ? String(body.candidateName).slice(0, 80) : undefined,
            mobileConnected: true,
            lastMobilePing: now,
            updatedAt: now,
          };

      listeningSessions.set(sessionId, updated);
      return NextResponse.json({ exists: true, session: updated });
    }

    const nextPart = Math.min(4, Math.max(1, Number(body.part ?? existing?.part ?? 1)));
    const nextSeq = (existing?.commandSeq || 0) + (body.command ? 1 : 0);
    const mobileIsFresh =
      Boolean(existing?.mobileConnected) &&
      Boolean(existing?.lastMobilePing) &&
      now - (existing?.lastMobilePing || 0) < 25000;

    const sessionRecord: ListeningSyncSession = {
      sessionId,
      testId: String(body.testId || existing?.testId || "bubt-ielts-mock-1").slice(0, 64),
      testTitle: String(body.testTitle || existing?.testTitle || "IELTS Academic Listening").slice(0, 140),
      part: nextPart,
      audioUrl: String(body.audioUrl || existing?.audioUrl || `/audio/mock1-section${nextPart}.mp3`).slice(0, 300),
      isPlaying: typeof body.isPlaying === "boolean" ? body.isPlaying : existing?.isPlaying || false,
      currentTime: Number.isFinite(Number(body.currentTime)) ? Math.max(0, Number(body.currentTime)) : existing?.currentTime || 0,
      playbackSpeed: Number.isFinite(Number(body.playbackSpeed)) ? Number(body.playbackSpeed) : existing?.playbackSpeed || 1.0,
      command: body.command || existing?.command,
      commandSeq: nextSeq,
      candidateId: body.candidateId ? String(body.candidateId).slice(0, 64) : existing?.candidateId,
      candidateName: body.candidateName ? String(body.candidateName).slice(0, 80) : existing?.candidateName,
      mobileConnected: mobileIsFresh,
      lastMobilePing: existing?.lastMobilePing,
      updatedAt: now,
    };

    listeningSessions.set(sessionId, sessionRecord);

    return NextResponse.json({
      success: true,
      session: sessionRecord,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update listening sync session." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  pruneExpiredSessions();
  const { searchParams } = new URL(request.url);
  const sessionId = (searchParams.get("session") || "").trim().slice(0, 64);
  const isMobilePoll = searchParams.get("role") === "mobile";

  if (!sessionId) {
    return NextResponse.json(
      { error: "session query parameter is required." },
      { status: 400 }
    );
  }

  const record = listeningSessions.get(sessionId);
  if (!record) {
    return NextResponse.json({
      exists: false,
      sessionId,
    });
  }

  const now = Date.now();
  if (isMobilePoll) {
    record.mobileConnected = true;
    record.lastMobilePing = now;
    record.updatedAt = now;
    listeningSessions.set(sessionId, record);
  } else {
    record.mobileConnected =
      Boolean(record.lastMobilePing) && now - (record.lastMobilePing || 0) < 25000;
  }

  return NextResponse.json({
    exists: true,
    session: record,
  });
}

