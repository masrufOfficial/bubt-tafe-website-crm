"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { crmStore } from "../lib/store";
import { syncService } from "../lib/syncService";
import {
  Sparkles,
  Send,
  X,
  Languages,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
} from "lucide-react";

interface CounselorMessage {
  id: string;
  sender: "USER" | "AI";
  text: string;
  timestamp: string;
  lang?: "EN" | "BN";
  source?: "gemini" | "local_fallback";
  model?: string;
}

// Google Gemini 4-Point Star SVG Icon
function GeminiSparkle({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
        fill="url(#gemini-gradient)"
      />
      <defs>
        <linearGradient id="gemini-gradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1a73e8" />
          <stop offset="0.5" stopColor="#8ab4f8" />
          <stop offset="1" stopColor="#9334e6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function StudentCounselorWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<CounselorMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a warm, natural greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "msg-init",
          sender: "AI",
          text:
            "Hi there! 👋 Welcome to **BUBT TAFE Training Center**.\n\nI can help you with course details, fees, the **British Council IELTS partnership**, or claiming your **10% BUBT student fee waiver**.\n\nFeel free to ask your questions in **English** or **বাংলা**!",
          timestamp: "Just now",
        },
      ]);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isThinking]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSend = async (userPromptText?: string) => {
    const textToSend = userPromptText || query.trim();
    if (!textToSend || isThinking) return;

    const userMsg: CounselorMessage = {
      id: "u-" + Date.now(),
      sender: "USER",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!userPromptText) setQuery("");
    setIsThinking(true);

    // Realtime Cloud Log (Supabase)
    syncService.logChatMessageToCloud("COUNSELOR", "USER", textToSend, "EN");

    try {
      const res = await fetch("/api/ai/counselor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: textToSend,
          history: messages.slice(-6),
          lang: "AUTO", // Automatically detects whether user typed English or Bengali
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: CounselorMessage = {
          id: "ai-" + Date.now(),
          sender: "AI",
          text: data.reply || "I am here to guide you. Feel free to ask about courses, fees, or how to apply!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          lang: data.lang,
          source: data.source,
          model: data.model,
        };
        setMessages((prev) => [...prev, aiMsg]);
        syncService.logChatMessageToCloud("COUNSELOR", "AI", aiMsg.text, aiMsg.lang || "EN");
      } else {
        throw new Error("Failed response");
      }
    } catch {
      const fallbackText =
        "Our admissions counselors are readily available to assist you! You can submit an application directly at [/apply](/apply) or call our hotline at **+8801935734566**.";
      setMessages((prev) => [
        ...prev,
        {
          id: "ai-" + Date.now(),
          sender: "AI",
          text: fallbackText,
          timestamp: "Just now",
          source: "local_fallback",
        },
      ]);
      syncService.logChatMessageToCloud("COUNSELOR", "AI", fallbackText, "EN");
    } finally {
      setIsThinking(false);
    }
  };

  const starterChips = [
    { label: "💰 Course Fees & 10% Waiver", prompt: "How much are the course fees and how do I get the 10% BUBT student waiver?" },
    { label: "🇬🇧 British Council IELTS", prompt: "Tell me about the British Council IELTS course and Saturday mock test facilities." },
    { label: "💻 Full Stack Web Dev", prompt: "What skills are taught in Full Stack Web Development and what is the schedule?" },
    { label: "📍 Mirpur-2 Campus & Apply", prompt: "Where is the Mirpur-2 campus located and how do I enroll online?" },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {/* 1. ROUNDED FLOATING AI COUNSELOR BUTTON */}
      {!isOpen && (
        <div className="relative group flex items-center justify-end">
          {/* Hover Tooltip */}
          <div className="absolute right-full mr-3.5 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 text-white text-xs font-semibold shadow-2xl backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none translate-x-2 group-hover:translate-x-0 whitespace-nowrap border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Ask BUBT AI Counselor</span>
            <span className="text-[10px] text-slate-300 font-normal pl-1.5 border-l border-slate-700">
              English • বাংলা
            </span>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center bg-white hover:bg-slate-50 text-slate-900 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-slate-200/90"
            aria-label="Ask BUBT AI Counselor"
          >
            {/* Subtle multi-color Gemini glow ring */}
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-500/25 via-indigo-500/25 to-purple-500/25 blur-sm opacity-80 group-hover:opacity-100 transition-opacity animate-pulse" />

            <div className="relative flex items-center justify-center w-full h-full">
              {/* Google Gemini AI Sparkle */}
              <div className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300">
                <GeminiSparkle className="w-full h-full drop-shadow-sm" />
              </div>

              {/* Glowing "AI" Badge */}
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md border-2 border-white uppercase tracking-wider">
                AI
              </span>
            </div>
          </button>
        </div>
      )}

      {/* 2. GEMINI-STYLE CHAT WINDOW */}
      {isOpen && (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-[94vw] sm:w-[420px] h-[610px] max-h-[86vh] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Gemini Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                <GeminiSparkle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm text-slate-900 tracking-tight">
                    BUBT TAFE Counselor
                  </h3>
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded-md">
                    Gemini
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal">
                  Ask in English or বাংলা
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMessages([])}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Gemini Suggestion Chips */}
          <div className="bg-[#f8fafd] border-b border-slate-100 px-4 py-2.5 overflow-x-auto flex items-center gap-2 no-scrollbar">
            {starterChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(chip.prompt)}
                disabled={isThinking}
                className="px-3 py-1.5 bg-white hover:bg-blue-50/80 border border-slate-200/80 text-slate-700 hover:text-blue-700 text-[11px] font-semibold rounded-full whitespace-nowrap shadow-2xs transition-all flex-shrink-0"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-white text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === "USER" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "AI" && (
                  <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <GeminiSparkle className="w-4 h-4" />
                  </div>
                )}

                <div className="max-w-[85%] space-y-1">
                  <div
                    className={`rounded-2xl p-3.5 leading-relaxed text-[12px] sm:text-[13px] ${
                      msg.sender === "USER"
                        ? "bg-[#e9eef6] text-slate-900 rounded-br-xs font-medium ml-auto"
                        : "bg-white text-slate-800 border border-slate-100 shadow-2xs rounded-bl-xs"
                    }`}
                  >
                    <div className="whitespace-pre-line break-words space-y-2">
                      {msg.text.split("\n\n").map((para, pIdx) => {
                        // Check if paragraph is markdown bullet list
                        if (para.includes("- ")) {
                          const lines = para.split("\n");
                          return (
                            <div key={pIdx} className="space-y-1.5 my-1">
                              {lines.map((line, lIdx) => {
                                if (line.startsWith("- ")) {
                                  return (
                                    <div key={lIdx} className="flex items-start gap-1.5 pl-1">
                                      <span className="text-blue-500 font-bold mt-0.5">•</span>
                                      <span>
                                        {line.replace("- ", "").split("**").map((chunk, cIdx) =>
                                          cIdx % 2 === 1 ? <strong key={cIdx} className="font-bold text-slate-900">{chunk}</strong> : chunk
                                        )}
                                      </span>
                                    </div>
                                  );
                                }
                                return <p key={lIdx}>{line}</p>;
                              })}
                            </div>
                          );
                        }

                        // Regular paragraph with bolding and link replacement
                        return (
                          <p key={pIdx} className="leading-relaxed">
                            {para.split("**").map((chunk, cIdx) =>
                              cIdx % 2 === 1 ? (
                                <strong key={cIdx} className="font-bold text-slate-900">
                                  {chunk}
                                </strong>
                              ) : (
                                chunk.split("[/apply](/apply)").map((sub, sIdx) =>
                                  sIdx === 0 ? (
                                    sub
                                  ) : (
                                    <React.Fragment key={sIdx}>
                                      <Link
                                        href="/apply"
                                        className="inline-flex items-center gap-0.5 text-blue-600 hover:text-blue-800 font-bold underline px-1"
                                      >
                                        <span>Apply Online</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </Link>
                                      {sub}
                                    </React.Fragment>
                                  )
                                )
                              )
                            )}
                          </p>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Action Bar */}
                  {msg.sender === "AI" && (
                    <div className="flex items-center gap-2 pl-1 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <span className="text-[10px] text-slate-300">•</span>
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                      <span className="text-[10px] text-slate-300">•</span>
                      <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-blue-600" />
                        <span>Google Gemini</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Gemini Shimmer Thinking State */}
            {isThinking && (
              <div className="flex gap-3 items-center p-2">
                <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 animate-pulse">
                  <GeminiSparkle className="w-4 h-4 animate-spin" />
                </div>
                <div className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="pl-1 text-slate-500 text-[11px]">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Apply Banner */}
          <div className="px-4 py-2 bg-[#f8fafd] border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>10% BUBT Student Waiver Available</span>
            </span>

            <Link
              href="/apply"
              onClick={() => setIsOpen(false)}
              className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
            >
              <span>Apply Online</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Gemini-Style Pill Input Bar */}
          <div className="p-3 bg-white border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="bg-[#f0f4f9] focus-within:bg-white rounded-3xl p-1.5 pl-4 pr-1.5 flex items-center gap-2 border border-slate-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-2xs"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about courses, fees, waiver in English or বাংলা..."
                className="flex-1 bg-transparent text-slate-900 text-[12px] sm:text-[13px] focus:outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={!query.trim() || isThinking}
                className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition-all flex-shrink-0 shadow-xs"
                aria-label="Send"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
