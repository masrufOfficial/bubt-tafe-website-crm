'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  CheckCircle2,
  Clock,
  Volume2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Send,
  RotateCcw,
  Upload,
  Edit2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { SPEAKING_PROMPTS } from '@/ielts-portal/lib/mock-data';

function MobileMicContent() {
  const searchParams = useSearchParams();
  const initialSession = searchParams.get('session') || 'MIC-2026';
  const initialPart = (searchParams.get('part') as 'part1' | 'part2' | 'part3') || 'part1';
  const initialCandidateId = searchParams.get('candidateId') || 'BUBT-2026-STUDENT';
  const initialCandidateName = searchParams.get('name') || 'Student';

  const [sessionId, setSessionId] = useState(initialSession);
  const [part, setPart] = useState<'part1' | 'part2' | 'part3'>(initialPart);
  const [candidateId, setCandidateId] = useState(initialCandidateId);
  const [candidateName, setCandidateName] = useState(initialCandidateName);
  const [isEditingSession, setIsEditingSession] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const prompts = SPEAKING_PROMPTS;
  const currentPartPrompt = prompts[part] || prompts.part1;

  // Sync state if query params change
  useEffect(() => {
    const s = searchParams.get('session');
    const p = searchParams.get('part') as 'part1' | 'part2' | 'part3';
    const c = searchParams.get('candidateId');
    const n = searchParams.get('name');
    if (s) setSessionId(s);
    if (p) setPart(p);
    if (c) setCandidateId(c);
    if (n) setCandidateName(n);
  }, [searchParams]);

  // Recording Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    setAudioBlobUrl(null);
    setAudioBase64(null);
    setIsSubmitted(false);
    setUploadNotice(null);

    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone API not supported on this device. You can use the file upload option below.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/aac')) {
          mimeType = 'audio/aac';
        }
      }

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48000 });
      } catch {
        recorder = new MediaRecorder(stream, { mimeType });
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);
        setAudioBlobUrl(blobUrl);

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setAudioBase64(base64);
        };
        reader.readAsDataURL(blob);

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);
    } catch (err: any) {
      console.warn('Mobile mic access warning:', err);
      setMicError(err.message || 'Microphone access denied. Please allow microphone permissions or upload an audio file.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.error('Error stopping mobile recording:', e);
      }
    }
    setIsRecording(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|m4a|wav|aac|ogg|webm)$/i)) {
      alert('Please select a valid audio file (e.g. .m4a, .mp3, .wav, .aac).');
      return;
    }

    const blobUrl = URL.createObjectURL(file);
    setAudioBlobUrl(blobUrl);

    const reader = new FileReader();
    reader.onloadend = () => {
      setAudioBase64(reader.result as string);
      setUploadNotice(`Loaded "${file.name}" (${(file.size / 1024).toFixed(0)} KB)`);
    };
    reader.readAsDataURL(file);
  };

  const togglePlayback = () => {
    if (!audioBlobUrl) return;

    if (!audioPlayerRef.current) {
      audioPlayerRef.current = new Audio(audioBlobUrl);
      audioPlayerRef.current.onended = () => setIsPlaying(false);
    } else {
      audioPlayerRef.current.src = audioBlobUrl;
    }

    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.play().catch((e) => console.warn('Audio play error:', e));
      setIsPlaying(true);
    }
  };

  const handleSubmitAudio = async () => {
    if (!audioBase64) {
      setMicError('Please finish recording or wait a moment for the audio encoding to complete.');
      return;
    }
    setIsSubmitting(true);
    setMicError(null);

    const audioData = audioBase64;

    // 1. Send to server API endpoint for cross-network desktop synchronization
    let serverSynced = false;
    try {
      const res = await fetch('/api/speaking-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ielts-client': 'true',
        },
        body: JSON.stringify({
          sessionId,
          part,
          audioData,
          candidateId,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setMicError(errData.error || `Server upload failed (HTTP ${res.status}). Please try a shorter clip or upload the file directly on the exam computer.`);
        setIsSubmitting(false);
        return;
      }
      serverSynced = true;
    } catch (apiErr) {
      console.warn('API sync attempt error:', apiErr);
    }

    if (!serverSynced && typeof window === 'undefined') {
      setIsSubmitting(false);
      return;
    }

    // 2. Also save to localStorage in case on same origin
    const storageKey = `bubt_speaking_upload_${sessionId}_${part}`;
    try {
      localStorage.setItem(storageKey, audioData);
      localStorage.setItem(`bubt_speaking_sync_ping`, Date.now().toString());

      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('bubt_ielts_speaking_sync');
        bc.postMessage({ sessionId, part, audioData });
        bc.close();
      }
    } catch (e) {
      console.warn('Local storage write warning:', e);
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#070b1e] text-white font-sans flex flex-col justify-between p-4 sm:p-6 selection:bg-[#D4614B]/30">
      {/* ── Top Bar ── */}
      <header className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D4614B]/20 border border-[#D4614B]/30 text-[#D4614B] flex items-center justify-center font-bold">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">IELTS Academy BUBT</div>
            <div className="text-[10px] text-slate-400 font-mono">Mobile Microphone Audio Bridge</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Active</span>
        </div>
      </header>

      {/* ── Main Workspace ── */}
      <main className="flex-1 flex flex-col justify-center py-6 max-w-md mx-auto w-full space-y-5">
        {/* Session & Section Pairing Card */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Candidate:</span>
            <span className="text-white font-bold">{candidateName} ({candidateId})</span>
          </div>

          <div className="flex items-center justify-between text-xs font-mono border-t border-white/10 pt-2">
            <span className="text-slate-400">Session PIN:</span>
            {isEditingSession ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value.toUpperCase())}
                  className="px-2 py-0.5 bg-black/50 border border-blue-400 text-blue-300 rounded font-mono text-xs w-28 uppercase"
                />
                <button
                  onClick={() => setIsEditingSession(false)}
                  className="p-1 rounded bg-blue-600 text-white"
                >
                  <Check className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingSession(true)}
                className="flex items-center gap-1 text-[#D4614B] font-bold hover:underline"
                title="Tap to change session code"
              >
                <span>{sessionId}</span>
                <Edit2 className="w-3 h-3 text-slate-400" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-xs font-mono border-t border-white/10 pt-2">
            <span className="text-slate-400">Target Section:</span>
            <div className="flex items-center gap-1">
              {(['part1', 'part2', 'part3'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPart(p);
                    setIsSubmitted(false);
                    setAudioBlobUrl(null);
                    setAudioBase64(null);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                    part === p
                      ? 'bg-[#D4614B] text-white shadow-xs'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Part Prompt Info */}
        <div className="p-4 rounded-2xl bg-[#0c1229] border border-white/15 space-y-2">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#D4614B]" />
            <span>{currentPartPrompt.title}</span>
          </div>
          {part === 'part2' && 'cueCard' in currentPartPrompt && (
            <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs space-y-2">
              <div className="font-bold text-amber-300">
                {currentPartPrompt.cueCard.topic}
              </div>
              <ul className="list-disc pl-4 text-slate-300 space-y-1 text-[11px]">
                {currentPartPrompt.cueCard.bulletPoints.map((bp, i) => (
                  <li key={i}>{bp}</li>
                ))}
              </ul>
            </div>
          )}
          {part !== 'part2' && 'questions' in currentPartPrompt && (
            <div className="text-[11px] text-slate-300 leading-relaxed">
              Answer the examiner&apos;s interview questions naturally with clear pronunciation and coherent expression.
            </div>
          )}
        </div>

        {/* ── Submission Confirmation Card ── */}
        {isSubmitted ? (
          <div className="p-8 rounded-3xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-white">Audio Transmitted!</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your voice recording for <strong className="text-emerald-400 uppercase">{part}</strong> has been transmitted to your desktop exam and saved for Room 703 trainer evaluation.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setAudioBlobUrl(null);
                  setAudioBase64(null);
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 mx-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Re-record or Change File</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-5">
            {/* Timer Display */}
            <div className="text-center space-y-1">
              <div className="text-4xl sm:text-5xl font-mono font-black tracking-tight text-white">
                {formatTimer(recordingSeconds)}
              </div>
              <div className="text-xs font-mono text-slate-400">
                {isRecording ? (
                  <span className="text-red-400 flex items-center justify-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    Live Microphone Recording...
                  </span>
                ) : audioBlobUrl ? (
                  <span className="text-emerald-400">Audio Ready for Submission</span>
                ) : (
                  <span>Ready to Speak</span>
                )}
              </div>
            </div>

            {/* Pulsing Audio Waveform when recording */}
            {isRecording && (
              <div className="flex items-center justify-center gap-1.5 h-12 w-full max-w-xs">
                {[30, 60, 95, 50, 85, 45, 90, 75, 55, 100, 65, 80, 40].map((h, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-[#D4614B] rounded-full animate-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${(i * 0.1).toFixed(1)}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Big Touch Recording Button */}
            <div className="relative">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 transition-all shadow-2xl active:scale-95 cursor-pointer ${
                  isRecording
                    ? 'bg-red-600 hover:bg-red-700 text-white ring-8 ring-red-600/30 animate-pulse'
                    : 'bg-[#D4614B] hover:bg-[#e06d57] text-white ring-8 ring-[#D4614B]/20'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-8 h-8 fill-white" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-9 h-9" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Record</span>
                  </>
                )}
              </button>
            </div>

            {micError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 text-center space-y-1">
                <p className="font-semibold">{micError}</p>
                <p className="text-[11px] text-slate-400">Tip: You can use the Voice Memo upload button below instead.</p>
              </div>
            )}

            {uploadNotice && (
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300 text-center font-mono">
                {uploadNotice}
              </div>
            )}

            {/* Alternative: Upload Voice Memo / File from Phone */}
            <div className="w-full pt-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg,.webm"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4 text-blue-400" />
                <span>Upload Voice Memo / Audio Recording</span>
              </button>
            </div>

            {/* Review & Submit Actions */}
            {audioBlobUrl && !isRecording && (
              <div className="w-full space-y-3 pt-1">
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 text-emerald-400" />
                      <span>Pause Playback</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-emerald-400" />
                      <span>Listen to Recording</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitAudio}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#D4614B] hover:bg-[#c4533e] text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Transmitting to Exam Desk...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Audio to IELTS Exam Portal</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="text-center pt-4 border-t border-white/10 text-[11px] text-slate-500 font-mono">
        Room 703 Faculty Evaluation System · IELTS Academy BUBT
      </footer>
    </div>
  );
}

export default function MobileMicPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b1e] text-white flex items-center justify-center font-mono text-xs">
          Loading Mobile Microphone Bridge...
        </div>
      }
    >
      <MobileMicContent />
    </Suspense>
  );
}
