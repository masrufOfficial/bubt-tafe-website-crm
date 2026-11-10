'use client';

import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Save,
  Trash2,
  CheckCircle2,
  Sparkles,
  FileText,
  Layers,
  Edit,
  Volume2,
  Upload,
  Lock,
  Unlock,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { MockTest, QuestionItem, ReadingPassage, WritingTasks, SpeakingSections } from '@/ielts-portal/types';
import { saveMockTest, getMockTests, deleteMockTest, toggleMockTestLock } from '@/ielts-portal/lib/storage';
import {
  LISTENING_QUESTIONS_1,
  LISTENING_AUDIO_SCRIPTS_1,
  LISTENING_AUDIO_URLS_1,
  READING_PASSAGES_1,
  WRITING_TASKS_1,
  SPEAKING_PROMPTS_1,
  LISTENING_QUESTIONS_2,
  LISTENING_AUDIO_SCRIPTS_2,
  LISTENING_AUDIO_URLS_2,
  READING_PASSAGES_2,
  WRITING_TASKS_2,
  SPEAKING_PROMPTS_2,
} from '@/ielts-portal/lib/mock-data';

interface MockTestBuilderProps {
  onTestPublished: () => void;
  initialEditTestId?: string | null;
}

export const MockTestBuilder: React.FC<MockTestBuilderProps> = ({
  onTestPublished,
  initialEditTestId = null,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'listening' | 'reading' | 'writing' | 'speaking' | 'manage'>('overview');
  const [allTests, setAllTests] = useState<MockTest[]>(() => getMockTests());
  const [editingTestId, setEditingTestId] = useState<string | null>(
    initialEditTestId || getMockTests()[0]?.id || null
  );

  // General Info
  const [testTitle, setTestTitle] = useState('');
  const [testType, setTestType] = useState<'academic' | 'general'>('academic');
  const [badge, setBadge] = useState('OFFICIAL MOCK TEST | ORIGINAL AUDIO');
  const [duration, setDuration] = useState('2h 45m');
  const [isLocked, setIsLocked] = useState(false);
  const [description, setDescription] = useState('');

  // Listening: 40 questions, audio scripts, and original audio URLs
  const [listeningQuestions, setListeningQuestions] = useState<QuestionItem[]>(LISTENING_QUESTIONS_1);
  const [activeListeningSection, setActiveListeningSection] = useState<1 | 2 | 3 | 4>(1);
  const [listeningAudioScripts, setListeningAudioScripts] = useState<Record<number, string>>(LISTENING_AUDIO_SCRIPTS_1);
  const [listeningAudioUrls, setListeningAudioUrls] = useState<Record<number, string>>(LISTENING_AUDIO_URLS_1);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [isGeneratingNeural, setIsGeneratingNeural] = useState(false);

  // Reading: 3 passages, 40 questions
  const [readingPassages, setReadingPassages] = useState<ReadingPassage[]>(READING_PASSAGES_1);
  const [activePassageIndex, setActivePassageIndex] = useState<number>(0);

  // Writing
  const [writingTasks, setWritingTasks] = useState<WritingTasks>(WRITING_TASKS_1);

  // Speaking
  const [speakingSections, setSpeakingSections] = useState<SpeakingSections>(SPEAKING_PROMPTS_1);

  const [publishedSuccess, setPublishedSuccess] = useState<string | null>(null);

  // Load test into form when editingTestId changes
  const loadTestIntoEditor = (targetId: string | null) => {
    const currentList = getMockTests();
    setAllTests(currentList);

    if (!targetId) {
      // New Mock Test mode
      setEditingTestId(null);
      setTestTitle(`IELTS Academic Full Mock Test ${currentList.length + 1}`);
      setTestType('academic');
      setBadge(`OFFICIAL MOCK TEST 0${currentList.length + 1} | ORIGINAL AUDIO`);
      setDuration('2h 45m');
      setIsLocked(false);
      setDescription(
        'Complete 4-module computer-delivered IELTS Mock Examination with original Listening audio, 3 Reading passages, 2 Writing tasks, and 3 Speaking parts.'
      );
      setListeningQuestions(JSON.parse(JSON.stringify(LISTENING_QUESTIONS_1)));
      setListeningAudioScripts({ ...LISTENING_AUDIO_SCRIPTS_1 });
      setListeningAudioUrls({ ...LISTENING_AUDIO_URLS_1 });
      setReadingPassages(JSON.parse(JSON.stringify(READING_PASSAGES_1)));
      setWritingTasks(JSON.parse(JSON.stringify(WRITING_TASKS_1)));
      setSpeakingSections(JSON.parse(JSON.stringify(SPEAKING_PROMPTS_1)));
      return;
    }

    const found = currentList.find((t) => t.id === targetId);
    if (!found) return;

    setEditingTestId(found.id);
    setTestTitle(found.title || '');
    setTestType(found.type || 'academic');
    setBadge(found.badge || 'OFFICIAL MOCK TEST');
    setDuration(found.duration || '2h 45m');
    setIsLocked(Boolean(found.isLocked || found.tier === 'locked'));
    setDescription(found.description || '');

    const isMock2 = found.id === 'bubt-ielts-mock-2';
    setListeningQuestions(
      JSON.parse(
        JSON.stringify(
          found.listeningQuestions && found.listeningQuestions.length > 0
            ? found.listeningQuestions
            : isMock2
            ? LISTENING_QUESTIONS_2
            : LISTENING_QUESTIONS_1
        )
      )
    );
    setListeningAudioScripts({
      ...(isMock2 ? LISTENING_AUDIO_SCRIPTS_2 : LISTENING_AUDIO_SCRIPTS_1),
      ...(found.listeningAudioScripts || {}),
    });
    setListeningAudioUrls({
      ...(isMock2 ? LISTENING_AUDIO_URLS_2 : LISTENING_AUDIO_URLS_1),
      ...(found.listeningAudioUrls || {}),
    });
    setReadingPassages(
      JSON.parse(
        JSON.stringify(
          found.readingPassages && found.readingPassages.length > 0
            ? found.readingPassages
            : isMock2
            ? READING_PASSAGES_2
            : READING_PASSAGES_1
        )
      )
    );
    setWritingTasks(
      JSON.parse(
        JSON.stringify(found.writingTasks || (isMock2 ? WRITING_TASKS_2 : WRITING_TASKS_1))
      )
    );
    setSpeakingSections(
      JSON.parse(
        JSON.stringify(found.speakingSections || (isMock2 ? SPEAKING_PROMPTS_2 : SPEAKING_PROMPTS_1))
      )
    );
  };

  useEffect(() => {
    if (initialEditTestId) {
      loadTestIntoEditor(initialEditTestId);
    } else {
      const list = getMockTests();
      loadTestIntoEditor(list[0]?.id || null);
    }
  }, [initialEditTestId]);

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAudio(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('testId', editingTestId || 'custom');
      formData.append('section', String(activeListeningSection));

      const res = await fetch('/api/ielts-audio', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setListeningAudioUrls((prev) => ({
          ...prev,
          [activeListeningSection]: data.url,
        }));
      } else {
        alert(data.message || 'Failed to upload audio file.');
      }
    } catch {
      alert('Error uploading audio file.');
    } finally {
      setIsUploadingAudio(false);
      e.target.value = '';
    }
  };

  const handleGenerateNeuralVoice = async () => {
    const script = (listeningAudioScripts[activeListeningSection] || '').trim();
    if (!script) {
      alert('Please enter a Listening transcript for this section first.');
      return;
    }
    setIsGeneratingNeural(true);
    try {
      const res = await fetch('/api/ielts-neural-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId: editingTestId || 'custom-test',
          section: activeListeningSection,
          script,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.url) {
        setListeningAudioUrls((prev) => ({
          ...prev,
          [activeListeningSection]: data.url,
        }));
        setPublishedSuccess(
          `Generated realistic British/Australian Neural MP3 for Section ${activeListeningSection}! Click "Save Changes" to persist.`
        );
        setTimeout(() => setPublishedSuccess(null), 5000);
      } else {
        alert(data.error || 'Failed to generate neural audio.');
      }
    } catch {
      alert('Failed to generate neural audio.');
    } finally {
      setIsGeneratingNeural(false);
    }
  };

  const handleLoadPreset = (presetNumber: 1 | 2) => {
    if (presetNumber === 1) {
      setListeningQuestions(JSON.parse(JSON.stringify(LISTENING_QUESTIONS_1)));
      setListeningAudioScripts({ ...LISTENING_AUDIO_SCRIPTS_1 });
      setListeningAudioUrls({ ...LISTENING_AUDIO_URLS_1 });
      setReadingPassages(JSON.parse(JSON.stringify(READING_PASSAGES_1)));
      setWritingTasks(JSON.parse(JSON.stringify(WRITING_TASKS_1)));
      setSpeakingSections(JSON.parse(JSON.stringify(SPEAKING_PROMPTS_1)));
    } else {
      setListeningQuestions(JSON.parse(JSON.stringify(LISTENING_QUESTIONS_2)));
      setListeningAudioScripts({ ...LISTENING_AUDIO_SCRIPTS_2 });
      setListeningAudioUrls({ ...LISTENING_AUDIO_URLS_2 });
      setReadingPassages(JSON.parse(JSON.stringify(READING_PASSAGES_2)));
      setWritingTasks(JSON.parse(JSON.stringify(WRITING_TASKS_2)));
      setSpeakingSections(JSON.parse(JSON.stringify(SPEAKING_PROMPTS_2)));
    }
    setPublishedSuccess(`Loaded Official Mock Test ${presetNumber} template into editor.`);
    setTimeout(() => setPublishedSuccess(null), 3000);
  };

  const handleSaveOrPublishTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) {
      alert('Please enter a mock test title.');
      return;
    }

    const targetId = editingTestId || `bubt-ielts-mock-${Date.now()}`;
    const updatedTest: MockTest = {
      id: targetId,
      title: testTitle.trim(),
      badge: badge.trim() || 'OFFICIAL MOCK TEST',
      duration: duration.trim() || '2h 45m',
      sectionsCount: 4,
      type: testType,
      isLocked,
      tier: isLocked ? 'locked' : 'free',
      description: description.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      listeningQuestions,
      listeningAudioScripts,
      listeningAudioUrls,
      readingPassages,
      writingTasks,
      speakingSections,
    };

    saveMockTest(updatedTest);
    const updatedList = getMockTests();
    setAllTests(updatedList);
    setEditingTestId(targetId);
    setPublishedSuccess(
      editingTestId
        ? `Saved changes to "${updatedTest.title}" & synced to database!`
        : `Published new mock test "${updatedTest.title}" to portal!`
    );
    setTimeout(() => setPublishedSuccess(null), 4000);
    onTestPublished();
  };

  const handleDeleteTest = (id: string) => {
    if (allTests.length <= 1) {
      alert('At least one mock test must remain in the portal.');
      return;
    }
    if (confirm('Are you sure you want to delete this mock test from the portal?')) {
      deleteMockTest(id);
      const updated = getMockTests();
      setAllTests(updated);
      if (editingTestId === id) {
        loadTestIntoEditor(updated[0]?.id || null);
      }
      onTestPublished();
    }
  };

  const handleToggleLockInBuilder = (id: string) => {
    toggleMockTestLock(id);
    const updated = getMockTests();
    setAllTests(updated);
    if (editingTestId === id) {
      const target = updated.find((t) => t.id === id);
      if (target) setIsLocked(Boolean(target.isLocked));
    }
    onTestPublished();
  };

  // Filter listening questions for current section
  const sectionQuestions = listeningQuestions.filter((q) => {
    if (activeListeningSection === 1) return q.questionNumber >= 1 && q.questionNumber <= 10;
    if (activeListeningSection === 2) return q.questionNumber >= 11 && q.questionNumber <= 20;
    if (activeListeningSection === 3) return q.questionNumber >= 21 && q.questionNumber <= 30;
    return q.questionNumber >= 31 && q.questionNumber <= 40;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner + Test Selector Bar */}
      <div className="bg-gradient-to-r from-[#0b2860] via-slate-900 to-[#df5647] rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200 bg-white/10 px-3 py-1 rounded-full border border-white/20">
                Full Mock Test Editor &amp; Audio Studio
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {editingTestId ? `Editing: ${testTitle}` : 'Create New IELTS Mock Test'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl font-medium">
              Edit any existing Mock Test or create a new one. Customize all 4 modules: Listening audio files &amp; 40 questions, Reading passages &amp; 40 questions, Writing Tasks 1 &amp; 2, and Speaking Parts 1–3.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadTestIntoEditor(null)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs border flex items-center gap-1.5 transition-all ${
                editingTestId === null
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/30'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Create New Mock Test</span>
            </button>
          </div>
        </div>

        {/* Select Existing Mock Test to Edit */}
        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 mr-1">
              Select Test to Edit ({allTests.length} Total):
            </span>
            <select
              value={editingTestId || ''}
              onChange={(e) => loadTestIntoEditor(e.target.value || null)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-[#0b2860] border border-white/30 shadow-md focus:outline-none min-w-[260px]"
            >
              <option value="">-- + Create New Custom Mock Test --</option>
              {allTests.map((t, index) => (
                <option key={t.id} value={t.id}>
                  #{index + 1} · {t.title} ({t.isLocked ? '🔒 Locked' : '✓ Open'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadPreset(1)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold border border-white/20 flex items-center gap-1"
              title="Reset form fields to Mock Test 1 preset"
            >
              <RotateCcw className="w-3 h-3 text-amber-300" />
              <span>Preset 1</span>
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset(2)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold border border-white/20 flex items-center gap-1"
              title="Reset form fields to Mock Test 2 preset"
            >
              <RotateCcw className="w-3 h-3 text-amber-300" />
              <span>Preset 2</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Authoring Canvas with LEFT SUB-SECTIONS and RIGHT EDITOR */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[720px]">
        {/* LEFT SUB-SECTIONS PANEL */}
        <aside className="w-full md:w-64 lg:w-72 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-4 shrink-0 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-2 mb-1.5">
                Mock Test Modules
              </span>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'overview'
                      ? 'bg-[#0b2860] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>1. Test Overview &amp; Access</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('listening')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'listening'
                      ? 'bg-[#0b2860] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <Headphones className="w-4 h-4 text-[#df5647]" />
                  <span>2. Listening (Audio &amp; 40 Qs)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reading')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'reading'
                      ? 'bg-[#0b2860] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#df5647]" />
                  <span>3. Reading (3 Passages, 40 Qs)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('writing')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'writing'
                      ? 'bg-[#0b2860] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <PenTool className="w-4 h-4 text-[#df5647]" />
                  <span>4. Writing (Tasks 1 &amp; 2)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('speaking')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'speaking'
                      ? 'bg-[#0b2860] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <Mic className="w-4 h-4 text-[#df5647]" />
                  <span>5. Speaking (Parts 1–3)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('manage')}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === 'manage'
                      ? 'bg-[#df5647] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>6. Active Test Bank ({allTests.length})</span>
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200/80 space-y-1.5 text-xs">
              <div className="font-black text-[#0b2860] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#df5647]" />
                <span>Currently Editing</span>
              </div>
              <p className="font-bold text-slate-900 truncate">{testTitle || 'Untitled Test'}</p>
              <p className="text-[11px] text-slate-500">
                ID: <span className="font-mono">{editingTestId || 'new-mock-test'}</span>
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT / MAIN AUTHORING FORM */}
        <form onSubmit={handleSaveOrPublishTest} className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">Mock Test Identity &amp; Access Parameters</h3>
                <p className="text-xs text-slate-500">
                  Configure the primary title, badge, stream, access mode, and candidate briefing.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Test Title <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    placeholder="e.g. IELTS Academic Full Mock Test 1"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Badge / Tag <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g. OFFICIAL MOCK TEST 01 | ORIGINAL AUDIO"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Examination Stream
                  </label>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value as 'academic' | 'general')}
                    className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-medium text-slate-900"
                  >
                    <option value="academic">IELTS Academic</option>
                    <option value="general">IELTS General Training</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Total Duration
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="2h 45m"
                    className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Access Mode
                  </label>
                  <select
                    value={isLocked ? 'locked' : 'free'}
                    onChange={(e) => setIsLocked(e.target.value === 'locked')}
                    className="w-full px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-bold text-slate-900"
                  >
                    <option value="free">Open Practice (Free)</option>
                    <option value="locked">Institutional Locked (Passcode)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Test Description / Candidate Briefing
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-medium text-slate-900 leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 2: LISTENING (Audio + 40 Questions) */}
          {activeTab === 'listening' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Listening Module — Original Audio &amp; 40 Questions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload or link original MP3/WAV audio per section, edit transcripts, and configure all 40 questions.
                  </p>
                </div>

                {/* Section Filter Pills */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl flex-wrap">
                  {([1, 2, 3, 4] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setActiveListeningSection(sec)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        activeListeningSection === sec
                          ? 'bg-[#0b2860] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Section {sec} (Q{sec === 1 ? '1-10' : sec === 2 ? '11-20' : sec === 3 ? '21-30' : '31-40'})
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Original Audio File Manager */}
              <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                      Section {activeListeningSection} Master Audio Track
                    </span>
                    <h4 className="font-bold text-sm mt-1">
                      Original Spoken Audio File (MP3 / WAV / OGG)
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGenerateNeuralVoice}
                      disabled={isGeneratingNeural}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold cursor-pointer transition-all shadow-md"
                      title="Synthesize realistic multi-speaker British & Australian human neural voice-over from the Section transcript below"
                    >
                      {isGeneratingNeural ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Synthesizing Neural Voice...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>Generate Realistic Neural Voice</span>
                        </>
                      )}
                    </button>

                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#df5647] hover:bg-red-600 text-white text-xs font-bold cursor-pointer transition-all shadow-md">
                      {isUploadingAudio ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Uploading Audio...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>Upload MP3 / WAV File</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="audio/*,.mp3,.wav,.ogg,.m4a"
                        onChange={handleAudioFileUpload}
                        disabled={isUploadingAudio}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Audio File Path or URL (Section {activeListeningSection})
                    </label>
                    <input
                      type="text"
                      value={listeningAudioUrls[activeListeningSection] || ''}
                      onChange={(e) =>
                        setListeningAudioUrls({
                          ...listeningAudioUrls,
                          [activeListeningSection]: e.target.value,
                        })
                      }
                      placeholder="/audio/mock1-section1.wav"
                      className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#df5647]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Preview Section {activeListeningSection} Audio Stream
                    </label>
                    {listeningAudioUrls[activeListeningSection] ? (
                      <audio
                        key={listeningAudioUrls[activeListeningSection]}
                        controls
                        src={listeningAudioUrls[activeListeningSection]}
                        className="w-full h-9 rounded-lg"
                      />
                    ) : (
                      <div className="text-xs text-slate-400 italic py-2">
                        No audio file URL specified (will fall back to browser voice synthesis).
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Section Narration Audio Script */}
              <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200/90 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[#0b2860]" />
                    <span className="text-xs font-black text-[#0b2860]">
                      Section {activeListeningSection} Official Transcript / Script
                    </span>
                  </div>
                </div>

                <textarea
                  rows={4}
                  value={listeningAudioScripts[activeListeningSection] || ''}
                  onChange={(e) => {
                    setListeningAudioScripts({
                      ...listeningAudioScripts,
                      [activeListeningSection]: e.target.value,
                    });
                  }}
                  placeholder="Enter the official transcript for this section..."
                  className="w-full p-3 text-xs bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2860] font-sans text-slate-800 leading-relaxed"
                />
              </div>

              {/* Question list for active section */}
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {sectionQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#0b2860] text-white font-black text-xs flex items-center justify-center">
                        Q{q.questionNumber}
                      </span>

                      <select
                        value={q.type}
                        onChange={(e) => {
                          const newType = e.target.value;
                          const updated = [...listeningQuestions];
                          const targetIdx = updated.findIndex((item) => item.id === q.id);
                          if (targetIdx >= 0) {
                            updated[targetIdx] = {
                              ...updated[targetIdx],
                              type: newType,
                              options:
                                newType === 'multiple_choice' && (!updated[targetIdx].options || updated[targetIdx].options.length === 0)
                                  ? ['Option A', 'Option B', 'Option C', 'Option D']
                                  : updated[targetIdx].options,
                            };
                            setListeningQuestions(updated);
                          }
                        }}
                        className="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                      >
                        <option value="text_input">Fill in the Blank (Text Input)</option>
                        <option value="multiple_choice">Multiple Choice (MCQ)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Question Prompt
                      </label>
                      <input
                        type="text"
                        value={q.prompt}
                        onChange={(e) => {
                          const updated = [...listeningQuestions];
                          const targetIdx = updated.findIndex((item) => item.id === q.id);
                          if (targetIdx >= 0) {
                            updated[targetIdx] = { ...updated[targetIdx], prompt: e.target.value };
                            setListeningQuestions(updated);
                          }
                        }}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                          Correct Answer (Auto-graded key)
                        </label>
                        <input
                          type="text"
                          value={q.correctAnswer}
                          onChange={(e) => {
                            const updated = [...listeningQuestions];
                            const targetIdx = updated.findIndex((item) => item.id === q.id);
                            if (targetIdx >= 0) {
                              updated[targetIdx] = { ...updated[targetIdx], correctAnswer: e.target.value };
                              setListeningQuestions(updated);
                            }
                          }}
                          className="w-full px-3 py-1.5 text-xs bg-emerald-50/60 border border-emerald-200 rounded-lg text-emerald-950 font-bold font-mono"
                        />
                      </div>

                      {q.type === 'multiple_choice' && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            MCQ Options (Separated by |)
                          </label>
                          <input
                            type="text"
                            value={(q.options || []).join(' | ')}
                            onChange={(e) => {
                              const updated = [...listeningQuestions];
                              const targetIdx = updated.findIndex((item) => item.id === q.id);
                              if (targetIdx >= 0) {
                                updated[targetIdx] = {
                                  ...updated[targetIdx],
                                  options: e.target.value.split('|').map((s) => s.trim()),
                                };
                                setListeningQuestions(updated);
                              }
                            }}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-medium"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: READING (3 Passages, 40 Questions) */}
          {activeTab === 'reading' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Academic Reading Passages (3 Passages, 40 Qs)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Edit passage titles, full reading texts, question prompts, question types, options, and answer keys.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {readingPassages.map((p, idx) => (
                    <button
                      key={p.passageNumber || idx}
                      type="button"
                      onClick={() => setActivePassageIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        activePassageIndex === idx
                          ? 'bg-[#0b2860] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Passage {idx + 1} ({p.questions.length} Qs)
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Passage Editor */}
              {readingPassages[activePassageIndex] && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Passage {activePassageIndex + 1} Title
                    </label>
                    <input
                      type="text"
                      value={readingPassages[activePassageIndex].title}
                      onChange={(e) => {
                        const updated = [...readingPassages];
                        updated[activePassageIndex] = {
                          ...updated[activePassageIndex],
                          title: e.target.value,
                        };
                        setReadingPassages(updated);
                      }}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Passage Text (Separate paragraphs with a blank line)
                    </label>
                    <textarea
                      rows={8}
                      value={readingPassages[activePassageIndex].content}
                      onChange={(e) => {
                        const updated = [...readingPassages];
                        updated[activePassageIndex] = {
                          ...updated[activePassageIndex],
                          content: e.target.value,
                        };
                        setReadingPassages(updated);
                      }}
                      className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-800 leading-relaxed"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Passage {activePassageIndex + 1} Questions ({readingPassages[activePassageIndex].questions.length})
                    </label>

                    <div className="max-h-[460px] overflow-y-auto space-y-3 pr-1">
                      {readingPassages[activePassageIndex].questions.map((q, qIdx) => (
                        <div
                          key={q.id || qIdx}
                          className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-7 h-7 rounded-lg bg-[#0b2860] text-white font-bold text-xs flex items-center justify-center shrink-0">
                              Q{q.questionNumber}
                            </span>

                            <select
                              value={q.type}
                              onChange={(e) => {
                                const newType = e.target.value;
                                const updated = [...readingPassages];
                                const questionsCopy = [...updated[activePassageIndex].questions];
                                questionsCopy[qIdx] = {
                                  ...questionsCopy[qIdx],
                                  type: newType,
                                  options:
                                    newType === 'multiple_choice' &&
                                    (!questionsCopy[qIdx].options || questionsCopy[qIdx].options.length === 0)
                                      ? ['Option A', 'Option B', 'Option C', 'Option D']
                                      : questionsCopy[qIdx].options,
                                };
                                updated[activePassageIndex] = {
                                  ...updated[activePassageIndex],
                                  questions: questionsCopy,
                                };
                                setReadingPassages(updated);
                              }}
                              className="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200"
                            >
                              <option value="true_false_ng">TRUE / FALSE / NOT GIVEN</option>
                              <option value="multiple_choice">Multiple Choice (MCQ)</option>
                              <option value="text_input">Gap Fill (Text Input)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Question Prompt
                            </label>
                            <input
                              type="text"
                              value={q.prompt}
                              onChange={(e) => {
                                const updated = [...readingPassages];
                                const questionsCopy = [...updated[activePassageIndex].questions];
                                questionsCopy[qIdx] = {
                                  ...questionsCopy[qIdx],
                                  prompt: e.target.value,
                                };
                                updated[activePassageIndex] = {
                                  ...updated[activePassageIndex],
                                  questions: questionsCopy,
                                };
                                setReadingPassages(updated);
                              }}
                              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-medium"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                                Correct Answer
                              </label>
                              <input
                                type="text"
                                value={q.correctAnswer}
                                onChange={(e) => {
                                  const updated = [...readingPassages];
                                  const questionsCopy = [...updated[activePassageIndex].questions];
                                  questionsCopy[qIdx] = {
                                    ...questionsCopy[qIdx],
                                    correctAnswer: e.target.value,
                                  };
                                  updated[activePassageIndex] = {
                                    ...updated[activePassageIndex],
                                    questions: questionsCopy,
                                  };
                                  setReadingPassages(updated);
                                }}
                                className="w-full px-3 py-1.5 text-xs bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-950 font-bold font-mono"
                              />
                            </div>

                            {q.type === 'multiple_choice' && (
                              <div>
                                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                                  MCQ Options (Separated by |)
                                </label>
                                <input
                                  type="text"
                                  value={(q.options || []).join(' | ')}
                                  onChange={(e) => {
                                    const updated = [...readingPassages];
                                    const questionsCopy = [...updated[activePassageIndex].questions];
                                    questionsCopy[qIdx] = {
                                      ...questionsCopy[qIdx],
                                      options: e.target.value.split('|').map((s) => s.trim()),
                                    };
                                    updated[activePassageIndex] = {
                                      ...updated[activePassageIndex],
                                      questions: questionsCopy,
                                    };
                                    setReadingPassages(updated);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-medium"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: WRITING */}
          {activeTab === 'writing' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">Writing Tasks 1 &amp; 2 Prompts</h3>
                <p className="text-xs text-slate-500">
                  Configure Task 1 visual report prompt, chart data summary, and Task 2 discursive essay topic.
                </p>
              </div>

              {/* Task 1 */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-[#0b2860] bg-blue-100/70 px-2.5 py-0.5 rounded">
                    Task 1 (Visual / Academic Report • Min 150 Words)
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Recommended: 20 Mins</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Task 1 Candidate Instructions
                  </label>
                  <input
                    type="text"
                    value={writingTasks.task1.instructions}
                    onChange={(e) =>
                      setWritingTasks({
                        ...writingTasks,
                        task1: { ...writingTasks.task1, instructions: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Task 1 Main Question Prompt
                  </label>
                  <textarea
                    rows={3}
                    value={writingTasks.task1.prompt || ''}
                    onChange={(e) =>
                      setWritingTasks({
                        ...writingTasks,
                        task1: { ...writingTasks.task1, prompt: e.target.value },
                      })
                    }
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Task 1 Reference Chart / Table Data Summary (Displayed in the visual chart card)
                  </label>
                  <textarea
                    rows={5}
                    value={writingTasks.task1.chartDescription || ''}
                    onChange={(e) =>
                      setWritingTasks({
                        ...writingTasks,
                        task1: { ...writingTasks.task1, chartDescription: e.target.value },
                      })
                    }
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Task 2 */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-[#df5647] bg-red-100/70 px-2.5 py-0.5 rounded">
                    Task 2 (Discursive Essay • Min 250 Words)
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Recommended: 40 Mins</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Task 2 Candidate Instructions
                  </label>
                  <input
                    type="text"
                    value={writingTasks.task2.instructions}
                    onChange={(e) =>
                      setWritingTasks({
                        ...writingTasks,
                        task2: { ...writingTasks.task2, instructions: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Task 2 Essay Debate Prompt
                  </label>
                  <textarea
                    rows={4}
                    value={writingTasks.task2.prompt || ''}
                    onChange={(e) =>
                      setWritingTasks({
                        ...writingTasks,
                        task2: { ...writingTasks.task2, prompt: e.target.value },
                      })
                    }
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SPEAKING PROMPTS */}
          {activeTab === 'speaking' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">Speaking Module Prompts &amp; Cue Card</h3>
                <p className="text-xs text-slate-500">
                  Prompts presented to candidates during in-portal audio recording or examiner interview.
                </p>
              </div>

              {/* Part 1 */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-[#0b2860] uppercase block">
                  Part 1: Introduction &amp; Interview (One question per line)
                </span>
                <textarea
                  rows={4}
                  value={speakingSections.part1.questions.join('\n')}
                  onChange={(e) =>
                    setSpeakingSections({
                      ...speakingSections,
                      part1: {
                        ...speakingSections.part1,
                        questions: e.target.value.split('\n').filter(Boolean),
                      },
                    })
                  }
                  placeholder="One question per line..."
                  className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                />
              </div>

              {/* Part 2 Cue Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-[#df5647] uppercase block">
                  Part 2: Cue Card Challenge Topic
                </span>
                <input
                  type="text"
                  value={speakingSections.part2.cueCard.topic}
                  onChange={(e) =>
                    setSpeakingSections({
                      ...speakingSections,
                      part2: {
                        ...speakingSections.part2,
                        cueCard: {
                          ...speakingSections.part2.cueCard,
                          topic: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-bold"
                />

                <label className="block text-[11px] font-bold text-slate-500 mt-2">
                  Bullet Prompts (One per line)
                </label>
                <textarea
                  rows={4}
                  value={speakingSections.part2.cueCard.bulletPoints.join('\n')}
                  onChange={(e) =>
                    setSpeakingSections({
                      ...speakingSections,
                      part2: {
                        ...speakingSections.part2,
                        cueCard: {
                          ...speakingSections.part2.cueCard,
                          bulletPoints: e.target.value.split('\n').filter(Boolean),
                        },
                      },
                    })
                  }
                  className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                />
              </div>

              {/* Part 3 */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-[#0b2860] uppercase block">
                  Part 3: Two-Way Analytical Discussion Prompts (One question per line)
                </span>
                <textarea
                  rows={4}
                  value={speakingSections.part3.questions.join('\n')}
                  onChange={(e) =>
                    setSpeakingSections({
                      ...speakingSections,
                      part3: {
                        ...speakingSections.part3,
                        questions: e.target.value.split('\n').filter(Boolean),
                      },
                    })
                  }
                  placeholder="One question per line..."
                  className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 font-medium"
                />
              </div>
            </div>
          )}

          {/* TAB 6: MANAGE PUBLISHED TESTS */}
          {activeTab === 'manage' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Active Mock Test Bank ({allTests.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click &ldquo;Edit Full Test&rdquo; on any card to load its questions and audio into the editor.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allTests.map((t) => (
                  <div
                    key={t.id}
                    className={`p-5 rounded-2xl bg-white border shadow-xs flex flex-col justify-between space-y-4 ${
                      editingTestId === t.id ? 'border-[#0b2860] ring-2 ring-[#0b2860]/20' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#df5647] bg-red-50 border border-red-100 px-2.5 py-0.5 rounded">
                          {t.badge}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{t.duration}</span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 mt-2">{t.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">{t.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          loadTestIntoEditor(t.id);
                          setActiveTab('overview');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#0b2860] hover:bg-blue-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                      >
                        <Edit className="w-3.5 h-3.5 text-amber-300" />
                        <span>Edit Full Test</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleLockInBuilder(t.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 ${
                            t.isLocked
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {t.isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          <span>{t.isLocked ? 'Unlock' : 'Lock'}</span>
                        </button>

                        {allTests.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTest(t.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete Mock Test"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Submit Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs">
              {publishedSuccess ? (
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {publishedSuccess}
                </span>
              ) : (
                <span className="text-slate-400 text-[11px]">
                  All changes to audio, passages, questions, and answer keys sync to the portal &amp; database immediately.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 bg-[#df5647] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{editingTestId ? 'Save Changes to Mock Test' : 'Publish New Mock Test'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
