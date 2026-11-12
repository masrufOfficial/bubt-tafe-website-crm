'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Highlighter,
  Clock,
  ArrowRight,
  Flag,
  StickyNote,
  Eraser,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import { ReadingPassage, QuestionItem } from '@/ielts-portal/types';
import { READING_PASSAGES } from '@/ielts-portal/lib/mock-data';

interface ReadingSectionProps {
  passages?: ReadingPassage[];
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, val: string) => void;
  onComplete: () => void;
  initialTimeLeftSeconds?: number;
  onTimeUpdate?: (secondsLeft: number) => void;
}

interface HighlightSpan {
  paraIdx: number;
  start: number;
  end: number;
}

const mergeHighlights = (spans: HighlightSpan[]): HighlightSpan[] => {
  const byPara = new Map<number, HighlightSpan[]>();
  for (const s of spans) {
    if (s.end <= s.start) continue;
    const list = byPara.get(s.paraIdx) || [];
    list.push({ ...s });
    byPara.set(s.paraIdx, list);
  }
  const merged: HighlightSpan[] = [];
  for (const [paraIdx, list] of byPara.entries()) {
    list.sort((a, b) => a.start - b.start);
    let curr = list[0];
    for (let i = 1; i < list.length; i++) {
      if (list[i].start <= curr.end) {
        curr.end = Math.max(curr.end, list[i].end);
      } else {
        merged.push(curr);
        curr = list[i];
      }
    }
    if (curr) merged.push(curr);
  }
  return merged;
};

const getOffsetWithinElement = (root: HTMLElement, targetNode: Node, targetOffset: number): number => {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEnd(targetNode, targetOffset);
  return range.toString().length;
};

