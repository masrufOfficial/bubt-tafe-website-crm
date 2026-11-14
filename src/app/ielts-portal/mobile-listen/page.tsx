'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Headphones,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Smartphone,
  CheckCircle2,
  BellRing,
  Radio,
  Edit2,
  Check,
  RefreshCw,
} from 'lucide-react';
import { INITIAL_MOCK_TESTS } from '@/ielts-portal/lib/mock-data';

function MobileListenContent() {
  const searchParams = useSearchParams();
  const initialSession = searchParams.get('session') || 'LST-2026';
  const initialTestId = searchParams.get('testId') || 'bubt-ielts-mock-1';
  const initialPart = Math.min(4, Math.max(1, Number(searchParams.get('part') || '1')));
  const initialAudioParam = searchParams.get('audio') || '';
  const initialCandidateId = searchParams.get('candidateId') || 'BUBT-CANDIDATE';
  const initialCandidateName = searchParams.get('name') || 'Student';

  const [sessionId, setSessionId] = useState(initialSession);
  const [testId, setTestId] = useState(initialTestId);
  const [testTitle, setTestTitle] = useState('IELTS Academic Listening');
  const [part, setPart] = useState<number>(initialPart);
  const [audioUrl, setAudioUrl] = useState<string>(initialAudioParam);
  const [candidateId, setCandidateId] = useState(initialCandidateId);
  const [candidateName, setCandidateName] = useState(initialCandidateName);

  const [isEditingSession, setIsEditingSession] = useState(false);
  const [sessionInput, setSessionInput] = useState(initialSession);

  const [isDesktopLinked, setIsDesktopLinked] = useState(false);
  const [followDesktop, setFollowDesktop] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [soundChecked, setSoundChecked] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [playedParts, setPlayedParts] = useState<Record<number, boolean>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastCommandSeqRef = useRef<number>(0);
  const maxPlayedTimeRef = useRef<number>(0);

  useEffect(() => {
    maxPlayedTimeRef.current = 0;
  }, [part]);

  const resolvePartAudioUrl = (tId: string, sec: number, overrideUrl?: string) => {
    if (overrideUrl) return overrideUrl;
    const found = INITIAL_MOCK_TESTS.find((t) => t.id === tId);
    if (found?.listeningAudioUrls?.[sec]) return found.listeningAudioUrls[sec];
    if (tId === 'bubt-ielts-mock-2' || tId === 'cambridge-21-t2') return `/audio/mock2-section${sec}.mp3`;
    if (tId === 'bubt-ielts-mock-1' || tId === 'cambridge-21-t1') return `/audio/mock1-section${sec}.mp3`;
    return `/api/ielts-neural-audio?testId=${encodeURIComponent(tId)}&section=${sec}`;
  };

  // Initialize resolved track if audio param missing
  useEffect(() => {
    const found = INITIAL_MOCK_TESTS.find((t) => t.id === initialTestId);
    if (found) setTestTitle(found.title);
    if (!initialAudioParam) {
      setAudioUrl(resolvePartAudioUrl(initialTestId, initialPart));
    }
  }, [initialAudioParam, initialPart, initialTestId]);

  // Register & poll desktop sync session
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch(
          `/api/listening-sync?session=${encodeURIComponent(sessionId)}&role=mobile`,
          { cache: 'no-store' }
        );
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!data.exists || !data.session) {
          // Initialize registration ping so desktop immediately sees phone ready
          await fetch('/api/listening-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              role: 'mobile',
              sessionId,
              testId,
              testTitle,
              part,
              audioUrl: audioUrl || resolvePartAudioUrl(testId, part),
              candidateId,
              candidateName,
            }),
          }).catch(() => {});
          return;
        }

        const sess = data.session;
        setIsDesktopLinked(true);
        if (sess.testId) setTestId(sess.testId);
        if (sess.testTitle) setTestTitle(sess.testTitle);
        if (sess.candidateName) setCandidateName(sess.candidateName);
        if (sess.candidateId) setCandidateId(sess.candidateId);

        if (followDesktop) {
          if (sess.part && sess.part !== part) {
            setPart(sess.part);
          }
          if (sess.audioUrl && sess.audioUrl !== audioUrl) {
            setAudioUrl(sess.audioUrl);
            setCurrentTime(0);
          }
          if (typeof sess.playbackSpeed === 'number' && sess.playbackSpeed !== playbackSpeed) {
            setPlaybackSpeed(sess.playbackSpeed);
          }
          if (sess.commandSeq && sess.commandSeq > lastCommandSeqRef.current) {
            lastCommandSeqRef.current = sess.commandSeq;
            const el = audioRef.current;
            if (el && audioUnlocked) {
              if (sess.command === 'restart') {
                el.currentTime = 0;
                el.play().catch(() => {});
              } else if (sess.command === 'play' && el.paused) {
                if (typeof sess.currentTime === 'number' && Math.abs(el.currentTime - sess.currentTime) > 2) {
                  el.currentTime = sess.currentTime;
                }
                el.play().catch(() => {});
              } else if (sess.command === 'pause' && !el.paused) {
                el.pause();
              }
            }
          }
        }
      } catch {
        // ignore transient poll error
      }
    };

    poll();
    const timer = setInterval(poll, 1600);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [sessionId, followDesktop, part, audioUrl, playbackSpeed, audioUnlocked, testId, testTitle, candidateId, candidateName]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.muted = isMuted;
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [volume, isMuted, playbackSpeed]);

  const handleSoundCheck = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
      setSoundChecked(true);
      setAudioUnlocked(true);
    } catch {
      setAudioUnlocked(true);
    }
  };

  const handleTogglePlay = async () => {
    setAudioUnlocked(true);
    setAudioError(null);
    const el = audioRef.current;
    if (!el) return;
    if (playedParts[part]) return;

    // Strict Official Exam Rule: Listening audio runs continuously once started. No pausing allowed.
    if (isPlaying) {
      return;
    }

    try {
      el.playbackRate = playbackSpeed;
      await el.play();
      setIsPlaying(true);
    } catch {
      setAudioError('Tap Play once more after checking earphones to allow mobile browser playback.');
    }
  };

  const handleRestart = async () => {
    setAudioUnlocked(true);
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleSelectPart = (p: number) => {
    setPart(p);
    const nextUrl = resolvePartAudioUrl(testId, p);
    setAudioUrl(nextUrl);
    setCurrentTime(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return '00:00';
    const total = Math.floor(secs);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const activeSrc = audioUrl || resolvePartAudioUrl(testId, part);

  return (
    <div className="min-h-screen bg-[#070b1e] text-white font-sans flex flex-col justify-between p-4 sm:p-6">
      <audio
        ref={audioRef}
        src={activeSrc}
        preload="auto"
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
        }}
        onSeeking={() => {
          // Strictly prevent seeking backwards or forwards
          if (audioRef.current && Math.abs(audioRef.current.currentTime - maxPlayedTimeRef.current) > 1) {
            audioRef.current.currentTime = maxPlayedTimeRef.current;
          }
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          if (t < maxPlayedTimeRef.current - 0.75) {
            if (audioRef.current) audioRef.current.currentTime = maxPlayedTimeRef.current;
          } else {
            maxPlayedTimeRef.current = t;
            setCurrentTime(t);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setPlayedParts((prev) => ({ ...prev, [part]: true }));
        }}
        onError={() => setAudioError('Could not load section audio stream. Check connection and tap Reload.')}
      />

      {/* Top Header */}
      <header className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#df5647]/20 border border-[#df5647]/40 text-[#df5647] flex items-center justify-center">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">BUBT TAFE • IELTS Listening</div>
            <div className="text-[10px] text-slate-400 font-mono">Mobile Earphone Audio Receiver</div>
          </div>
        </div>

        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono border ${
            isDesktopLinked
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isDesktopLinked ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span>{isDesktopLinked ? 'Synced to PC' : 'Ready'}</span>
        </div>
      </header>

      {/* Main Receiver Body */}
      <main className="flex-1 flex flex-col justify-center py-5 max-w-md mx-auto w-full space-y-4">
        {/* Session & Candidate Box */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-mono">Candidate:</span>
            <span className="font-bold text-white truncate max-w-[220px]">
              {candidateName} ({candidateId})
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-slate-400 font-mono">Exam Paper:</span>
            <span className="font-semibold text-sky-300 truncate max-w-[220px]">{testTitle}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono">
            <span className="text-slate-400">Session Code:</span>
            {isEditingSession ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={sessionInput}
                  onChange={(e) => setSessionInput(e.target.value.toUpperCase())}
                  className="px-2 py-0.5 bg-black/60 border border-sky-400 text-sky-200 rounded w-28 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (sessionInput.trim()) setSessionId(sessionInput.trim());
                    setIsEditingSession(false);
                  }}
                  className="p-1 rounded bg-sky-600 text-white"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSessionInput(sessionId);
                  setIsEditingSession(true);
                }}
                className="flex items-center gap-1 text-[#df5647] font-bold hover:underline"
              >
                <span>{sessionId}</span>
                <Edit2 className="w-3 h-3 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* Section Switcher */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSelectPart(p)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                part === p
                  ? 'bg-[#df5647] border-[#df5647] text-white shadow-lg shadow-red-600/20'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div>Part {p}</div>
              <div className="text-[9px] font-mono opacity-80">Qs {p * 10 - 9}-{p * 10}</div>
            </button>
          ))}
        </div>

        {/* Main Audio Player Card */}
        <div className="p-5 rounded-3xl bg-gradient-to-b from-[#0f1735] to-[#0a1026] border border-white/15 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/25">
              <Radio className="w-3.5 h-3.5" />
              Section {part} Official Audio
            </span>
            <button
              type="button"
              onClick={handleSoundCheck}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                soundChecked
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-white/10 border-white/15 text-slate-200'
              }`}
            >
              <BellRing className="w-3 h-3" />
              <span>{soundChecked ? 'Earphones OK' : 'Test Sound'}</span>
            </button>
          </div>

          {/* Big Center Play Button */}
          {playedParts[part] ? (
            <div className="flex flex-col items-center gap-2 py-4">
              <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 text-slate-500 flex items-center justify-center select-none cursor-not-allowed">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="text-xs font-bold text-slate-400">
                Part {part} Audio Played (1 of 1 Allowed)
              </div>
            </div>
          ) : isPlaying ? (
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-2xl bg-emerald-600 text-white ring-8 ring-emerald-500/25 animate-pulse select-none cursor-default">
                <Headphones className="w-10 h-10" />
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Playing Part {part} (Continuous • No Pause)</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95 bg-[#df5647] hover:bg-red-500 text-white ring-8 ring-[#df5647]/25 cursor-pointer"
              >
                <Play className="w-10 h-10 fill-current ml-1" />
              </button>
              <div className="text-xs font-semibold text-slate-300">
                Tap to Start Part {part} Audio
              </div>
            </div>
          )}

          {/* Strictly One-Way Continuous Audio Progress (Seeking Prohibited) */}
          <div className="space-y-2">
            <div
              className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-white/10"
              title="Official CD-IELTS Rule: Continuous audio stream. Forward & backward seeking is disabled."
            >
              <div
                className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 transition-all duration-300"
                style={{
                  width: `${duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0}%`,
                }}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
              <span className="text-white font-bold">{formatTime(currentTime)}</span>
              <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                Single Playback • Seeking Disabled
              </span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Secondary Controls (Restart Removed) */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-400 font-semibold select-none">
              <Headphones className="w-3.5 h-3.5 text-sky-400" />
              <span>Continuous Audio</span>
            </div>

            <div className="flex items-center gap-1 bg-black/30 p-1 rounded-xl border border-white/10">
              {[0.9, 1.0, 1.15].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPlaybackSpeed(s)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                    playbackSpeed === s ? 'bg-[#df5647] text-white' : 'text-slate-400'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>
          </div>

          {audioError && (
            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-[11px] text-red-200 text-center space-y-1">
              <p>{audioError}</p>
              <button
                type="button"
                onClick={() => {
                  setAudioError(null);
                  audioRef.current?.load();
                }}
                className="inline-flex items-center gap-1 text-white underline font-bold"
              >
                <RefreshCw className="w-3 h-3" /> Reload Track
              </button>
            </div>
          )}
        </div>

        {/* Auto-follow Desktop Switch */}
        <label className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs cursor-pointer">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-sky-400" />
            <div>
              <div className="font-bold text-white">Auto-Follow PC Section &amp; Controls</div>
              <div className="text-[10px] text-slate-400">
                Automatically switches Parts when you click them on desktop
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={followDesktop}
            onChange={(e) => setFollowDesktop(e.target.checked)}
            className="w-4 h-4 accent-[#df5647]"
          />
        </label>

        {audioUnlocked && (
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Earphone playback unlocked. Enter answers on your computer screen.</span>
          </div>
        )}
      </main>

      <footer className="text-center pt-3 border-t border-white/10 text-[11px] text-slate-500 font-mono">
        IELTS Academy BUBT • Mobile Listening Audio Bridge
      </footer>
    </div>
  );
}

export default function MobileListenPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b1e] text-white flex items-center justify-center font-mono text-xs">
          Connecting Mobile Listening Audio Receiver...
        </div>
      }
    >
      <MobileListenContent />
    </Suspense>
  );
}

