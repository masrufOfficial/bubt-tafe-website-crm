import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const testId = String(formData.get("testId") || "custom").replace(/[^a-zA-Z0-9_-]/g, "");
    const section = String(formData.get("section") || "1").replace(/[^0-9]/g, "");

    if (!file) {
      return NextResponse.json({ success: false, message: "No audio file provided" }, { status: 400 });
    }

    const originalName = file.name || "audio.mp3";
    const ext = path.extname(originalName).toLowerCase() || ".mp3";
    const allowedExts = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".webm"];
    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { success: false, message: "Unsupported audio format. Please upload MP3, WAV, OGG, or M4A." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const audioDir = path.join(process.cwd(), "public", "audio");
    await mkdir(audioDir, { recursive: true });

    const safeFileName = `${testId}-section${section}-${Date.now()}${ext}`;
    const filePath = path.join(audioDir, safeFileName);
    await writeFile(filePath, buffer);

    return NextResponse.json({
      success: true,
      url: `/audio/${safeFileName}`,
      fileName: safeFileName,
    });
  } catch (error: any) {
    console.error("Audio upload error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to upload audio file" },
      { status: 500 }
    );
  }
}

