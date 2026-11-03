"use client";

import React, { useState, useEffect, useRef } from "react";
import { crmStore } from "../lib/store";
import { syncService } from "../lib/syncService";
import { formatBDT } from "../lib/utils";
import {
  X,
  Send,
  BarChart3,
  TrendingUp,
  Mail,
  Zap,
  CheckCircle2,
  BrainCircuit,
  Megaphone,
  PenTool,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Minus,
  Maximize2,
  Minimize2,
  Languages,
} from "lucide-react";

interface AiCopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  sender: "USER" | "AI";
  text: string;
  timestamp: string;
  source?: "gemini" | "heuristic";
  lang?: "EN" | "BN";
}

// Google Gemini Sparkle Icon
function GeminiSparkle({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
        fill="url(#gemini-modal-gradient)"
      />
      <defs>
        <linearGradient id="gemini-modal-gradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1a73e8" />
          <stop offset="0.5" stopColor="#8ab4f8" />
          <stop offset="1" stopColor="#9334e6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function AiCopilotModal({ isOpen, onClose }: AiCopilotModalProps) {
  const [inputQuery, setInputQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [lang, setLang] = useState<"BN" | "EN">(crmStore.currentLanguage || "BN");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLang(crmStore.currentLanguage);
    const unsub = crmStore.subscribe(() => {
      setLang(crmStore.currentLanguage);
    });

    if (messages.length === 0) {
      setMessages([
        {
          id: "m-welcome",
          sender: "AI",
          text:
            "Welcome to **Gemini Strategic Analyst & Executive AI Copilot**.\n\n⚡ **Live Supabase Database Connected**: I have real-time access to all your PostgreSQL records (courses, student admissions pipeline, financial receipts & dues, certificates, intern work logs, staff tasks, and website inquiries).\n\nYou can ask me for deep audits, individual student or course lookups, revenue growth roadmaps, or marketing campaigns in **English** or **বাংলা**!",
          timestamp: "Just now",
        },
      ]);
    }
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isAnalyzing, isMinimized]);

  if (!isOpen) return null;

  if (isMinimized) {
    return (
      <aside
        aria-label="Minimized AI Assistant"
        className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200"
      >
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-blue-200 p-3 flex items-center gap-3 hover:shadow-blue-500/15 transition-all group">
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
            title="Restore Gemini Strategic Analyst"
          >
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <GeminiSparkle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xs text-slate-900">
                  Gemini Strategic Analyst
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-[11px] text-slate-400">
                {isAnalyzing ? "Analyzing CRM data..." : "Active session • Click to expand"}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="Expand window"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                setIsFullScreen(false);
                onClose();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    );
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getMetricsSnapshot = () => {
    const totalRevenue = crmStore.invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const totalDue = crmStore.invoices.reduce((sum, inv) => sum + inv.dueAmount, 0);
    const totalTasks = crmStore.tasks.length;
    const doneTasks = crmStore.tasks.filter((t) => t.status === "COMPLETED").length;
    const pendingTasks = crmStore.tasks.filter((t) => t.status !== "COMPLETED").length;
    const totalAttendance = crmStore.attendance.length;
    const onTimeAttendance = crmStore.attendance.filter((a) => a.status === "PRESENT").length;
    const attendanceRate = totalAttendance ? Math.round((onTimeAttendance / totalAttendance) * 100) : 100;
    const totalApps = crmStore.applications.length;
    const admitted = crmStore.applications.filter((a) => a.status === "ADMITTED").length;
    const pendingApps = crmStore.applications.filter((a) => a.status === "PENDING").length;
    const rejectedApps = crmStore.applications.filter((a) => a.status === "REJECTED").length;

    const courses = crmStore.courses.map((c) => ({
      title: c.title,
      code: c.code,
      fee: c.fees,
      seats: c.seats,
      enrolled: c.enrolledCount,
      occupancy: Math.round((c.enrolledCount / c.seats) * 100),
    }));

    const applicationsList = crmStore.applications.map((a) => ({
      name: a.fullName,
      email: a.email,
      phone: a.phone,
      course: a.courseName,
      fee: a.courseFee,
      status: a.status,
      appliedAt: a.appliedAt,
    }));

    const invoicesList = crmStore.invoices.map((inv) => ({
      invoiceNo: inv.invoiceNumber,
      studentName: inv.studentName,
      course: inv.courseName,
      paid: inv.paidAmount,
      due: inv.dueAmount,
      method: inv.paymentMethod,
      status: inv.status,
    }));

    const tasksList = crmStore.tasks.map((t) => ({
      title: t.title,
      assignee: t.assignedToName,
      priority: t.priority,
      status: t.status,
      dueDate: t.dueDate,
    }));

    const internsList = crmStore.users
      .filter((u) => u.role === "INTERN")
      .map((u) => ({
        name: u.name,
        email: u.email,
        dept: u.department,
        phone: u.phone,
      }));

    const certificatesList = crmStore.certificates.slice(0, 50).map((c) => ({
      certId: c.certificateId,
      name: c.studentName,
      course: c.courseName,
      status: c.status,
      isIntern: c.isIntern,
      position: c.position,
      contribution: c.contribution,
    }));

    const workLogsList = crmStore.workLogs.slice(0, 30).map((w) => ({
      internId: w.internId,
      date: w.date,
      tasks: w.tasksCompleted,
      progress: w.progressPercentage,
      hours: w.timeSpentHours,
      status: w.status,
      feedback: w.adminFeedback,
    }));

    return {
      totalRevenue,
      totalDue,
      totalApplications: totalApps,
      admittedStudents: admitted,
      pendingApplications: pendingApps,
      rejectedApplications: rejectedApps,
      conversionRate: totalApps ? Math.round((admitted / totalApps) * 100) : 0,
      activeCoursesCount: crmStore.courses.filter((c) => c.isActive).length,
      courses,
      applicationsList,
      invoicesList,
      tasksList,
      internsList,
      certificatesList,
      workLogsList,
      totalCertificates: crmStore.certificates.length,
      totalWorkLogs: crmStore.workLogs.length,
      totalInterns: crmStore.users.filter((u) => u.role === "INTERN").length,
      totalTasks,
      completedTasks: doneTasks,
      pendingTasks,
      attendanceRate,
    };
  };

  const executeAnalysis = async (
    promptQuery: string,
    type: "MARKETING" | "GROWTH" | "INTERNS" | "COURSES" | "EMAIL" | "CONTENT" | "EXECUTIVE" | "CUSTOM"
  ) => {
    setIsAnalyzing(true);
    const metrics = getMetricsSnapshot();

    // Realtime Cloud Log (Supabase)
    syncService.logChatMessageToCloud("ANALYST", "USER", promptQuery, lang);

    try {
      const res = await fetch("/api/ai/analyst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: promptQuery,
          metrics,
          type,
          lang, // Uses active CRM language preference
          history: messages.slice(-5),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: "m-" + Date.now(),
              sender: "AI",
              text: data.reply,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              source: data.source === "gemini" ? "gemini" : "heuristic",
              lang: data.lang,
            },
          ]);
          syncService.logChatMessageToCloud("ANALYST", "AI", data.reply, data.lang || "EN");
          setIsAnalyzing(false);
          return;
        }
      }
    } catch (err) {
      console.warn("API Analyst call failed", err);
    }

    // Graceful fallback message
    const fallbackText = `### 📊 Live CRM Performance Audit:
- **Tuition Collections**: Current verified revenue is **৳${metrics.totalRevenue.toLocaleString()}** with **৳${metrics.totalDue.toLocaleString()}** in receivables.
- **Conversion Pipeline**: Out of **${metrics.totalApplications}** student leads, **${metrics.admittedStudents}** are officially admitted (**${metrics.conversionRate}%** conversion rate), while **${metrics.pendingApplications}** leads are awaiting counseling follow-up.
- **Course Utilization**: Highest demand is in British Council IELTS and Full Stack Web Engineering. Recommend scheduling additional sessions to avoid bottlenecks.`;

    setMessages((prev) => [
      ...prev,
      {
        id: "m-" + Date.now(),
        sender: "AI",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: "heuristic",
      },
    ]);
    syncService.logChatMessageToCloud("ANALYST", "AI", fallbackText, "EN");
    setIsAnalyzing(false);
  };

  const handleActionClick = (actionQuery: string, actionType: any) => {
    if (isAnalyzing) return;
    const userMsg: Message = {
      id: "m-" + Date.now(),
      sender: "USER",
      text: actionQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    executeAnalysis(actionQuery, actionType);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || isAnalyzing) return;

    const userText = inputQuery.trim();
    const userMsg: Message = {
      id: "m-" + Date.now(),
      sender: "USER",
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    executeAnalysis(userText, "CUSTOM");
  };

  const starterActions = [
    {
      title: "Social Media & Ad Copy",
      desc: "Generate high-converting Facebook/Instagram captions & hooks",
      icon: PenTool,
      color: "text-pink-600 bg-pink-50",
      query: "Generate 2 high-converting social media ad copies (Facebook & Instagram) with hooks for our BUBT TAFE courses.",
      type: "CONTENT" as const,
    },
    {
      title: "Marketing & Lead Acquisition",
      desc: "Meta ads budget, targeted audience & CPL projections",
      icon: Megaphone,
      color: "text-blue-600 bg-blue-50",
      query: "Analyze our student acquisition funnel and give me a high-ROI digital marketing campaign plan with ad budgets and audience targeting.",
      type: "MARKETING" as const,
    },
    {
      title: "Growth & Revenue Engine",
      desc: "Batch scaling, overflow scheduling & pricing models",
      icon: TrendingUp,
      color: "text-emerald-600 bg-emerald-50",
      query: "Analyze our course capacity, weekend schedules, and suggest revenue expansion models for BUBT TAFE.",
      type: "GROWTH" as const,
    },
    {
      title: "Executive Audit Summary",
      desc: "High-level briefing summarizing all CRM metrics",
      icon: BrainCircuit,
      color: "text-indigo-600 bg-indigo-50",
      query: "Perform an executive leadership briefing summarizing all key CRM metrics and operational health.",
      type: "EXECUTIVE" as const,
    },
  ];

  return (
    <div
      className={
        isFullScreen
          ? "fixed inset-0 z-50 bg-white flex flex-col font-sans animate-in fade-in"
          : "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in font-sans"
      }
    >
      <div
        className={
          isFullScreen
            ? "bg-white w-full h-full flex flex-col overflow-hidden"
            : "bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-4xl overflow-hidden flex flex-col h-[88vh]"
        }
      >
        {/* Gemini-Style Header */}
        <div className="px-6 py-3.5 border-b border-slate-100 bg-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center">
              <GeminiSparkle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
                  Gemini Strategic Analyst
                </h3>
                <span className="text-[10px] uppercase font-extrabold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  Google Gemini
                </span>
                <span className="hidden sm:inline-flex text-[10px] uppercase font-extrabold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Supabase Live DB
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Connected to Live Database • Historical & Real-Time Data Analysis • English & বাংলা
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => {
                crmStore.toggleLanguage();
                setLang(crmStore.currentLanguage);
              }}
              className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 flex items-center gap-1 transition-colors font-bangla shrink-0 shadow-2xs"
              title={lang === "BN" ? "Switch to English" : "বাংলা ভাষায় দেখুন"}
            >
              <Languages className="w-3.5 h-3.5 text-bubt-blue shrink-0" />
              <span>{lang === "BN" ? "English" : "বাংলা"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMessages([])}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Reset session"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Minimize"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullScreen((prev) => !prev)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
            >
              {isFullScreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsFullScreen(false);
                setIsMinimized(false);
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
              aria-label="Close"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Gemini Action Cards Carousel */}
        <div className="bg-[#f8fafd] border-b border-slate-100 p-4 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-max">
            {starterActions.map((action, idx) => {
              const Icon = action.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleActionClick(action.query, action.type)}
                  disabled={isAnalyzing}
                  className="w-56 p-3.5 rounded-2xl bg-white hover:bg-blue-50/60 border border-slate-200/80 hover:border-blue-300 text-left transition-all shadow-2xs hover:shadow-xs group flex-shrink-0"
                >
                  <div className={`w-7 h-7 rounded-xl flex items-center justify-center mb-2 ${action.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition-colors">
                    {action.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                    {action.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Stream Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5 bg-white text-xs">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3.5 ${msg.sender === "USER" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "AI" && (
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <GeminiSparkle className="w-5 h-5" />
                </div>
              )}

              <div className="max-w-[85%] space-y-1.5">
                <div
                  className={`rounded-2xl p-4 leading-relaxed text-[13px] ${
                    msg.sender === "USER"
                      ? "bg-[#e9eef6] text-slate-900 rounded-br-xs font-medium ml-auto"
                      : "bg-white text-slate-800 border border-slate-100 shadow-2xs rounded-bl-xs"
                  }`}
                >
                  <div className="whitespace-pre-line space-y-2">
                    {msg.text.split("\n\n").map((para, pIdx) => {
                      if (para.startsWith("### ")) {
                        return (
                          <h4 key={pIdx} className="text-sm font-black text-slate-900 pt-1 pb-0.5">
                            {para.replace("### ", "")}
                          </h4>
                        );
                      }
                      if (para.includes("- ")) {
                        const lines = para.split("\n");
                        return (
                          <div key={pIdx} className="space-y-1.5 my-1.5 pl-1">
                            {lines.map((line, lIdx) => {
                              if (line.startsWith("- ")) {
                                return (
                                  <div key={lIdx} className="flex items-start gap-2">
                                    <span className="text-blue-600 font-bold mt-0.5">•</span>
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
                      return (
                        <p key={pIdx} className="leading-relaxed">
                          {para.split("**").map((chunk, cIdx) =>
                            cIdx % 2 === 1 ? <strong key={cIdx} className="font-bold text-slate-900">{chunk}</strong> : chunk
                          )}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* AI Footer Actions */}
                {msg.sender === "AI" && (
                  <div className="flex items-center gap-3 pl-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.text, msg.id)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600 font-semibold">Copied to clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy content</span>
                        </>
                      )}
                    </button>
                    <span className="text-slate-300">•</span>
                    <span className="text-[11px] text-slate-400">{msg.timestamp}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-600" />
                      <span>Google Gemini</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Gemini Analyzing State */}
          {isAnalyzing && (
            <div className="flex gap-3.5 items-center p-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 animate-pulse">
                <GeminiSparkle className="w-5 h-5 animate-spin" />
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:0.4s]" />
                <span className="pl-1 text-slate-600 text-xs">
                  Gemini is analyzing live CRM database and generating strategic advice...
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Gemini Pill Input Bar */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form
            onSubmit={handleSendMessage}
            className="bg-[#f0f4f9] focus-within:bg-white rounded-3xl p-2 pl-5 pr-2 flex items-center gap-2 border border-slate-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all shadow-2xs"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask Gemini to generate ad copy, analyze revenue, or suggest growth strategies in English or বাংলা..."
              className="flex-1 bg-transparent text-slate-900 text-xs sm:text-sm focus:outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isAnalyzing}
              className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition-all flex-shrink-0 shadow-xs"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
