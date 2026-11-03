import { NextRequest, NextResponse } from "next/server";

const audioSessions = new Map<string, { audioData: string; timestamp: number; candidateId?: string }>();

const CLEANUP_THRESHOLD_MS = 2 * 60 * 60 * 1000;
const MAX_ACTIVE_SESSIONS = 100;
const MAX_AUDIO_PAYLOAD_CHARS = 8 * 1024 * 1024; // 8 MB max audio payload

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [key, value] of audioSessions.entries()) {
    if (now - value.timestamp > CLEANUP_THRESHOLD_MS) {
      audioSessions.delete(key);
    }
  }
  if (audioSessions.size >= MAX_ACTIVE_SESSIONS) {
    const oldestKey = audioSessions.keys().next().value;
    if (oldestKey) audioSessions.delete(oldestKey);
  }
}

export async function POST(request: NextRequest) {
  try {
    pruneExpiredSessions();
    const body = await request.json();
    const { sessionId, part, audioData, candidateId } = body;

    if (!sessionId || !part || !audioData) {
      return NextResponse.json(
        { error: "Missing required parameters: sessionId, part, and audioData are required." },
        { status: 400 }
      );
    }

    if (typeof audioData !== "string" || audioData.length > MAX_AUDIO_PAYLOAD_CHARS) {
      return NextResponse.json(
        { error: "Audio payload exceeds maximum allowed size (8 MB)." },
        { status: 413 }
      );
    }

    const key = `${String(sessionId).slice(0, 64)}_${String(part).slice(0, 32)}`;
    audioSessions.set(key, {
      audioData,
      timestamp: Date.now(),
      candidateId: candidateId ? String(candidateId).slice(0, 64) : undefined,
    });

    return NextResponse.json({
      success: true,
      message: `Audio synced successfully for session ${sessionId} [${part}].`,
      sessionId,
      part,
      timestamp: Date.now(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process audio payload." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  pruneExpiredSessions();
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session");
  const part = searchParams.get("part");

  if (!sessionId || !part) {
    return NextResponse.json(
      { error: "session and part query parameters are required." },
      { status: 400 }
    );
  }

  const key = `${sessionId}_${part}`;
  const record = audioSessions.get(key);

  if (!record) {
    return NextResponse.json({
      exists: false,
      sessionId,
      part,
    });
  }

  return NextResponse.json({
    exists: true,
    sessionId,
    part,
    audioData: record.audioData,
    timestamp: record.timestamp,
    candidateId: record.candidateId,
  });
}
