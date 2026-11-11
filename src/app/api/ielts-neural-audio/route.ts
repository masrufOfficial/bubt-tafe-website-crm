import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { INITIAL_MOCK_TESTS } from '@/ielts-portal/lib/mock-data';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const AUDIO_DIR = path.join(process.cwd(), 'public', 'audio');

function pickVoiceForSpeaker(speakerRaw: string, lineIndex: number, section: number): { voice: string; rate: string } {
  const s = speakerRaw.toLowerCase();
  if (s.includes('announcer') || s.includes('narrator') || s.startsWith('section')) {
    return { voice: 'en-GB-LibbyNeural', rate: '-4%' };
  }
  if (
    s.includes('officer') ||
    s.includes('receptionist') ||
    s.includes('librarian') ||
    s.includes('sarah') ||
    s.includes('maya') ||
    s.includes('chloe') ||
    s.includes('clara') ||
    s.includes('fiona') ||
    s.includes('coordinator') ||
    s.includes('agent') ||
    s.includes('advisor') ||
    s.includes('curator') ||
    s.includes('female') ||
    s.includes('tutor (female)')
  ) {
    return { voice: section % 2 === 0 ? 'en-AU-NatashaNeural' : 'en-GB-SoniaNeural', rate: '-2%' };
  }
  if (
    s.includes('professor') ||
    s.includes('dr.') ||
    s.includes('supervisor') ||
    s.includes('lecturer') ||
    s.includes('director') ||
    s.includes('inspector')
  ) {
    return { voice: section === 4 ? 'en-AU-WilliamNeural' : 'en-GB-ThomasNeural', rate: '-3%' };
  }
  if (
    s.includes('student b') ||
    s.includes('colleague') ||
    s.includes('emily') ||
    s.includes('helen') ||
    s.includes('nina')
  ) {
    return { voice: 'en-AU-NatashaNeural', rate: '-2%' };
  }
  // Default male student / applicant / caller / visitor
  return {
    voice: lineIndex % 2 === 0 ? 'en-GB-RyanNeural' : 'en-AU-WilliamNeural',
    rate: '-2%',
  };
}

function createSilenceFramesMp3(durationMs: number): Buffer {
  // Valid MPEG-2 Layer 3 (24kHz, 96kbps, mono, 288 bytes/frame, 24ms/frame) zero-amplitude silence frame
  const frameSize = 288;
  const frameCount = Math.max(1, Math.round(durationMs / 24));
  const frame = Buffer.alloc(frameSize, 0);
  // Header bytes: 0xFF 0xF3 0xA4 0xC4 -> Sync + MPEG2 + Layer3 + NoCRC, 96kbps + 24kHz + no pad, Mono
  frame[0] = 0xff;
  frame[1] = 0xf3;
  frame[2] = 0xa4;
  frame[3] = 0xc4;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/&/g, ' and ')
    .replace(/</g, '')
    .replace(/>/g, '')
    .replace(/£(\d[\d,]*)/g, '$1 pounds')
    .replace(/\bDr\.\s*/g, 'Doctor ')
    .replace(/\bSPSS\b/g, 'S P S S')
    .replace(/\bAPA\b/g, 'A P A')
    .replace(/—/g, ', ');
}

function parseTranscriptIntoTurns(script: string, section: number): Array<{ voice: string; text: string; rate: string; pauseAfterMs: number }> {
  const lines = script
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const turns: Array<{ voice: string; text: string; rate: string; pauseAfterMs: number }> = [];
  const hasExplicitAnnouncer = lines.some((l) => l.toLowerCase().startsWith('announcer:'));

  if (!hasExplicitAnnouncer) {
    turns.push({
      voice: 'en-GB-LibbyNeural',
      text: `IELTS Listening, Part ${section}. First, you have some time to look at the questions for Part ${section}.`,
      rate: '-4%',
      pauseAfterMs: 1800,
    });
  }

  lines.forEach((line, idx) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx < 35) {
      const speaker = line.slice(0, colonIdx).trim();
      const spoken = cleanTextForSpeech(line.slice(colonIdx + 1).trim());
      if (!spoken) return;
      // Metadata heading lines starting with "Section X:" should not be read aloud when an Announcer line follows
      if (speaker.toLowerCase().startsWith('section')) {
        if (!hasExplicitAnnouncer) {
          turns.push({ voice: 'en-GB-LibbyNeural', text: `${speaker}. ${spoken}`, rate: '-4%', pauseAfterMs: 700 });
        }
      } else {
        const isAnnouncer = speaker.toLowerCase().includes('announcer');
        const { voice, rate } = pickVoiceForSpeaker(speaker, idx, section);
        turns.push({ voice, text: spoken, rate, pauseAfterMs: isAnnouncer ? 2000 : 380 });
      }
    } else {
      const { voice, rate } = pickVoiceForSpeaker(section === 4 ? 'Lecturer' : section === 2 ? 'Director' : 'Speaker', idx, section);
      turns.push({ voice, text: cleanTextForSpeech(line), rate, pauseAfterMs: 380 });
    }
  });

  turns.push({
    voice: 'en-GB-LibbyNeural',
    text: `That is the end of Part ${section}. You now have half a minute to check your answers.`,
    rate: '-4%',
    pauseAfterMs: 1200,
  });

  return turns;
}

