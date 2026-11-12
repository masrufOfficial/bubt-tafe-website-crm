'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Play,
  Square,
  Clock,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
  Volume2,
  RotateCcw,
  AlertCircle,
  QrCode,
  Smartphone,
  ExternalLink,
  X,
  Upload,
  Copy,
  Check,
  Link2,
  Radio,
  FileAudio,
  Info,
} from 'lucide-react';
import QRCode from 'qrcode';
import { SpeakingSections } from '@/ielts-portal/types';
import { SPEAKING_PROMPTS } from '@/ielts-portal/lib/mock-data';

interface SpeakingSectionProps {
  prompts?: SpeakingSections;
  candidateId?: string;
  candidateName?: string;
  onCompleteTest: (speakingData: {
    mode: 'audio_record' | 'examiner_interview';
    recordings?: { part1AudioUrl?: string; part2AudioUrl?: string; part3AudioUrl?: string };
    bandScore?: number;
    feedback?: string;
  }) => void;
}

export const SpeakingSection: React.FC<SpeakingSectionProps> = ({
  prompts = SPEAKING_PROMPTS,
  candidateId = 'BUBT-2026-STUDENT',
  candidateName = 'Candidate',
  onCompleteTest,
}) => {
  const [speakingMode, setSpeakingMode] = useState<'audio_record' | 'examiner_interview'>('audio_record');
  const [activePart, setActivePart] = useState<'part1' | 'part2' | 'part3'>('part1');

  const allPrompts = prompts || SPEAKING_PROMPTS;

  // Real MediaRecorder & Audio states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudios, setRecordedAudios] = useState<{ part1?: string; part2?: string; part3?: string }>({});
  const [micError, setMicError] = useState<string | null>(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  // Mobile QR & Cross-device sync states
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrSessionId, setQrSessionId] = useState<string>('MIC-2026');
  const [shortPin, setShortPin] = useState<string>('2026');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [mobileUrl, setMobileUrl] = useState<string>('');
  const [customHost, setCustomHost] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [mobileSyncNotice, setMobileSyncNotice] = useState<string | null>(null);

  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Pre-Module Guide, Sound Check & Verification Modal states
  const [showPreModuleManual, setShowPreModuleManual] = useState<boolean>(true);
  const [showChecklistModal, setShowChecklistModal] = useState<boolean>(false);
  const [isMicTesting, setIsMicTesting] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [micTestPassed, setMicTestPassed] = useState<boolean>(false);

  // Cue Card Prep Timer
  const [prepSecondsLeft, setPrepSecondsLeft] = useState<number>(60);
  const [isPrepping, setIsPrepping] = useState<boolean>(false);
  const [candidateNotes, setCandidateNotes] = useState<string>('');

  // Initialize unique session ID and PIN
  useEffect(() => {
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setShortPin(randomPin);
    setQrSessionId(`MIC-${randomPin}`);
    if (typeof window !== 'undefined') {
      setCustomHost(window.location.origin);
    }
  }, []);

  // Generate authentic machine-readable QR Code data URL whenever target part or modal changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const baseHost = customHost || window.location.origin;
    const url = `${baseHost}/ielts-portal/mobile-mic?session=${qrSessionId}&part=${activePart}&candidateId=${candidateId}&name=${encodeURIComponent(
      candidateName
    )}`;
    setMobileUrl(url);

    QRCode.toDataURL(url, {
      width: 280,
      margin: 2,
      color: {
        dark: '#070b1e',
        light: '#ffffff',
      },
    })
      .then((dataUri) => {
        setQrDataUrl(dataUri);
      })
      .catch((err) => {
        console.warn('QR code generation warning:', err);
      });
  }, [isQrModalOpen, qrSessionId, activePart, candidateId, candidateName, customHost]);

  // Listen for mobile audio sync (Server API polling + localStorage + BroadcastChannel)
  useEffect(() => {
    // 1. StorageEvent for same-browser / same-device testing (listen across all parts)
    const handleStorageChange = (e: StorageEvent) => {
      for (const p of ['part1', 'part2', 'part3'] as const) {
        const targetKey = `bubt_speaking_upload_${qrSessionId}_${p}`;
        if (e.key === targetKey && e.newValue) {
          setRecordedAudios((prev) => ({ ...prev, [p]: e.newValue! }));
          setMobileSyncNotice(`✓ Mobile voice recording received for ${p.toUpperCase()}!`);
          setIsQrModalOpen(false);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // 2. BroadcastChannel for instant same-origin communication
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel('bubt_ielts_speaking_sync');
        bc.onmessage = (ev) => {
          const p = ev.data?.part as 'part1' | 'part2' | 'part3' | undefined;
          if (ev.data && ev.data.sessionId === qrSessionId && p && ev.data.audioData) {
            setRecordedAudios((prev) => ({
              ...prev,
              [p]: ev.data.audioData,
            }));
            setMobileSyncNotice(`✓ Mobile voice recording received for ${p.toUpperCase()}!`);
            setIsQrModalOpen(false);
          }
        };
      } catch {
        // BroadcastChannel unavailable
      }
    }

    // 3. Real cross-device server polling (/api/speaking-sync) across all 3 parts
    const pollInterval = setInterval(async () => {
      const partsToCheck: Array<'part1' | 'part2' | 'part3'> = ['part1', 'part2', 'part3'];
      for (const p of partsToCheck) {
        if (typeof window !== 'undefined') {
          const targetKey = `bubt_speaking_upload_${qrSessionId}_${p}`;
          const stored = localStorage.getItem(targetKey);
          if (stored && (!recordedAudios[p] || recordedAudios[p] !== stored)) {
            setRecordedAudios((prev) => ({ ...prev, [p]: stored }));
            setMobileSyncNotice(`✓ Mobile voice recording received for ${p.toUpperCase()}!`);
            setIsQrModalOpen(false);
            continue;
          }
        }

        try {
          const res = await fetch(`/api/speaking-sync?session=${qrSessionId}&part=${p}`);
          if (res.ok) {
            const data = await res.json();
            if (data.exists && data.audioData && (!recordedAudios[p] || recordedAudios[p] !== data.audioData)) {
              setRecordedAudios((prev) => ({ ...prev, [p]: data.audioData }));
              setMobileSyncNotice(`✓ Mobile voice recording received for ${p.toUpperCase()}!`);
              setIsQrModalOpen(false);
            }
          }
        } catch {
          // network polling silent error handling
        }
      }
    }, 1800);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      if (bc) bc.close();
      clearInterval(pollInterval);
    };
  }, [qrSessionId, activePart, recordedAudios]);

  // Recording timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Prep timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPrepping && prepSecondsLeft > 0) {
      interval = setInterval(() => {
        setPrepSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsPrepping(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPrepping, prepSecondsLeft]);

  // Stop tracks on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startActualRecording = async (part: 'part1' | 'part2' | 'part3') => {
    setMicError(null);
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone API is not supported in this browser environment. You can upload an audio file below.');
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
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Data = reader.result as string;
          setRecordedAudios((prev) => ({
            ...prev,
            [part]: base64Data,
          }));
          setMobileSyncNotice(`✓ Spoken response captured for ${part.toUpperCase()}!`);
        };
        reader.readAsDataURL(audioBlob);

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);
      setIsFallbackMode(false);
    } catch (err: any) {
      console.warn('Microphone permission or hardware error:', err);
      setMicError(
        err?.message ||
          'Microphone access was blocked or unavailable. Allow mic permission in browser settings, upload an audio file, or connect your phone via QR.'
      );
      setIsRecording(false);
      setIsFallbackMode(false);
    }
  };

  const stopActualRecording = (_part: 'part1' | 'part2' | 'part3') => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.error('Error stopping recorder:', e);
      }
    }

    setIsRecording(false);
  };

  const toggleRecording = (part: 'part1' | 'part2' | 'part3') => {
    if (isRecording) {
      stopActualRecording(part);
    } else {
      startActualRecording(part);
    }
  };

  const handleDirectAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|m4a|wav|aac|ogg|webm)$/i)) {
      alert('Please upload a valid audio recording file (e.g. .m4a, .mp3, .wav, or .aac from phone Voice Memos).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      setRecordedAudios((prev) => ({
        ...prev,
        [activePart]: base64Data,
      }));
      setMobileSyncNotice(`✓ Audio file "${file.name}" uploaded successfully for ${activePart.toUpperCase()}!`);
    };
    reader.readAsDataURL(file);
  };

  const handleCopyLink = () => {
    if (!mobileUrl) return;
    navigator.clipboard.writeText(mobileUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const startMicTest = async () => {
    try {
      setIsMicTesting(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      let count = 0;
      const checkInterval = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        setMicLevel(Math.min(100, Math.round(avg * 2.2)));
        if (avg > 10) {
          setMicTestPassed(true);
        }
        count++;
        if (count >= 30) {
          clearInterval(checkInterval);
          stream.getTracks().forEach((t) => t.stop());
          setIsMicTesting(false);
          ctx.close();
        }
      }, 100);
    } catch (err) {
      console.warn('Mic check error:', err);
      setIsMicTesting(false);
      setMicTestPassed(false);
      alert('Microphone permission denied or device not found. You can still use Mobile QR Bridge or File Upload.');
    }
  };

  const handleFinish = () => {
    if (isRecording) {
      alert('Please click "Stop Recording" first so your current spoken response is saved before submitting.');
      return;
    }
    setShowChecklistModal(true);
  };

  const confirmFinalSubmission = () => {
    setShowChecklistModal(false);
    const hasAnyAudio = Boolean(
      recordedAudios.part1 || recordedAudios.part2 || recordedAudios.part3
    );

    if (speakingMode === 'examiner_interview') {
      onCompleteTest({
        mode: 'examiner_interview',
        recordings: hasAnyAudio
          ? {
              part1AudioUrl: recordedAudios.part1 || undefined,
              part2AudioUrl: recordedAudios.part2 || undefined,
              part3AudioUrl: recordedAudios.part3 || undefined,
            }
          : undefined,
        bandScore: 0,
        feedback: 'Candidate selected in-person examiner interview at BUBT TAFE Language Assessment Office (Room 703, Building 05).',
      });
    } else {
      onCompleteTest({
        mode: 'audio_record',
        recordings: {
          part1AudioUrl: recordedAudios.part1 || undefined,
          part2AudioUrl: recordedAudios.part2 || undefined,
          part3AudioUrl: recordedAudios.part3 || undefined,
        },
        bandScore: 0,
        feedback: hasAnyAudio
          ? 'Candidate spoken voice recording captured. Transmitted to Room 703 certified examiner board for manual rubric evaluation.'
          : 'Submitted without voice recording; scheduled for in-person examiner follow-up at Room 703.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Mode Selector */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-700 text-white flex items-center justify-center">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-700">
              IELTS Speaking Module (11 - 14 Minutes)
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Audio Recording Station &amp; Room 703 Trainer Evaluation
            </h3>
          </div>
        </div>

        {/* Dual Mode Switcher & Instructions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowPreModuleManual(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-red-700" />
            <span>Instructions &amp; Sound Check</span>
          </button>
          <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setSpeakingMode('audio_record')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                speakingMode === 'audio_record'
                  ? 'bg-red-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              Voice Recording (Desktop, Mobile QR, Upload)
            </button>
            <button
              onClick={() => setSpeakingMode('examiner_interview')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                speakingMode === 'examiner_interview'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              In-Person Interview (Room 703)
            </button>
          </div>
        </div>
      </div>

      {speakingMode === 'examiner_interview' ? (
        /* In-Person Option / Take Separately View */
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <Calendar className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-bold text-slate-900">
            In-Person Examiner Interview at Room 703
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sit your Speaking test face-to-face with a certified BUBT TAFE IELTS examiner at Room 703, Building 05. Your written test results will be submitted and the examiner will moderate your speaking band on the official TRF.
          </p>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2 text-slate-700">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="font-semibold text-slate-500">Test Venue:</span>
              <span className="font-bold text-slate-900">BUBT TAFE Examination Room 703, Building 05</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="font-semibold text-slate-500">Duration:</span>
              <span className="font-bold text-slate-900">11 to 14 Minutes (Parts 1, 2, and 3)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-slate-500">Evaluation:</span>
              <span className="font-bold text-red-700">Admin will enter speaking score in dashboard</span>
            </div>
          </div>

          <div className="pt-3">
            <button
              onClick={handleFinish}
              className="px-6 py-3 bg-red-700 hover:bg-red-800 text-white font-bold text-sm rounded-xl shadow-md shadow-red-700/20 transition-all active:scale-95"
            >
              Submit Written Modules &amp; Confirm Room 703 Interview
            </button>
          </div>
        </div>
      ) : (
        /* In-Portal Audio Recording View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: 3-Part Navigation */}
          <div className="lg:col-span-4 space-y-3">
            <div
              onClick={() => setActivePart('part1')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                activePart === 'part1'
                  ? 'bg-red-50/80 border-red-300 shadow-xs'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase text-red-700">Part 1</span>
                {recordedAudios.part1 ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Audio Ready
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">4-5 mins</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900">Introduction &amp; Everyday Topics</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Studies, technology, daily life</p>
            </div>

            <div
              onClick={() => setActivePart('part2')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                activePart === 'part2'
                  ? 'bg-red-50/80 border-red-300 shadow-xs'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase text-red-700">Part 2</span>
                {recordedAudios.part2 ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Audio Ready
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">3-4 mins</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900">Long Turn / Cue Card</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">1-min preparation + 2-min speech</p>
            </div>

            <div
              onClick={() => setActivePart('part3')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                activePart === 'part3'
                  ? 'bg-red-50/80 border-red-300 shadow-xs'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase text-red-700">Part 3</span>
                {recordedAudios.part3 ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Audio Ready
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">4-5 mins</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900">Two-Way Discussion</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Abstract &amp; thematic follow-ups</p>
            </div>

            {/* Complete Test CTA */}
            <div className="pt-3">
              <button
                onClick={handleFinish}
                className="w-full py-3 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl shadow-md shadow-red-700/20 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                Finish Full Mock Test &amp; Submit
              </button>
            </div>
          </div>

          {/* Right Column: Audio Recording Station */}
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            {/* Header info */}
            <div>
              <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-md">
                {activePart === 'part1'
                  ? 'PART 1 INTERVIEW'
                  : activePart === 'part2'
                  ? 'PART 2 CUE CARD'
                  : 'PART 3 DISCUSSION'}
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-2">
                {activePart === 'part1'
                  ? allPrompts.part1.title
                  : activePart === 'part2'
                  ? allPrompts.part2.title
                  : allPrompts.part3.title}
              </h3>
            </div>

            {/* Content per Part */}
            {activePart === 'part1' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  In this part, the examiner asks general questions about yourself and a range of familiar topics.
                  Speak at length with natural speed and intonation.
                </p>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Part 1 Examiner Questions:
                  </h5>
                  {allPrompts.part1.questions.map((q, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-800">
                      <span className="font-bold text-red-700">{idx + 1}.</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePart === 'part2' && (
              <div className="space-y-4">
                {/* Cue Card Frame */}
                <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Candidate Task Card
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{allPrompts.part2.cueCard.topic}</h4>
                  <p className="text-xs text-slate-600">You should say:</p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                    {allPrompts.part2.cueCard.bulletPoints.map((bp, idx) => (
                      <li key={idx}>{bp}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-slate-500 italic pt-1">
                    You have 1 minute to prepare your notes, then speak for 1 to 2 minutes.
                  </p>
                </div>

                {/* 1-Minute Prep Timer & Notes Area */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-bold text-slate-700">1-Minute Preparation Timer</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-700">
                        {prepSecondsLeft > 0 ? `${prepSecondsLeft}s remaining` : 'Time is up!'}
                      </span>
                      {!isPrepping && prepSecondsLeft === 60 && (
                        <button
                          type="button"
                          onClick={() => setIsPrepping(true)}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-lg"
                        >
                          Start Timer
                        </button>
                      )}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={candidateNotes}
                    onChange={(e) => setCandidateNotes(e.target.value)}
                    placeholder="Type rough preparation keywords or notes here before speaking..."
                    className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
                  />
                </div>
              </div>
            )}

            {activePart === 'part3' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  In Part 3, the examiner discusses more abstract issues and ideas related to the topic in Part 2.
                  Express reasons, speculate, compare perspectives, and justify your opinion.
                </p>

                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Part 3 Analytical Discussion Questions:
                  </h5>
                  {allPrompts.part3.questions.map((q, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-800">
                      <span className="font-bold text-red-700">{idx + 1}.</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── AUDIO SUBMISSION STATION (3 Practical Options) ── */}
            <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-4 text-center">
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Audio Capture Station | {activePart.toUpperCase()}
                </span>
              </div>

              {/* Status Graphic & Waveform */}
              <div className="flex items-center justify-center h-14">
                {isRecording ? (
                  <div className="flex items-center gap-1.5 h-10">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((bar) => (
                      <div
                        key={bar}
                        className="w-1.5 bg-emerald-400 rounded-full animate-bounce"
                        style={{
                          height: `${Math.sin(bar * 0.8) * 16 + 18}px`,
                          animationDelay: `${bar * 100}ms`,
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                    <Mic className="w-6 h-6" />
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-mono text-slate-400">
                  {isRecording
                    ? 'LIVE AUDIO RECORDING IN PROGRESS'
                    : recordedAudios[activePart]
                    ? 'ANSWER CAPTURED  -  READY FOR EVALUATION'
                    : 'CHOOSE RECORDING OR UPLOAD METHOD BELOW'}
                </p>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                  {`00:${recordingSeconds.toString().padStart(2, '0')}`}
                </div>
              </div>

              {micError && (
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs font-mono">
                  {micError}
                </div>
              )}

              {/* 3 Clear Action Buttons */}
              <div className="flex items-center justify-center gap-2.5 flex-wrap pt-2">
                {/* Method 1: Desktop Browser Mic */}
                <button
                  type="button"
                  onClick={() => toggleRecording(activePart)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 shadow-md cursor-pointer ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse ring-4 ring-red-600/30'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isRecording ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-4 h-4" />}
                  {isRecording
                    ? 'Stop Recording'
                    : recordedAudios[activePart]
                    ? 'Re-record on Mic'
                    : 'Record on Computer Mic'}
                </button>

                {/* Method 2: Upload Audio File from Phone / Voice Memo */}
                <input
                  ref={audioFileInputRef}
                  type="file"
                  accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.webm"
                  onChange={handleDirectAudioUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Upload an audio file (e.g. from iPhone Voice Memos or Android recorder)"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Audio File (.m4a, .mp3, .wav)</span>
                </button>

                {/* Method 3: Mobile Phone Bridge (QR & Short Code) */}
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Connect smartphone as a remote microphone via QR code or PIN"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Connect Phone (QR &amp; PIN)</span>
                </button>
              </div>

              {mobileSyncNotice && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{mobileSyncNotice}</span>
                </div>
              )}

              {/* Audio Playback Review for Candidate */}
              {recordedAudios[activePart] && !isRecording && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Preview your recorded response:
                  </span>
                  <div className="flex justify-center">
                    <audio
                      controls
                      src={recordedAudios[activePart]}
                      className="w-full max-w-sm rounded-lg h-9 accent-red-600"
                    />
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-400 pt-1">
                Voice recordings are evaluated manually by BUBT TAFE Room 703 examiners across Fluency, Vocabulary, Grammar, and Pronunciation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Mobile Phone QR Code & Multi-Channel Audio Bridge ──────────── */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-[#0a0f24] text-white rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl space-y-5 text-center max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Mobile Phone Microphone Bridge</h4>
                  <p className="text-[10px] text-slate-400 font-mono">3 ways to connect your phone for {activePart.toUpperCase()}</p>
                </div>
              </div>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instruction */}
            <p className="text-xs text-slate-300 leading-relaxed text-left">
              Use your smartphone as a dedicated microphone. Voice recordings submitted from your phone will automatically sync to your desktop exam session:
            </p>

            {/* ── OPTION A: Authentic Scannable QR Code ── */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Scan Real QR Code with Phone Camera</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Instant Open</span>
              </div>

              <div className="p-3 bg-white rounded-2xl mx-auto w-52 h-52 flex flex-col items-center justify-center shadow-xl border-4 border-slate-100 relative">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan with mobile phone camera"
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                )}
              </div>
            </div>

            {/* ── OPTION B: Short PIN Code ── */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Or Enter Short Session Code on Phone</span>
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10">
                <div>
                  <div className="text-[10px] text-slate-400 font-mono">Open in phone browser: <code className="text-blue-300 font-bold">/ielts-portal/mobile-mic</code></div>
                  <div className="text-xs text-slate-300 mt-0.5">Session PIN:</div>
                </div>
                <div className="text-lg font-black font-mono text-[#D4614B] bg-white/10 px-3 py-1 rounded-lg border border-white/10 tracking-widest">
                  {qrSessionId}
                </div>
              </div>
            </div>

            {/* ── OPTION C: Copy Direct Link or Open Tab ── */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">3</span>
                  <span>Copy Link to WhatsApp / Telegram</span>
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={mobileUrl}
                  className="flex-1 px-3 py-2 text-[11px] bg-black/40 border border-white/10 rounded-xl text-slate-300 font-mono truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              {/* Local network custom host option for LAN test */}
              <div className="pt-1 text-[11px] text-slate-400">
                <span>Testing over Wi-Fi? Host URL: </span>
                <input
                  type="text"
                  value={customHost}
                  onChange={(e) => setCustomHost(e.target.value)}
                  placeholder="e.g. http://192.168.1.10:3000"
                  className="mt-1 w-full px-2.5 py-1 text-[10px] bg-black/40 border border-white/10 rounded-lg text-slate-300 font-mono"
                />
              </div>
            </div>

            {/* Live Polling Status */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-mono pt-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span>Listening for incoming mobile audio submission...</span>
            </div>

            {/* Test in New Tab Button */}
            <div className="pt-1">
              <a
                href={mobileUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-white/15"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                <span>Simulate Phone in New Tab (Test Mode)</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── PRE-MODULE INSTRUCTION MANUAL & SOUND CHECK MODAL ── */}
      {showPreModuleManual && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Speaking Test Instructions &amp; Sound Check</h3>
                  <p className="text-xs text-slate-500">Official British Council Standard (11 - 14 minutes)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPreModuleManual(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Test Structure Overview */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-red-700 uppercase">Part 1</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">Intro &amp; Daily Life</div>
                <div className="text-[10px] text-slate-500 mt-1">4 - 5 Minutes</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-amber-700 uppercase">Part 2</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">Cue Card Talk</div>
                <div className="text-[10px] text-slate-500 mt-1">1m Prep + 2m Speak</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-blue-700 uppercase">Part 3</div>
                <div className="text-xs font-bold text-slate-800 mt-0.5">Deep Discussion</div>
                <div className="text-[10px] text-slate-500 mt-1">4 - 5 Minutes</div>
              </div>
            </div>

            {/* Live Sound Check Tool */}
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  Microphone Sound Check (VU Meter)
                </span>
                {micTestPassed && (
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mic Working Well!
                  </span>
                )}
              </div>

              {/* VU Meter Visualizer Bar */}
              <div className="space-y-1">
                <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-75 ${
                      micLevel > 60 ? 'bg-emerald-400' : micLevel > 25 ? 'bg-blue-400' : 'bg-slate-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(5, micLevel))}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Silent (0%)</span>
                  <span>{isMicTesting ? `Live Level: ${Math.round(micLevel)}%` : 'Ready to test'}</span>
                  <span>Max (100%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <p className="text-[11px] text-slate-400">
                  Speak a sample sentence (&quot;My name is candidate...&quot;) to verify audio pickup.
                </p>
                <button
                  type="button"
                  onClick={startMicTest}
                  disabled={isMicTesting}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shrink-0 cursor-pointer transition-all"
                >
                  {isMicTesting ? 'Listening...' : 'Test Mic Now'}
                </button>
              </div>
            </div>

            {/* 3 Fallback Submission Ways */}
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-red-700" />
                How to record or submit your spoken voice:
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-[11px]">
                <li><strong>Computer Mic:</strong> Click &quot;Record on Computer Mic&quot;, allow browser access, speak, and click &quot;Stop Recording&quot;.</li>
                <li><strong>Mobile Phone QR Bridge:</strong> Click &quot;Connect Phone&quot; to scan QR or visit /ielts-portal/mobile-mic using your phone as a wireless mic.</li>
                <li><strong>File Upload:</strong> Record on your iPhone Voice Memos or Android Sound Recorder and upload the audio file directly (.m4a, .mp3, .wav).</li>
                <li><strong>Mandatory Verification:</strong> Listen to the playback preview before clicking &quot;Finish Full Mock Test &amp; Submit&quot;.</li>
              </ul>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowPreModuleManual(false)}
                className="w-full py-3 bg-red-700 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
              >
                I Understand — Begin Speaking Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── FINAL SUBMISSION CHECKLIST MODAL ── */}
      {showChecklistModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Speaking Verification Checklist</h3>
                  <p className="text-xs text-slate-500">Check recorded audio status before submitting</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChecklistModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Checklist Items */}
            <div className="space-y-3">
              {(['part1', 'part2', 'part3'] as const).map((p, idx) => {
                const isCaptured = Boolean(recordedAudios[p]);
                const title = p === 'part1' ? 'Part 1: Everyday Topics' : p === 'part2' ? 'Part 2: Cue Card Presentation' : 'Part 3: Discussion';
                return (
                  <div
                    key={p}
                    className={`p-3.5 rounded-xl border flex flex-col gap-2 ${
                      isCaptured
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCaptured ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{title}</span>
                      </div>
                      <span className={`text-[11px] font-bold flex items-center gap-1 ${
                        isCaptured ? 'text-emerald-700' : 'text-amber-700'
                      }`}>
                        {isCaptured ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Examiner
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" /> Missing Audio
                          </>
                        )}
                      </span>
                    </div>

                    {isCaptured ? (
                      <audio controls src={recordedAudios[p]} className="w-full h-8 mt-1" />
                    ) : (
                      <div className="flex items-center justify-between text-[11px] text-amber-800 bg-white/60 p-2 rounded-lg">
                        <span>No audio captured for this part.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setActivePart(p);
                            setShowChecklistModal(false);
                          }}
                          className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[10px] cursor-pointer"
                        >
                          Record Now
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {(!recordedAudios.part1 || !recordedAudios.part2 || !recordedAudios.part3) && speakingMode !== 'examiner_interview' && (
              <div className="p-3 bg-amber-100 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Missing Parts Notice:</span> If you submit without all 3 audio recordings, unrecorded parts will receive band 0 unless you sit an in-person follow-up interview with the examiner at Room 703, Building 05.
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowChecklistModal(false)}
                className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Go Back &amp; Record
              </button>
              <button
                type="button"
                onClick={confirmFinalSubmission}
                className="flex-1 py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
              >
                Confirm Final Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