export const ReadingSection: React.FC<ReadingSectionProps> = ({
  passages = READING_PASSAGES,
  answers,
  onAnswerChange,
  onComplete,
  initialTimeLeftSeconds,
  onTimeUpdate,
}) => {
  const activePassages = passages && passages.length > 0 ? passages : READING_PASSAGES;

  const [activePassageIdx, setActivePassageIdx] = useState<number>(0);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(
    initialTimeLeftSeconds !== undefined ? initialTimeLeftSeconds : 60 * 60
  );
  const [hideTimer, setHideTimer] = useState<boolean>(false);
  const [showPreModuleManual, setShowPreModuleManual] = useState<boolean>(true);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false);

  // British Council CD-IELTS Tools: Highlighter + Notes + Review Flags
  const [isHighlighterActive, setIsHighlighterActive] = useState<boolean>(true);
  const [highlightsByPassage, setHighlightsByPassage] = useState<Record<number, HighlightSpan[]>>({});
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [notesByPassage, setNotesByPassage] = useState<Record<number, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [pendingScrollQ, setPendingScrollQ] = useState<number | null>(null);

  const passageScrollRef = useRef<HTMLDivElement | null>(null);
  const questionScrollRef = useRef<HTMLDivElement | null>(null);

  const currentPassage = activePassages[activePassageIdx] || activePassages[0];
  const currentPassageKey = currentPassage.passageNumber || activePassageIdx + 1;

  // 60-minute Official IELTS Reading countdown with persistence
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        const next = prev > 0 ? prev - 1 : 0;
        onTimeUpdate?.(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onTimeUpdate]);

  // Scroll passage top on passage switch
  useEffect(() => {
    if (passageScrollRef.current) {
      passageScrollRef.current.scrollTop = 0;
    }
    if (questionScrollRef.current && pendingScrollQ === null) {
      questionScrollRef.current.scrollTop = 0;
    }
  }, [activePassageIdx, pendingScrollQ]);

  // Smooth jump to specific question
  useEffect(() => {
    if (pendingScrollQ === null) return;
    const el = document.getElementById(`rq-${pendingScrollQ}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPendingScrollQ(null);
    }
  }, [activePassageIdx, pendingScrollQ]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const applySelectionHighlight = (force = false) => {
    if (!force && !isHighlighterActive) return;
    if (typeof window === 'undefined') return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    if (!range.toString().trim()) return;

    const containerEl = (
      range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement
    ) as HTMLElement | null;

    const startParaEl = (
      range.startContainer.nodeType === Node.ELEMENT_NODE
        ? (range.startContainer as HTMLElement)
        : range.startContainer.parentElement
    )?.closest('[data-para-idx]') as HTMLElement | null;

    const endParaEl = (
      range.endContainer.nodeType === Node.ELEMENT_NODE
        ? (range.endContainer as HTMLElement)
        : range.endContainer.parentElement
    )?.closest('[data-para-idx]') as HTMLElement | null;

    if (!startParaEl || !endParaEl || startParaEl !== endParaEl) {
      // Handle multi-paragraph selection if needed cleanly inside passage pane
      if (containerEl) {
        const allParas = Array.from(containerEl.querySelectorAll('[data-para-idx]')) as HTMLElement[];
        const newSpans: HighlightSpan[] = [];
        for (const pEl of allParas) {
          if (!sel.containsNode(pEl, true)) continue;
          const paraIdx = Number(pEl.dataset.paraIdx);
          const textLen = (pEl.textContent || '').length;
          let s = 0;
          let e = textLen;
          if (pEl.contains(range.startContainer)) {
            s = getOffsetWithinElement(pEl, range.startContainer, range.startOffset);
          }
          if (pEl.contains(range.endContainer)) {
            e = getOffsetWithinElement(pEl, range.endContainer, range.endOffset);
          }
          if (e > s) newSpans.push({ paraIdx, start: s, end: e });
        }
        if (newSpans.length > 0) {
          setHighlightsByPassage((prev) => ({
            ...prev,
            [currentPassageKey]: mergeHighlights([...(prev[currentPassageKey] || []), ...newSpans]),
          }));
          sel.removeAllRanges();
        }
      }
      return;
    }

    const paraIdx = Number(startParaEl.dataset.paraIdx);
    const start = getOffsetWithinElement(startParaEl, range.startContainer, range.startOffset);
    const end = getOffsetWithinElement(startParaEl, range.endContainer, range.endOffset);

    if (end > start) {
      setHighlightsByPassage((prev) => ({
        ...prev,
        [currentPassageKey]: mergeHighlights([
          ...(prev[currentPassageKey] || []),
          { paraIdx, start, end },
        ]),
      }));
      sel.removeAllRanges();
    }
  };

  const removeHighlightAt = (paraIdx: number, start: number) => {
    setHighlightsByPassage((prev) => ({
      ...prev,
      [currentPassageKey]: (prev[currentPassageKey] || []).filter(
        (h) => !(h.paraIdx === paraIdx && h.start === start)
      ),
    }));
  };

  const clearPassageHighlights = () => {
    setHighlightsByPassage((prev) => ({
      ...prev,
      [currentPassageKey]: [],
    }));
  };

  const renderHighlightedParagraph = (text: string, paraIdx: number) => {
    const spans = (highlightsByPassage[currentPassageKey] || [])
      .filter((h) => h.paraIdx === paraIdx)
      .sort((a, b) => a.start - b.start);

    if (spans.length === 0) return text;

    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    spans.forEach((h, i) => {
      const safeStart = Math.max(cursor, Math.min(h.start, text.length));
      const safeEnd = Math.max(safeStart, Math.min(h.end, text.length));
      if (safeStart > cursor) {
        nodes.push(text.slice(cursor, safeStart));
      }
      if (safeEnd > safeStart) {
        nodes.push(
          <mark
            key={`hl-${paraIdx}-${safeStart}-${i}`}
            onClick={(e) => {
              e.stopPropagation();
              removeHighlightAt(paraIdx, h.start);
            }}
            title="Click highlight to remove"
            className="bg-yellow-200 hover:bg-amber-300 cursor-pointer rounded-xs px-0.5 text-slate-900 transition-colors"
          >
            {text.slice(safeStart, safeEnd)}
          </mark>
        );
      }
      cursor = safeEnd;
    });
    if (cursor < text.length) {
      nodes.push(text.slice(cursor));
    }
    return nodes;
  };

  const toggleFlagQuestion = (qId: string) => {
    setFlaggedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const allQuestionsFlat: Array<{ passageIdx: number; question: QuestionItem }> = [];
  activePassages.forEach((p, idx) => {
    (p.questions || []).forEach((q) => {
      allQuestionsFlat.push({ passageIdx: idx, question: q });
    });
  });

  const handleJumpToQuestion = (passageIdx: number, qNumber: number) => {
    if (passageIdx !== activePassageIdx) {
      setActivePassageIdx(passageIdx);
    }
    setPendingScrollQ(qNumber);
  };

  const totalAnswered = allQuestionsFlat.filter(
    ({ question }) => answers[question.id] && answers[question.id].trim() !== ''
  ).length;
  const totalQuestions = allQuestionsFlat.length || 40;
  const currentHighlightsCount = (highlightsByPassage[currentPassageKey] || []).length;
  const paragraphs = (currentPassage.content || '').split('\n\n');

  return (
    <div className="space-y-4 pb-20">
      {/* Official British Council CD-IELTS Reading Control Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-slate-700">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-teal-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30 px-2 py-0.5 rounded">
                Academic Reading
              </span>
              <span className="text-xs text-slate-300 font-semibold">
                {totalAnswered} / {totalQuestions} Answered
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-tight mt-0.5">
              Passage {currentPassageKey}: {currentPassage.title}
            </h2>
          </div>
        </div>

        {/* British Council Toolbar: Highlighter + Scratchpad Notes + Hide/Show Timer */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsHighlighterActive((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              isHighlighterActive
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title="When active, drag across passage text to highlight it in yellow"
          >
            <Highlighter className="w-3.5 h-3.5" />
            Highlighter {isHighlighterActive ? 'ON' : 'OFF'}
          </button>

          {!isHighlighterActive && (
            <button
              type="button"
              onClick={() => applySelectionHighlight(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-300 text-slate-900 hover:bg-amber-200"
            >
              Highlight Selected
            </button>
          )}

          {currentHighlightsCount > 0 && (
            <button
              type="button"
              onClick={clearPassageHighlights}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 hover:text-white hover:bg-slate-700"
              title="Remove all highlights on this passage"
            >
              <Eraser className="w-3.5 h-3.5" />
              Clear ({currentHighlightsCount})
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              showNotes
                ? 'bg-sky-500 text-white border-sky-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5" />
            Notes
            {(notesByPassage[currentPassageKey] || '').trim().length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-300" />
            )}
          </button>

          {/* Timer with Official BC Hide Toggle */}
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5">
            <Clock
              className={`w-4 h-4 ${
                timeLeftSeconds < 300 ? 'text-red-400 animate-pulse' : 'text-teal-300'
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

      {/* Passage Tabs Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {activePassages.map((p, idx) => {
            const qs = p.questions || [];
            const firstQ = qs[0]?.questionNumber ?? 1;
            const lastQ = qs[qs.length - 1]?.questionNumber ?? firstQ;
            const answeredInPassage = qs.filter(
              (q) => answers[q.id] && answers[q.id].trim() !== ''
            ).length;
            const isSelected = idx === activePassageIdx;

            return (
              <button
                key={p.id || idx}
                type="button"
                onClick={() => setActivePassageIdx(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#0b2860] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>
                  Passage {p.passageNumber || idx + 1} (Q{firstQ}–{lastQ})
                </span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {answeredInPassage}/{qs.length}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-medium text-slate-500 px-2">
          Tip: Drag over passage text to highlight key evidence. Click any highlight to clear it.
        </span>
      </div>

      {/* Optional Candidate Scratchpad Drawer */}
      {showNotes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs animate-in fade-in">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <StickyNote className="w-4 h-4 text-amber-600" />
              Candidate Scratchpad — Passage {currentPassageKey} (Not graded)
            </div>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="p-1 rounded-lg hover:bg-amber-100 text-amber-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={notesByPassage[currentPassageKey] || ''}
            onChange={(e) =>
              setNotesByPassage((prev) => ({
                ...prev,
                [currentPassageKey]: e.target.value,
              }))
            }
            spellCheck={false}
            placeholder="Jot down keywords, paragraph summaries, or candidate deductions for this passage..."
            className="w-full h-24 rounded-xl border border-amber-300 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
      )}

      {/* Authentic Computer-Delivered Split Screen: Independent Scroll Panes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* LEFT PANE: Reading Passage */}
        <div
          ref={passageScrollRef}
          onMouseUp={() => applySelectionHighlight(false)}
          className="reading-passage-pane bg-white border-2 border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs h-[calc(100vh-280px)] min-h-[520px] max-h-[780px] overflow-y-auto"
        >
          <div className="border-b border-slate-200 pb-4 mb-5">
            <span className="inline-block text-[10px] font-black uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded mb-2">
              Reading Passage {currentPassageKey}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0b2860] leading-snug">
              {currentPassage.title}
            </h3>
            {currentPassage.introduction && (
              <p className="text-sm italic text-slate-600 mt-2">{currentPassage.introduction}</p>
            )}
          </div>

          <div
            className={`space-y-4 text-slate-800 leading-relaxed text-[15px] ${
              isHighlighterActive ? 'selection:bg-yellow-200' : ''
            }`}
          >
            {paragraphs.map((para, pIdx) => (
              <p
                key={pIdx}
                data-para-idx={pIdx}
                className="whitespace-pre-line font-serif sm:font-sans"
              >
                {renderHighlightedParagraph(para, pIdx)}
              </p>
            ))}
          </div>
        </div>

        {/* RIGHT PANE: Questions */}
        <div
          ref={questionScrollRef}
          className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs h-[calc(100vh-280px)] min-h-[520px] max-h-[780px] overflow-y-auto space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 sticky top-0 bg-slate-50 z-10">
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-[#0b2860]">
                Questions {(currentPassage.questions || [])[0]?.questionNumber || 1} –{' '}
                {(currentPassage.questions || [])[(currentPassage.questions || []).length - 1]
                  ?.questionNumber || ''}
              </h4>
              <p className="text-xs text-slate-500">
                Read the instructions carefully. Type exact words/numbers from the passage or choose an option.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {(currentPassage.questions || []).map((q) => {
              const currentAns = answers[q.id] || '';
              const isFlagged = Boolean(flaggedIds[q.id]);
              const isAnswered = currentAns.trim() !== '';

              return (
                <div
                  key={q.id}
                  id={`rq-${q.questionNumber}`}
                  className={`bg-white rounded-xl p-4 border transition-all ${
                    isFlagged
                      ? 'border-amber-400 ring-2 ring-amber-200'
                      : isAnswered
                      ? 'border-teal-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`shrink-0 w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center ${
                          isFlagged
                            ? 'bg-amber-500 text-white'
                            : isAnswered
                            ? 'bg-[#0b2860] text-white'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {q.questionNumber}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 leading-snug pt-0.5">
                        {q.prompt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFlagQuestion(q.id)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        isFlagged
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                      }`}
                      title="Flag question for review"
                    >
                      <Flag className="w-3 h-3" />
                      {isFlagged ? 'Flagged' : 'Review'}
                    </button>
                  </div>

                  {/* Render by question type */}
                  {q.options && q.options.length > 0 ? (
                    <div className="space-y-1.5 pl-9">
                      {q.options.map((opt) => {
                        const selected = currentAns === opt;
                        return (
                          <label
                            key={opt}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition-all ${
                              selected
                                ? 'bg-[#0b2860]/5 border-[#0b2860] text-[#0b2860] font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() => onAnswerChange(q.id, opt)}
                              className="accent-[#0b2860]"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : q.type === 'tfng' ||
                    q.type === 'true_false_ng' ||
                    q.type === 'ynng' ||
                    q.type === 'yes_no_ng' ? (
                    <div className="flex flex-wrap gap-2 pl-9">
                      {(q.type === 'ynng' || q.type === 'yes_no_ng'
                        ? ['YES', 'NO', 'NOT GIVEN']
                        : ['TRUE', 'FALSE', 'NOT GIVEN']
                      ).map((opt) => {
                        const selected = currentAns.toUpperCase() === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onAnswerChange(q.id, opt)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-all ${
                              selected
                                ? 'bg-[#0b2860] text-white border-[#0b2860] shadow-xs'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="pl-9">
                      <input
                        type="text"
                        value={currentAns}
                        onChange={(e) => onAnswerChange(q.id, e.target.value)}
                        spellCheck={false}
                        autoComplete="off"
                        placeholder="Type your answer..."
                        className="w-full sm:max-w-sm px-3.5 py-2 rounded-lg border-2 border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0b2860]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Persistent British Council Bottom Question Palette & Section Navigation */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-lg border border-slate-700 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-teal-500 inline-block" /> Answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Flagged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-700 border border-slate-500 inline-block" />{' '}
              Unanswered
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activePassageIdx < activePassages.length - 1 && (
              <button
                type="button"
                onClick={() => setActivePassageIdx((prev) => prev + 1)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white"
              >
                Next Passage →
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowConfirmSubmit(true)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#df5647] hover:bg-[#c84638] text-xs sm:text-sm font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Complete Reading &amp; Go to Writing
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-800">
          {allQuestionsFlat.map(({ passageIdx, question }) => {
            const ans = answers[question.id];
            const isAnswered = Boolean(ans && ans.trim() !== '');
            const isFlagged = Boolean(flaggedIds[question.id]);
            const isCurrentPassage = passageIdx === activePassageIdx;

            return (
              <button
                key={question.id}
                type="button"
                onClick={() => handleJumpToQuestion(passageIdx, question.questionNumber)}
                className={`w-7 h-7 rounded-md text-[11px] font-black transition-all flex items-center justify-center cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-200'
                    : isAnswered
                    ? 'bg-teal-500 text-white'
                    : isCurrentPassage
                    ? 'bg-slate-700 text-white border border-slate-500 hover:bg-slate-600'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white'
                }`}
                title={`Passage ${passageIdx + 1} • Question ${question.questionNumber}`}
              >
                {question.questionNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── PRE-MODULE INSTRUCTION MANUAL MODAL ── */}
      {showPreModuleManual && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Reading Module Instructions</h3>
                  <p className="text-xs text-slate-500">Official Computer-Delivered Format (60 Minutes)</p>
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

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-teal-700 uppercase">Total Passages</div>
                <div className="text-sm font-black text-slate-800 mt-0.5">3 Texts</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Academic/General</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-teal-700 uppercase">Questions</div>
                <div className="text-sm font-black text-slate-800 mt-0.5">40 Items</div>
                <div className="text-[10px] text-slate-500 mt-0.5">1 mark each</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-teal-700 uppercase">Total Time</div>
                <div className="text-sm font-black text-slate-800 mt-0.5">60 Mins</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Strict countdown</div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                Key Navigation &amp; Tool Features:
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-[11px] text-slate-600">
                <li><strong>Split Screen:</strong> Passage on left, interactive questions on right with independent smooth scrolling.</li>
                <li><strong>Text Highlighter:</strong> Select any text in the reading passage to highlight keywords in yellow or click clear.</li>
                <li><strong>Review Flags:</strong> Click the flag icon next to any question you want to review before finishing.</li>
                <li><strong>Bottom Palette:</strong> Teal boxes indicate answered questions; dark boxes indicate unanswered ones. Click any number to jump instantly.</li>
                <li><strong className="text-red-700">Strict One-Way Rule:</strong> Once you click &quot;Complete Reading &amp; Go to Writing&quot;, this module is locked and cannot be reopened.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setShowPreModuleManual(false)}
              className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
            >
              I Understand — Start Reading Section
            </button>
          </div>
        </div>
      )}

      {/* ── CONFIRMATION MODAL BEFORE SEALING READING ── */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Finish Reading Module?</h3>
              <p className="text-xs text-slate-500">
                You have answered{' '}
                <span className="font-bold text-teal-700">
                  {allQuestionsFlat.filter(({ question }) => Boolean(answers[question.id]?.trim())).length}
                </span>{' '}
                out of <span className="font-bold text-slate-900">{allQuestionsFlat.length}</span> questions.
              </p>
            </div>

            {allQuestionsFlat.some(({ question }) => !answers[question.id]?.trim()) && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
                <Flag className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  You still have unanswered questions. IELTS does not penalize incorrect guesses, so consider answering all questions!
                </span>
              </div>
            )}

            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs">
              <span className="font-bold">Strict Exam Policy:</span> The test is one-way. Once you confirm, Reading will be sealed and you cannot return to it.
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Review Questions
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmSubmit(false);
                  onComplete();
                }}
                className="flex-1 py-2.5 bg-[#df5647] hover:bg-[#c84638] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
              >
                Proceed to Writing →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