async function synthesizeTurnBuffer(voice: string, text: string, rate = '-2%'): Promise<Buffer> {
  const { MsEdgeTTS, OUTPUT_FORMAT } = eval('require')('msedge-tts');
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text, { rate, pitch: '+0Hz' });
      const chunks: Buffer[] = [];
      await new Promise<void>((res, rej) => {
        audioStream.on('data', (d: Buffer) => chunks.push(Buffer.from(d)));
        audioStream.on('end', () => res());
        audioStream.on('error', (e: Error) => rej(e));
      });
      tts.close();
      return Buffer.concat(chunks);
    } catch (err) {
      if (attempt === 6) throw err;
      await new Promise((r) => setTimeout(r, 700 * attempt));
    }
  }
  return Buffer.alloc(0);
}

async function synthesizeFullScriptToMp3(script: string, section: number): Promise<Buffer> {
  const turns = parseTranscriptIntoTurns(script, section);
  const buffers: Buffer[] = [];
  for (let i = 0; i < turns.length; i += 1) {
    const t = turns[i];
    const buf = await synthesizeTurnBuffer(t.voice, t.text, t.rate);
    buffers.push(buf);
    if (t.pauseAfterMs > 0) {
      buffers.push(createSilenceFramesMp3(t.pauseAfterMs));
    }
  }
  return Buffer.concat(buffers);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const testId = (searchParams.get('testId') || 'cambridge-21-t1').replace(/[^a-zA-Z0-9_-]/g, '');
    const section = Math.min(4, Math.max(1, Number(searchParams.get('section') || '1')));

    if (!fs.existsSync(AUDIO_DIR)) {
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
    }

    const cachedFilename = `${testId}-section${section}.mp3`;
    const cachedFilePath = path.join(AUDIO_DIR, cachedFilename);

    if (fs.existsSync(cachedFilePath)) {
      const fileBuffer = fs.readFileSync(cachedFilePath);
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': String(fileBuffer.length),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000',
        },
      });
    }

    // Find the test in INITIAL_MOCK_TESTS
    const foundTest = INITIAL_MOCK_TESTS.find((t) => t.id === testId) || INITIAL_MOCK_TESTS[0];
    const script =
      foundTest?.listeningAudioScripts?.[section] ||
      `Section ${section}: Welcome to the official IELTS Listening examination for ${foundTest?.title || testId}.`;

    const mp3Buffer = await synthesizeFullScriptToMp3(script, section);
    if (mp3Buffer.length > 0) {
      fs.writeFileSync(cachedFilePath, mp3Buffer);
    }

    return new NextResponse(new Uint8Array(mp3Buffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(mp3Buffer.length),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch (error: any) {
    console.error('Failed to synthesize neural IELTS audio:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to synthesize neural audio' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const testId = String(body.testId || 'custom-test').replace(/[^a-zA-Z0-9_-]/g, '');
    const section = Math.min(4, Math.max(1, Number(body.section || 1)));
    const script = String(body.script || '').trim();

    if (!script) {
      return NextResponse.json({ error: 'Transcript script is required' }, { status: 400 });
    }

    if (!fs.existsSync(AUDIO_DIR)) {
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
    }

    const mp3Buffer = await synthesizeFullScriptToMp3(script, section);
    const filename = `${testId}-section${section}-${Date.now()}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    fs.writeFileSync(filePath, mp3Buffer);

    // Also overwrite the canonical cached path so direct lookups get the updated file
    const canonicalPath = path.join(AUDIO_DIR, `${testId}-section${section}.mp3`);
    fs.writeFileSync(canonicalPath, mp3Buffer);

    return NextResponse.json({
      ok: true,
      url: `/audio/${filename}`,
      sizeBytes: mp3Buffer.length,
    });
  } catch (error: any) {
    console.error('POST /api/ielts-neural-audio error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to generate neural audio' },
      { status: 500 }
    );
  }
}
