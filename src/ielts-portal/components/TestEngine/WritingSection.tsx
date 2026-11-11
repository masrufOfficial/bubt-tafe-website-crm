'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  PenTool,
  Clock,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { WritingTasks } from '@/ielts-portal/types';
import { WRITING_TASKS } from '@/ielts-portal/lib/mock-data';

interface WritingSectionProps {
  tasks?: WritingTasks;
  task1Text: string;
  task2Text: string;
  onTask1Change: (val: string) => void;
  onTask2Change: (val: string) => void;
  onComplete: () => void;
}

interface ParsedMetric {
  label: string;
  value: number;
  unit: string;
  raw: string;
}

const countWords = (text: string): number => {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
};

/**
 * Extracts structured numeric metrics from any Task 1 chartDescription string
 * so Mock Test 1, Mock Test 2, and Admin-created tests render an authentic
 * dynamic visual comparison bar chart rather than hardcoded text.
 */
const parseChartMetrics = (description: string): ParsedMetric[] => {
  if (!description) return [];
  const metrics: ParsedMetric[] = [];
  const lines = description
    .split(/\n+/)
    .map((l) => l.replace(/^[-•\s]+/, '').trim())
    .filter(Boolean);

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    const rowPrefix = colonIdx > 0 ? line.slice(0, colonIdx).trim() : '';
    const remainder = colonIdx > 0 ? line.slice(colonIdx + 1).trim() : line;

    // Pattern A: "SubLabel (28%)" / "2025 (22%)" inside bullet row (Mock 1 & Mock 2 style)
    const nestedMatches = Array.from(
      remainder.matchAll(
        /([A-Za-z0-9][A-Za-z0-9\s/-]{1,26}?)\s*\(([\d,.]+)\s*(%|million|billion|thousand|tonnes|kg|hrs|hours|k)?\)/gi
      )
    );
    if (nestedMatches.length > 0) {
      for (const nm of nestedMatches) {
        const subLabel = nm[1].trim();
        const val = parseFloat(nm[2].replace(/,/g, ''));
        if (!Number.isNaN(val) && val >= 0) {
          const unit = nm[3] || '';
          const fullLabel =
            rowPrefix && !rowPrefix.toLowerCase().includes('data summary')
              ? `${rowPrefix} (${subLabel})`
              : subLabel;
          metrics.push({
            label: fullLabel,
            value: val,
            unit,
            raw: `${nm[2]}${unit ? `${unit === '%' ? '%' : ` ${unit}`}` : ''}`.trim(),
          });
        }
      }
      continue;
    }

    // Pattern B: Simple "Label: 45%" or "Label - 45.2 million" (ignore plain 4-digit years without %)
    const m = line.match(
      /^([A-Za-z0-9\s,&()/'-]{2,42}?)\s*[:–-]\s*([\d,.]+)\s*(%|million|billion|thousand|tonnes|kg|hrs|hours|years|k)?(?:\s|$|,|;)/i
    );
    if (m) {
      const val = parseFloat(m[2].replace(/,/g, ''));
      const unit = m[3] || '';
      const looksLikeYearOnly = !unit && val >= 1900 && val <= 2050;
      if (!Number.isNaN(val) && val >= 0 && !looksLikeYearOnly) {
        metrics.push({
          label: m[1].trim(),
          value: val,
          unit,
          raw: `${m[2]}${unit ? ` ${unit}` : ''}`.trim(),
        });
      }
    }
  }

  const seen = new Set<string>();
  return metrics
    .filter((item) => {
      const key = item.label.toLowerCase();
      if (seen.has(key) || item.label.length < 2) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 15);
};

export const WritingSection: React.FC<WritingSectionProps> = ({
  tasks = WRITING_TASKS,
  task1Text,
  task2Text,
  onTask1Change,
  onTask2Change,
  onComplete,
}) => {
  const allTasks = tasks || WRITING_TASKS;

  const [activeTask, setActiveTask] = useState<'task1' | 'task2'>('task1');
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(60 * 60);
  const [hideTimer, setHideTimer] = useState<boolean>(false);

  // 60-minute Official IELTS Writing countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const t1Words = countWords(task1Text);
  const t2Words = countWords(task2Text);

  const currentTaskObj = activeTask === 'task1' ? allTasks.task1 : allTasks.task2;
  const currentText = activeTask === 'task1' ? task1Text : task2Text;
  const currentWords = activeTask === 'task1' ? t1Words : t2Words;
  const minWords = currentTaskObj.minimumWords || (activeTask === 'task1' ? 150 : 250);
  const wordsRemaining = Math.max(0, minWords - currentWords);

  const chartMetrics = useMemo(
    () => parseChartMetrics(allTasks.task1.chartDescription || ''),
    [allTasks.task1.chartDescription]
  );

  const maxMetricVal = useMemo(() => {
    if (chartMetrics.length === 0) return 100;
    const maxVal = Math.max(...chartMetrics.map((m) => m.value));
    return maxVal > 0 ? maxVal : 100;
  }, [chartMetrics]);

  return (
    <div className="space-y-4 pb-20">
      {/* Official British Council CD-IELTS Writing Control Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-slate-700">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
            <PenTool className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-2 py-0.5 rounded">
                Academic Writing • 60 Minutes
              </span>
              <span className="text-xs text-slate-300 font-semibold">
                T1: {t1Words}w &bull; T2: {t2Words}w
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-tight mt-0.5">
              {currentTaskObj.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Task Switcher */}
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTask('task1')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTask === 'task1'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Part 1 ({t1Words}/{allTasks.task1.minimumWords || 150}w)
            </button>
            <button
              type="button"
              onClick={() => setActiveTask('task2')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTask === 'task2'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Part 2 ({t2Words}/{allTasks.task2.minimumWords || 250}w)
            </button>
          </div>

          {/* Official BC Hide/Show Timer */}
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5">
            <Clock
              className={`w-4 h-4 ${
                timeLeftSeconds < 300 ? 'text-red-400 animate-pulse' : 'text-indigo-300'
              }`}
            />
            {hideTimer ? (
              <span className="text-xs font-bold text-slate-400 tracking-wide">Timer Hidden</span>
            ) : (
              <span
                className={`font-mono text-sm font-black ${
                  timeLeftSeconds < 300 ? 'text-red-400' : 'text-white'
                }`}
              >
                {formatTimer(timeLeftSeconds)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setHideTimer((prev) => !prev)}
              className="text-slate-400 hover:text-white p-1"
              title={hideTimer ? 'Show Countdown Timer' : 'Hide Countdown Timer'}
            >
              {hideTimer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Authentic Computer-Delivered Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* LEFT PANE: Prompt & Task 1 Visual Data */}
        <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs h-[calc(100vh-280px)] min-h-[520px] max-h-[760px] overflow-y-auto space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded">
                {activeTask === 'task1' ? 'Writing Task 1 (1/3 Weight)' : 'Writing Task 2 (2/3 Weight)'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Recommended: {currentTaskObj.timeMinutes || (activeTask === 'task1' ? 20 : 40)} mins
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0b2860] leading-snug">
              {currentTaskObj.title}
            </h3>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {currentTaskObj.instructions}
          </div>

          {currentTaskObj.prompt && (
            <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-4 text-sm font-bold text-[#0b2860] leading-relaxed">
              {currentTaskObj.prompt}
            </div>
          )}

          {/* Task 1 Dynamic Visual Chart & Reference Data */}
          {activeTask === 'task1' && allTasks.task1.chartDescription && (
            <div className="border-2 border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0b2860]">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  Statistical Figure &amp; Reference Summary
                </div>
                {allTasks.task1.chartType && (
                  <span className="text-[10px] font-bold uppercase bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                    {allTasks.task1.chartType}
                  </span>
                )}
              </div>

              {chartMetrics.length >= 2 && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Visual Data Comparison
                  </p>
                  <div className="space-y-2">
                    {chartMetrics.map((m, idx) => {
                      const pctWidth = Math.max(6, Math.round((m.value / maxMetricVal) * 100));
                      return (
                        <div key={`${m.label}-${idx}`} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                            <span className="truncate pr-2">{m.label}</span>
                            <span className="font-mono font-bold text-[#0b2860] shrink-0">
                              {m.raw}
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-indigo-600 transition-all"
                              style={{ width: `${pctWidth}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed font-medium">
                {allTasks.task1.chartDescription}
              </div>
            </div>
          )}

          {activeTask === 'task2' && allTasks.task2.topic && (
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
              {allTasks.task2.topic}
            </div>
          )}

          <div className="text-xs text-slate-500 pt-1">
            Write at least <strong>{minWords} words</strong>. Spelling and grammar auto-correction are
            disabled to reflect real British Council test conditions.
          </div>
        </div>

        {/* RIGHT PANE: Authentic No-Spellcheck CD-IELTS Editor */}
        <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs h-[calc(100vh-280px)] min-h-[520px] max-h-[760px] flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Candidate Response ({activeTask === 'task1' ? 'Task 1' : 'Task 2'})
            </span>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                  wordsRemaining === 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {wordsRemaining === 0 ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5" />
                )}
                Word Count: {currentWords}
                {wordsRemaining > 0 ? ` (${wordsRemaining} more needed)` : ' (Min reached)'}
              </span>
            </div>
          </div>

          <textarea
            value={currentText}
            onChange={(e) =>
              activeTask === 'task1'
                ? onTask1Change(e.target.value)
                : onTask2Change(e.target.value)
            }
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            placeholder={
              activeTask === 'task1'
                ? 'Begin typing your Task 1 report here (minimum 150 words)...'
                : 'Begin typing your Task 2 essay here (minimum 250 words)...'
            }
            className="flex-1 w-full resize-none rounded-xl border border-slate-300 bg-slate-50/50 p-4 text-sm sm:text-[15px] text-slate-900 leading-relaxed focus:outline-none focus:bg-white focus:border-[#0b2860] font-sans"
          />
        </div>
      </div>

      {/* Persistent British Council Bottom Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-lg border border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTask('task1')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              activeTask === 'task1'
                ? 'bg-indigo-600 text-white border-indigo-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            Part 1 (Task 1) &bull; {t1Words}w
          </button>
          <button
            type="button"
            onClick={() => setActiveTask('task2')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              activeTask === 'task2'
                ? 'bg-indigo-600 text-white border-indigo-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            Part 2 (Task 2) &bull; {t2Words}w
          </button>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#df5647] hover:bg-[#c84638] text-xs sm:text-sm font-bold text-white shadow-sm transition-all"
        >
          <CheckCircle2 className="w-4 h-4" />
          Complete Writing &amp; Go to Speaking
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
