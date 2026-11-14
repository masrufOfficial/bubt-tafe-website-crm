'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Headphones,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Clock,
  FileText,
  BellRing,
  Radio,
  QrCode,
  Smartphone,
  X,
  Copy,
  Check,
  Flag,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import QRCode from 'qrcode';
import { QuestionItem } from '@/ielts-portal/types';
import {
  LISTENING_QUESTIONS,
  LISTENING_AUDIO_SCRIPTS,
  LISTENING_AUDIO_URLS_1,
} from '@/ielts-portal/lib/mock-data';

interface ListeningSectionProps {
  testId?: string;
  testTitle?: string;
  candidateId?: string;
  candidateName?: string;
  questions?: QuestionItem[];
  audioScripts?: Record<number, string>;
  audioUrls?: Record<number, string>;
  answers: Record<string, string>;
  initialTimeLeftSeconds?: number;
  initialPart?: number;
  initialPlayedParts?: Record<number, boolean>;
  onTimeUpdate?: (secondsLeft: number) => void;
  onPartUpdate?: (part: number, playedParts: Record<number, boolean>) => void;
  onAnswerChange: (questionId: string, val: string) => void;
  onComplete: () => void;
}

export const ListeningSection: React.FC<ListeningSectionProps> = ({
  testId = 'bubt-ielts-mock-1',
  testTitle = 'IELTS Academic Listening',
  candidateId = 'BUBT-CANDIDATE',
  candidateName = 'Candidate',
  questions = LISTENING_QUESTIONS,
  audioScripts = LISTENING_AUDIO_SCRIPTS,
  audioUrls = LISTENING_AUDIO_URLS_1,
  answers,
  initialTimeLeftSeconds,
  initialPart = 1,
  initialPlayedParts = {},
  onTimeUpdate,
  onPartUpdate,
  onAnswerChange,
  onComplete,
}) => {
  const [currentPart, setCurrentPart] = useState<number>(initialPart || 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // Official CD-IELTS Exam Timer (32 mins = 30m audio + 2m answer review) & Review flags
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(
    initialTimeLeftSeconds && initialTimeLeftSeconds > 0 ? initialTimeLeftSeconds : 32 * 60
  );
  const [hideTimer, setHideTimer] = useState<boolean>(false);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [pendingScrollQ, setPendingScrollQ] = useState<number | null>(null);

  // Audio One-Time Play & 30-Second Question Preparation Countdown (Strict Single Playback)
  const [playedParts, setPlayedParts] = useState<Record<number, boolean>>(initialPlayedParts || {});
  const [prepCountdown, setPrepCountdown] = useState<number>(30);
  const [isPrepActive, setIsPrepActive] = useState<boolean>(!(initialPlayedParts && initialPlayedParts[initialPart || 1]));
  const [showPreModuleManual, setShowPreModuleManual] = useState<boolean>(true);

  // Script lock for authentic proctored mock test
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [isTranscriptUnlocked, setIsTranscriptUnlocked] = useState<boolean>(false);
  const [soundChecked, setSoundChecked] = useState<boolean>(false);

  // Mobile Phone Listening QR Companion
  const [isQrModalOpen, setIsQrModalOpen] = useState<boolean>(false);
  const [qrSessionId, setQrSessionId] = useState<string>('LST-2026');
  const [shortPin, setShortPin] = useState<string>('2026');
  const [customHost, setCustomHost] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [mobileUrl, setMobileUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isPhoneConnected, setIsPhoneConnected] = useState<boolean>(false);
  const [phoneOnlyMode, setPhoneOnlyMode] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const maxTimeReachedRef = useRef<number>(0);

  const activeAudioUrl = audioUrls?.[currentPart] || LISTENING_AUDIO_URLS_1[currentPart] || '';

  useEffect(() => {
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setShortPin(randomPin);
    setQrSessionId(`LST-${randomPin}`);
    if (typeof window !== 'undefined') {
      setCustomHost(window.location.origin);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        const next = prev > 0 ? prev - 1 : 0;
        if (onTimeUpdate) onTimeUpdate(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onTimeUpdate]);

  // 30-Second Real-Time Question Reading Preparation Countdown
  useEffect(() => {
    let prepTimer: NodeJS.Timeout;
    if (isPrepActive && !playedParts[currentPart] && !showPreModuleManual) {
      prepTimer = setInterval(() => {
        setPrepCountdown((prev) => {
          if (prev <= 1) {
            setIsPrepActive(false);
            setTimeout(() => {
              if (activeAudioUrl && audioRef.current) {
                audioRef.current.play().then(() => setIsPlaying(true)).catch(() => startFallbackTts());
              } else {
                startFallbackTts();
              }
            }, 60);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(prepTimer);
  }, [isPrepActive, currentPart, playedParts, showPreModuleManual, activeAudioUrl]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) synthRef.current.cancel();
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  // Generate QR code whenever session, part, audio URL, or host changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const baseHost = (customHost || window.location.origin).replace(/\/+$/, '');
    const url = `${baseHost}/ielts-portal/mobile-listen?session=${encodeURIComponent(
      qrSessionId
    )}&testId=${encodeURIComponent(testId)}&part=${currentPart}&audio=${encodeURIComponent(
      activeAudioUrl
    )}&candidateId=${encodeURIComponent(candidateId)}&name=${encodeURIComponent(candidateName)}`;
    setMobileUrl(url);

    QRCode.toDataURL(url, {
      width: 260,
      margin: 2,
      color: { dark: '#070b1e', light: '#ffffff' },
    })
      .then((uri) => setQrDataUrl(uri))
      .catch(() => {});
  }, [qrSessionId, testId, currentPart, activeAudioUrl, candidateId, candidateName, customHost, isQrModalOpen]);

  const syncToListeningServer = async (command?: 'play' | 'pause' | 'restart' | 'part' | 'sync', nextPlaying?: boolean, nextPart?: number, nextAudioUrl?: string) => {
    try {
      const res = await fetch('/api/listening-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'desktop',
          sessionId: qrSessionId,
          testId,
          testTitle,
          part: nextPart ?? currentPart,
          audioUrl: nextAudioUrl ?? activeAudioUrl,
          isPlaying: nextPlaying ?? isPlaying,
          currentTime: audioRef.current?.currentTime || currentTime || 0,
          playbackSpeed,
          command,
          candidateId,
          candidateName,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.session) setIsPhoneConnected(Boolean(data.session.mobileConnected));
      }
    } catch {
      // ignore transient network failure
    }
  };

  // Sync current state & check mobile connection status periodically when QR modal open or phone connected
  useEffect(() => {
    if (!isQrModalOpen && !isPhoneConnected && !phoneOnlyMode) return;
    syncToListeningServer('sync');
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/listening-sync?session=${encodeURIComponent(qrSessionId)}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.session) {
            setIsPhoneConnected(Boolean(data.session.mobileConnected));
          }
        }
      } catch {
        // silent poll failure
      }
    }, 2200);
    return () => clearInterval(interval);
  }, [isQrModalOpen, isPhoneConnected, phoneOnlyMode, qrSessionId, currentPart, activeAudioUrl]);

  // Sync volume & playbackRate to HTML5 <audio> element (respect phoneOnlyMode muting PC speakers)
  useEffect(() => {
    if (audioRef.current) {
      const effectiveMute = isMuted || phoneOnlyMode;
      audioRef.current.volume = effectiveMute ? 0 : volume;
      audioRef.current.muted = effectiveMute;
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [volume, isMuted, phoneOnlyMode, playbackSpeed]);

  // Reset player state when switching section part or audio URL
  useEffect(() => {
    if (synthRef.current) synthRef.current.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.load();
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }, [currentPart, activeAudioUrl]);

  // Scroll to target question after changing part from bottom palette
  useEffect(() => {
    if (pendingScrollQ !== null) {
      const el = document.getElementById(`lq-${pendingScrollQ}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPendingScrollQ(null);
    }
  }, [pendingScrollQ, currentPart]);

  const playChime = () => {
    try {
      if (typeof window === 'undefined') return;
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
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // ignore AudioContext fallback error
    }
  };

  const handleSoundCheck = () => {
    playChime();
    setSoundChecked(true);
  };

  const startFallbackTts = () => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    playChime();

    const script = audioScripts[currentPart] || LISTENING_AUDIO_SCRIPTS[currentPart] || '';
    const utterance = new SpeechSynthesisUtterance(script);
    utteranceRef.current = utterance;
    utterance.rate = playbackSpeed;
    utterance.volume = isMuted || phoneOnlyMode ? 0 : volume;
    const voices = synthRef.current.getVoices();
    const englishVoice = voices.find((v) => v.lang.startsWith('en-')) || voices[0];
    utterance.voice = englishVoice || null;
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    synthRef.current.speak(utterance);
    setIsPlaying(true);
  };

  const handleAudioFinished = () => {
    setIsPlaying(false);
    setPlayedParts((prev) => {
      const updated = { ...prev, [currentPart]: true };
      if (onPartUpdate) onPartUpdate(currentPart, updated);
      return updated;
    });
    setIsPrepActive(false);
  };

  const handleSkipPrepAndPlay = () => {
    setIsPrepActive(false);
    setPrepCountdown(0);
    if (activeAudioUrl && audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
      audioRef.current.volume = isMuted || phoneOnlyMode ? 0 : volume;
      audioRef.current.muted = isMuted || phoneOnlyMode;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          syncToListeningServer('play', true);
        })
        .catch(() => startFallbackTts());
    } else {
      startFallbackTts();
    }
  };

  const handleTogglePlay = async () => {
    if (playedParts[currentPart]) {
      alert('Official CD-IELTS Examination Rule: Audio recordings are played once only and cannot be repeated.');
      return;
    }

    if (isPrepActive) {
      handleSkipPrepAndPlay();
      return;
    }

    // Official CD-IELTS Exam Rule: Once listening audio starts, it plays continuously. No pausing allowed.
    if (isPlaying) {
      return;
    }

    if (activeAudioUrl && audioRef.current) {
      try {
        audioRef.current.playbackRate = playbackSpeed;
        audioRef.current.volume = isMuted || phoneOnlyMode ? 0 : volume;
        audioRef.current.muted = isMuted || phoneOnlyMode;
        await audioRef.current.play();
        setIsPlaying(true);
        syncToListeningServer('play', true);
      } catch {
        startFallbackTts();
      }
      return;
    }

    if (!synthRef.current) return;
    if (synthRef.current.paused) {
      synthRef.current.resume();
      setIsPlaying(true);
    } else {
      startFallbackTts();
    }
  };

  const handlePartChange = (partNumber: number) => {
    setCurrentPart(partNumber);
    maxTimeReachedRef.current = 0;
    if (onPartUpdate) onPartUpdate(partNumber, playedParts);
    if (!playedParts[partNumber]) {
      setIsPrepActive(true);
      setPrepCountdown(30);
    } else {
      setIsPrepActive(false);
    }
    const nextUrl = audioUrls?.[partNumber] || LISTENING_AUDIO_URLS_1[partNumber] || '';
    syncToListeningServer('part', false, partNumber, nextUrl);
  };

  const handleJumpToQuestion = (qNumber: number) => {
    const targetPart = Math.min(4, Math.max(1, Math.ceil(qNumber / 10)));
    if (targetPart !== currentPart) {
      handlePartChange(targetPart);
    }
    setPendingScrollQ(qNumber);
  };

  const toggleFlagQuestion = (qId: string) => {
    setFlaggedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleCopyMobileLink = () => {
    if (!mobileUrl || typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(mobileUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return '00:00';
    const totalSecs = Math.floor(secs);
    const mins = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const partQuestions = questions.filter((q) => {
    if (currentPart === 1) return q.questionNumber >= 1 && q.questionNumber <= 10;
    if (currentPart === 2) return q.questionNumber >= 11 && q.questionNumber <= 20;
    if (currentPart === 3) return q.questionNumber >= 21 && q.questionNumber <= 30;
    return q.questionNumber >= 31 && q.questionNumber <= 40;
  });

  const totalAnswered = questions.filter((q) => (answers[q.id] || '').trim().length > 0).length;
  const partDescriptions: Record<number, string> = {
    1: 'Everyday Social Conversation (Questions 1–10)',
    2: 'Everyday Social Monologue (Questions 11–20)',
    3: 'Academic Discussion & Tutorial (Questions 21–30)',
    4: 'Academic University Lecture (Questions 31–40)',
  };

  return (
    <div className="space-y-4 pb-24">
      {/* ── Pre-Module Instruction Manual Modal ── */}
      {showPreModuleManual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0b2860] text-white flex items-center justify-center font-bold">
                  <Headphones className="w-5 h-5 text-sky-400" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b2860]">
                    Listening Module Examination Guide
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    British Council CD-IELTS Examination Standards
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-[#0b2860] font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <p><strong>Structure:</strong> 4 sections, 40 questions total. Time limit: 32 minutes.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <p><strong>30-Second Reading Time:</strong> You are provided 30 seconds before each section to read questions on screen before audio begins.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-red-100 text-red-700 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                <p><strong>Played ONCE Only:</strong> In accordance with official IELTS exam rules, each recording is heard <strong>once only</strong>.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[11px]">4</span>
                <p><strong>Listen on Phone:</strong> Scan the QR code if you wish to stream the exam audio directly to your mobile earphones.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 font-bold flex items-center justify-center shrink-0 text-[11px]">5</span>
                <p><strong>Verify Before Completing:</strong> Check the 1–40 bottom palette to confirm all answers are filled before clicking Complete.</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPreModuleManual(false);
                  setIsPrepActive(true);
                  setPrepCountdown(30);
                }}
                className="w-full py-3 bg-[#0b2860] hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>I Understand the Instructions &bull; Begin 30s Question Reading</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 30-Second Real-Time Question Reading Preparation Countdown Banner ── */}
      {isPrepActive && !playedParts[currentPart] && !showPreModuleManual && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border-2 border-amber-500/50 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-white">
                  Preparation Time: Read Questions {(currentPart - 1) * 10 + 1}–{currentPart * 10}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black font-mono">
                  {prepCountdown}s Left
                </span>
              </div>
              <p className="text-[11px] text-amber-200/90 mt-0.5">
                Official CD-IELTS gives you 30 seconds to read questions before dialog audio begins.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSkipPrepAndPlay}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all active:scale-95 whitespace-nowrap self-stretch sm:self-auto text-center cursor-pointer"
          >
            Start Audio Now &rarr;
          </button>
        </div>
      )}

      {activeAudioUrl && (
        <audio
          ref={audioRef}
          src={activeAudioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            const ct = e.currentTarget.currentTime;
            if (ct > maxTimeReachedRef.current) {
              maxTimeReachedRef.current = ct;
            }
            setCurrentTime(ct);
          }}
          onSeeking={() => {
            // Strict CD-IELTS Rule: Backward seeking prohibited
            if (audioRef.current && audioRef.current.currentTime < maxTimeReachedRef.current) {
              audioRef.current.currentTime = maxTimeReachedRef.current;
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={handleAudioFinished}
        />
      )}

      {/* Official CD-IELTS Listening Header & Audio Console */}
      <div className="bg-slate-950 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800 space-y-3.5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold shadow-md transition-all ${
                isPlaying ? 'bg-[#df5647] text-white animate-pulse' : 'bg-white/10 text-white'
              }`}
            >
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 bg-sky-950 px-2.5 py-0.5 rounded-full border border-sky-800">
                  Part {currentPart} of 4
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-bold bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                  <Radio className="w-3 h-3" />
                  {playedParts[currentPart]
                    ? 'Audio Completed (Played 1x)'
                    : isPlaying
                    ? phoneOnlyMode
                      ? 'Streaming to Phone'
                      : 'Audio Playing'
                    : isPrepActive
                    ? 'Reading Questions (30s)'
                    : 'Ready'}
                </span>
                {isPhoneConnected && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-200 font-bold bg-amber-950/70 px-2.5 py-0.5 rounded-full border border-amber-700">
                    <Smartphone className="w-3 h-3" />
                    Phone Linked
                  </span>
                )}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white mt-1">
                {partDescriptions[currentPart]}
              </h2>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-end">
            {/* CD-IELTS Listening Module Clock */}
            <button
              type="button"
              onClick={() => setHideTimer(!hideTimer)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                timeLeftSeconds <= 300
                  ? 'bg-red-950 border-red-600 text-red-200'
                  : 'bg-black/40 border-white/15 text-slate-200'
              }`}
              title="Click to Hide/Show timer (official CD-IELTS feature)"
            >
              <Clock className="w-3.5 h-3.5 text-[#df5647]" />
              <span>{hideTimer ? 'Timer Hidden' : `${formatTime(timeLeftSeconds)} left`}</span>
              {hideTimer ? <Eye className="w-3 h-3 opacity-70" /> : <EyeOff className="w-3 h-3 opacity-70" />}
            </button>

            <button
              type="button"
              onClick={handleSoundCheck}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                soundChecked
                  ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <BellRing className="w-3.5 h-3.5 text-amber-300" />
              <span>{soundChecked ? 'Audio OK' : 'Sound Check'}</span>
            </button>

            {/* Listen on Mobile Phone QR Button */}
            <button
              type="button"
              onClick={() => {
                setIsQrModalOpen(true);
                syncToListeningServer('sync');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                isPhoneConnected
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                  : 'bg-sky-600 hover:bg-sky-500 text-white border-sky-400/50'
              }`}
              title="Connect your phone via QR code to listen with mobile earphones"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>{isPhoneConnected ? 'Phone Audio Linked' : 'Listen on Phone (QR)'}</span>
            </button>

            {/* Audio Play Button (Enforces Single Play Rule & Strict No-Pause Continuous Audio) */}
            {playedParts[currentPart] ? (
              <div
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-400 border border-slate-700 text-xs font-bold select-none cursor-not-allowed"
                title="Official IELTS rule: Audio section is heard once only and cannot be repeated."
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Audio Played (1 of 1)</span>
              </div>
            ) : isPlaying ? (
              <div
                className="flex items-center gap-2 px-4 py-2 text-xs font-black rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 shadow-md select-none cursor-default"
                title="Official CD-IELTS Rule: Audio runs continuously once started. Pausing is disabled."
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Playing Part {currentPart} (Continuous • No Pause)</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleTogglePlay}
                className="flex items-center gap-2 px-4 py-2 text-xs font-black rounded-xl transition-all shadow-md active:scale-95 bg-[#df5647] hover:bg-red-600 text-white cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {isPrepActive ? `Start Audio Now (Part ${currentPart})` : `Play Part ${currentPart}`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Strictly One-Way Audio Progress Indicator (Backward Seeking Disabled) */}
        <div className="space-y-2">
          <div
            className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/10 select-none relative shadow-inner"
            title="Official CD-IELTS Rule: Continuous audio stream. Backward seeking is disabled."
          >
            <div
              className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-[#df5647] rounded-full transition-all duration-300"
              style={{
                width: `${duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="text-white font-bold">{formatTime(currentTime)}</span>
              <span className="text-slate-500">/</span>
              <span>{formatTime(duration || 180)}</span>
              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">
                Single Playback • Seeking Prohibited
              </span>
              {phoneOnlyMode && (
                <span className="text-sky-300 font-sans font-semibold">
                  PC Speakers Muted — Play on Phone
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10">
                {[0.85, 1.0, 1.15].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPlaybackSpeed(s)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                      playbackSpeed === s ? 'bg-[#df5647] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-slate-300 hover:text-white"
                >
                  {isMuted || phoneOnlyMode || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-red-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-slate-300" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted || phoneOnlyMode ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    if (isMuted) setIsMuted(false);
                    if (phoneOnlyMode) setPhoneOnlyMode(false);
                  }}
                  className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#df5647]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isTranscriptUnlocked) {
                    if (
                      typeof window !== 'undefined' &&
                      window.confirm(
                        'In an official British Council IELTS exam, the audio transcript is hidden during the test. Unlock Instructor / Practice Review Script?'
                      )
                    ) {
                      setIsTranscriptUnlocked(true);
                      setShowTranscript(true);
                    }
                  } else {
                    setShowTranscript(!showTranscript);
                  }
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 font-semibold text-[11px] border border-white/15"
              >
                {isTranscriptUnlocked ? (
                  <FileText className="w-3 h-3 text-amber-300" />
                ) : (
                  <Lock className="w-3 h-3 text-slate-400" />
                )}
                <span>{showTranscript ? 'Hide Transcript' : 'Review Transcript'}</span>
              </button>
            </div>
          </div>
        </div>

        {showTranscript && isTranscriptUnlocked && (
          <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200 space-y-1.5">
            <div className="font-bold text-amber-300 border-b border-white/10 pb-1">
              Part {currentPart} Official Recording Script:
            </div>
            <p className="whitespace-pre-line leading-relaxed text-slate-300 font-serif text-[13px]">
              {audioScripts[currentPart] || LISTENING_AUDIO_SCRIPTS[currentPart]}
            </p>
          </div>
        )}
      </div>

      {/* Part Question Sheet */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="pb-3 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Part {currentPart} — Questions {currentPart * 10 - 9}–{currentPart * 10}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Write <strong>NO MORE THAN TWO WORDS AND/OR A NUMBER</strong> for each gap, or select the correct answer.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0b2860] bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
              {totalAnswered}/{questions.length || 40} Answered
            </span>
            <button
              type="button"
              onClick={() => {
                if (synthRef.current) synthRef.current.cancel();
                if (audioRef.current) audioRef.current.pause();
                onComplete();
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#df5647] hover:bg-red-600 text-white text-xs font-bold rounded-lg shadow-xs transition-all"
            >
              <span>Next: Reading</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          {partQuestions.map((q) => {
            const currentVal = answers[q.id] || '';
            const isFlagged = Boolean(flaggedIds[q.id]);
            return (
              <div
                id={`lq-${q.questionNumber}`}
                key={q.id}
                className={`p-4 rounded-xl border transition-all ${
                  isFlagged
                    ? 'border-amber-400 bg-amber-50/40'
                    : currentVal.trim()
                    ? 'border-slate-300 bg-white'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                      currentVal.trim() ? 'bg-[#0b2860] text-white' : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {q.questionNumber}
                  </span>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                        {q.prompt}
                      </p>
                      <button
                        type="button"
                        onClick={() => toggleFlagQuestion(q.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border shrink-0 transition-all ${
                          isFlagged
                            ? 'bg-amber-100 border-amber-400 text-amber-900'
                            : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                        }`}
                        title="Flag question for review"
                      >
                        <Flag className={`w-3 h-3 ${isFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
                        <span>Review</span>
                      </button>
                    </div>

                    {q.type === 'multiple_choice' && q.options ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                        {q.options.map((opt, idx) => {
                          const letter = String.fromCharCode(65 + idx);
                          return (
                            <label
                              key={opt}
                              className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                                currentVal === opt
                                  ? 'bg-blue-50 border-[#0b2860] text-slate-950 font-bold'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt}
                                checked={currentVal === opt}
                                onChange={(e) => onAnswerChange(q.id, e.target.value)}
                                className="text-[#0b2860] focus:ring-[#0b2860]"
                              />
                              <span className="font-mono font-bold text-slate-500">{letter}</span>
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <div>
                        <input
                          type="text"
                          autoComplete="off"
                          spellCheck={false}
                          placeholder="Type answer..."
                          value={currentVal}
                          onChange={(e) => onAnswerChange(q.id, e.target.value)}
                          className="w-full max-w-sm px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2860] text-slate-900 font-semibold"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* End-of-Part & Module Submission Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-[#0b2860] text-white border border-slate-700 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-extrabold text-sm text-white">
                {currentPart < 4 ? `Completed Reviewing Part ${currentPart}?` : 'Finished All 4 Listening Parts?'}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {totalAnswered} of 40 questions answered. Review your answers on the bottom palette before submitting.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center flex-wrap">
            {currentPart < 4 && (
              <button
                type="button"
                onClick={() => handlePartChange(currentPart + 1)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next: Part {currentPart + 1}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(
                    'Are you ready to submit your Listening answers and proceed to the Reading Module? Completed modules cannot be reopened.'
                  )
                ) {
                  if (synthRef.current) synthRef.current.cancel();
                  if (audioRef.current) audioRef.current.pause();
                  onComplete();
                }
              }}
              className="px-5 py-2.5 bg-[#df5647] hover:bg-red-600 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span>Submit Listening &amp; Proceed to Reading</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Persistent British Council CD-IELTS Bottom Question Navigation Palette */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-t border-slate-700 px-3 sm:px-6 py-2.5 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            {[1, 2, 3, 4].map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => handlePartChange(part)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  currentPart === part
                    ? 'bg-[#df5647] text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Part {part}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
            {questions.map((q) => {
              const answered = Boolean((answers[q.id] || '').trim());
              const flagged = Boolean(flaggedIds[q.id]);
              const inActivePart =
                q.questionNumber >= currentPart * 10 - 9 && q.questionNumber <= currentPart * 10;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleJumpToQuestion(q.questionNumber)}
                  className={`w-6 h-6 rounded text-[10px] font-mono font-bold shrink-0 relative transition-all border ${
                    answered
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : inActivePart
                      ? 'bg-white text-slate-900 border-white'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  } ${flagged ? 'ring-2 ring-amber-400' : ''}`}
                  title={`Question ${q.questionNumber}${answered ? ' (Answered)' : ''}${flagged ? ' (Flagged)' : ''}`}
                >
                  {q.questionNumber}
                </button>
              );
            })}
          </div>

          {/* Persistent Submit Listening Section Button */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(
                    'Are you ready to submit your Listening answers and proceed to the Reading Module? Completed modules cannot be reopened.'
                  )
                ) {
                  if (synthRef.current) synthRef.current.cancel();
                  if (audioRef.current) audioRef.current.pause();
                  onComplete();
                }
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-red-600 to-[#df5647] hover:from-red-500 hover:to-red-600 text-white text-xs font-black rounded-xl shadow-lg transition-all active:scale-95 shrink-0 whitespace-nowrap cursor-pointer border border-red-400/40"
              title="Submit Listening answers and advance to the Reading test"
            >
              <span>Submit Listening</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Phone QR Listening Bridge Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#0a0f24] text-white rounded-3xl p-6 border border-white/15 shadow-2xl space-y-4 text-center max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-xl bg-sky-600/20 text-sky-400 border border-sky-500/30 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Mobile Phone Earphone Bridge</h4>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Scan with phone camera to listen to Part {currentPart} on mobile
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs">
              <span
                className={`px-3 py-1 rounded-full font-bold border ${
                  isPhoneConnected
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-slate-300'
                }`}
              >
                {isPhoneConnected ? '✓ Smartphone Connected & Synced' : 'Waiting for Smartphone Scan...'}
              </span>
            </div>

            <div className="p-3 bg-white rounded-2xl mx-auto w-52 h-52 flex items-center justify-center shadow-xl border-4 border-slate-100">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Listening Phone Audio QR Code" className="w-full h-full object-contain" />
              ) : (
                <span className="text-xs text-slate-500 font-mono">Generating QR...</span>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-left text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-mono">Session PIN:</span>
                <span className="font-mono font-black text-sky-300 text-sm">{qrSessionId}</span>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono block">
                  Direct Phone Receiver URL (or scan QR above):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={mobileUrl}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-[11px] font-mono text-slate-200 truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopyMobileLink}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] flex items-center gap-1 shrink-0"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <div className="pt-1">
                <label className="text-[10px] text-slate-400 font-mono block mb-1">
                  Server Host (edit only if using local Wi-Fi IP):
                </label>
                <input
                  type="text"
                  value={customHost}
                  onChange={(e) => setCustomHost(e.target.value)}
                  className="w-full px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] font-mono text-slate-300"
                />
              </div>
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-sky-950/50 border border-sky-500/30 text-left text-xs cursor-pointer">
              <div>
                <div className="font-bold text-white">Mute Computer Speakers (Phone Earphone Mode)</div>
                <div className="text-[10px] text-slate-300">
                  Prevents room echo — listen on your phone and enter answers on screen
                </div>
              </div>
              <input
                type="checkbox"
                checked={phoneOnlyMode}
                onChange={(e) => setPhoneOnlyMode(e.target.checked)}
                className="w-4 h-4 accent-[#df5647]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
