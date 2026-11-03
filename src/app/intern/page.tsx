"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import LeaveModal from "../../components/LeaveModal";
import { crmStore } from "../../lib/store";
import { syncService } from "../../lib/syncService";
import { User, InternTask, AttendanceRecord, LeaveRequest, WorkLog } from "../../lib/types";
import { formatDate, formatDateTime } from "../../lib/utils";
import {
  UserCheck,
  CheckSquare,
  Clock,
  Calendar,
  FileText,
  Award,
  Plus,
  CheckCircle2,
  AlertCircle,
  Play,
  Square,
  Send,
  Sparkles,
  Briefcase,
  ExternalLink,
  Settings,
  Camera,
  Upload,
  Trash2,
  Save,
  User as UserIcon,
  Shield,
  Image as ImageIcon,
  MessageSquare,
  Check,
} from "lucide-react";

// Client-side lightweight canvas image compression for instant high-res avatar data URL
const compressImage = (file: File, maxWidth = 300, maxHeight = 300): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export default function InternWorkspacePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"TASKS" | "ATTENDANCE" | "WORKLOG" | "LEAVE" | "PERFORMANCE" | "SETTINGS">("TASKS");
  const [mobileTaskFilter, setMobileTaskFilter] = useState<"ALL" | "TODO" | "IN_PROGRESS" | "COMPLETED">("ALL");

  // State
  const [tasks, setTasks] = useState<InternTask[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [workLogs, setWorkLogs] = useState<WorkLog[]>([]);

  // Settings State
  const [settingName, setSettingName] = useState("");
  const [settingPhone, setSettingPhone] = useState("");
  const [settingDepartment, setSettingDepartment] = useState("");
  const [settingAvatar, setSettingAvatar] = useState("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Work Log form
  const [logTasks, setLogTasks] = useState("");
  const [logProgress, setLogProgress] = useState(85);
  const [logBlockers, setLogBlockers] = useState("");
  const [logHours, setLogHours] = useState(7.5);

  // Modals & alerts
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [lang, setLang] = useState<"BN" | "EN">("BN");

  const loadData = () => {
    setLang(crmStore.currentLanguage);
    let user = crmStore.currentUser;
    if (!user && typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("bubt_tafe_crm_current_user");
        if (stored) {
          user = JSON.parse(stored);
          if (user) {
            crmStore.setCurrentUser(user);
          }
        }
      } catch (e) {
        console.error("Failed to rehydrate intern user session:", e);
      }
    }

    if (!user) {
      router.push("/login");
      return;
    }
    setCurrentUser(user);

    if (user) {
      const isIntern = user.role === "INTERN";
      const internTasks = isIntern
        ? crmStore.tasks.filter(
            (t) =>
              t.assignedToId === user.id ||
              (t.assignedToName && t.assignedToName.toLowerCase() === user.name.toLowerCase())
          )
        : crmStore.tasks;
      setTasks(internTasks);
      setAttendance(isIntern ? crmStore.attendance.filter((a) => a.internId === user.id) : crmStore.attendance);
      setLeaves(isIntern ? crmStore.leaves.filter((l) => l.internId === user.id) : crmStore.leaves);
      setWorkLogs(isIntern ? crmStore.workLogs.filter((w) => w.internId === user.id) : crmStore.workLogs);

      // Initialize Settings form
      setSettingName(user.name || "");
      setSettingPhone(user.phone || "");
      setSettingDepartment(user.department || "Creative Media & Graphics");
      setSettingAvatar(user.avatar || "/logo.png");
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImage(file, 300, 300);
      setSettingAvatar(compressedDataUrl);
      setSuccessBanner("Photo loaded! Click 'Save All Changes' below to apply.");
      setTimeout(() => setSuccessBanner(null), 3500);
    } catch (err) {
      console.error("Avatar error:", err);
      setSuccessBanner("Error processing image file. Please try another.");
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSavingSettings(true);
    const updated = crmStore.updateUser({
      id: currentUser.id,
      name: settingName || currentUser.name,
      phone: settingPhone,
      department: settingDepartment,
      avatar: settingAvatar || "/logo.png",
    });

    if (updated) {
      setCurrentUser(updated);
      setSuccessBanner("Profile and avatar image updated successfully! Synced across all panels.");
      setTimeout(() => setSuccessBanner(null), 4000);
    }
    setIsSavingSettings(false);
  };

  useEffect(() => {
    loadData();
    const unsub = crmStore.subscribe(loadData);
    const cleanupRealtime = syncService.initRealtimeListeners();
    return () => {
      unsub();
      if (cleanupRealtime) cleanupRealtime();
    };
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayAttendance = currentUser
    ? attendance.find((a) => a.internId === currentUser.id && a.date === todayStr)
    : null;

  const handlePunch = (action: "CHECK_IN" | "CHECK_OUT") => {
    if (!currentUser) return;
    const rec = crmStore.punchAttendance(currentUser.id, action);
    if (rec) {
      setSuccessBanner(
        action === "CHECK_IN"
          ? `Punch In Recorded at ${rec.checkInTime}! Have a productive day at BUBT TAFE.`
          : `Punch Out Recorded at ${rec.checkOutTime}! Shift summary updated.`
      );
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  };

  const handleSubmitWorkLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !logTasks.trim()) return;

    crmStore.submitWorkLog({
      internId: currentUser.id,
      internName: currentUser.name,
      date: todayStr,
      tasksCompleted: logTasks,
      progressPercentage: logProgress,
      blockers: logBlockers || undefined,
      timeSpentHours: logHours,
    });

    setLogTasks("");
    setLogBlockers("");
    setSuccessBanner("Daily Work Log submitted successfully for Admin review!");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleTaskStatusChange = (taskId: string, newStatus: any) => {
    crmStore.updateTaskStatus(taskId, newStatus);
    setSuccessBanner("Task status updated!");
    setTimeout(() => setSuccessBanner(null), 2500);
  };

  const completedTasksCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const inProgressTasksCount = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const todoTasksCount = tasks.filter((t) => t.status === "TODO").length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Success Notification Banner */}
      {successBanner && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Admin Session Notice */}
      {currentUser?.role === "ADMIN" && (
        <div className="bg-amber-100 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-center gap-2">
          <span>⚠️ আপনি বর্তমানে এডমিন আইডি (<strong>{currentUser.name}</strong>) দিয়ে এই পোর্টাল দেখছেন।</span>
          <button
            onClick={() => {
              crmStore.setCurrentUser(null);
              window.location.href = "/login";
            }}
            className="px-2.5 py-0.5 rounded-lg bg-white border border-amber-300 font-bold hover:bg-amber-50 text-amber-900 text-[11px] transition-colors"
          >
            লগআউট করে ইন্টার্ন আইডিতে ঢুকুন →
          </button>
        </div>
      )}
      <div className="bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
            {/* Intern Identity */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative group shrink-0">
                {currentUser?.avatar && currentUser.avatar !== "/logo.png" ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border-2 border-bubt-blue/30 shadow-md"
                  />
                ) : (
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-bubt-navy to-bubt-blue text-white flex items-center justify-center text-lg sm:text-xl font-bold shadow-md">
                    {currentUser?.name ? currentUser.name.charAt(0) : "I"}
                  </div>
                )}
                <button
                  onClick={() => setActiveTab("SETTINGS")}
                  className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-bubt-blue text-white flex items-center justify-center shadow hover:bg-blue-800 transition-transform hover:scale-110"
                  title="Update profile picture"
                >
                  <Camera className="w-3 h-3" />
                </button>
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider mb-1 border border-emerald-200">
                  Intern Workspace Active
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
                  {currentUser?.name || "Intern Workspace"}
                </h1>
                <p className="text-xs text-slate-500 font-medium truncate">
                  {currentUser?.position ? `${currentUser.position} • ` : ""}{currentUser?.department || "Technical Support"} • BUBT TAFE Training Center
                </p>
                {currentUser?.internCertificateId && (
                  <div className="mt-1 flex items-center gap-2">
                    <Link
                      href={`/verify?id=${encodeURIComponent(currentUser.internCertificateId)}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-mono font-bold border border-blue-200 hover:bg-blue-100 transition-colors shadow-2xs"
                    >
                      <Award className="w-3 h-3 text-blue-600" />
                      <span>Cert ID: {currentUser.internCertificateId}</span>
                      <ExternalLink className="w-3 h-3 text-blue-400" />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Punch Clock - Responsive for mobile */}
            <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 w-full md:w-auto">
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-slate-400">Attendance Status</div>
                <div className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 truncate">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      todayAttendance
                        ? todayAttendance.checkOutTime
                          ? "bg-blue-500"
                          : "bg-emerald-500 animate-ping"
                        : "bg-amber-400"
                    }`}
                  />
                  <span className="truncate">
                    {todayAttendance
                      ? todayAttendance.checkOutTime
                        ? lang === "BN"
                          ? `শিফট সম্পন্ন (ইন: ${todayAttendance.checkInTime} • আউট: ${todayAttendance.checkOutTime})`
                          : `Shift Ended (In: ${todayAttendance.checkInTime} • Out: ${todayAttendance.checkOutTime})`
                        : lang === "BN"
                        ? `ক্লকড ইন হয়েছেন (${todayAttendance.checkInTime})`
                        : `Clocked In at ${todayAttendance.checkInTime}`
                      : lang === "BN"
                      ? "আজকে এখনো পাঞ্চ ইন করেননি"
                      : "Not Clocked In Today"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!todayAttendance ? (
                  <button
                    onClick={() => handlePunch("CHECK_IN")}
                    className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{lang === "BN" ? "পাঞ্চ ইন" : "Punch In"}</span>
                  </button>
                ) : !todayAttendance.checkOutTime ? (
                  <button
                    onClick={() => handlePunch("CHECK_OUT")}
                    className="w-full sm:w-auto px-4 py-2 bg-bubt-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>{lang === "BN" ? "পাঞ্চ আউট" : "Punch Out"}</span>
                  </button>
                ) : (
                  <span className="w-full sm:w-auto text-center text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-xl">
                    {lang === "BN" ? "শিফট সম্পন্ন" : "Shift Complete"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Intern Navigation Tabs - Touch scrollable on mobile */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 mt-5 sm:mt-6 overflow-x-auto pb-1.5 border-b border-slate-200 no-scrollbar">
            {[
              {
                id: "TASKS",
                label: lang === "BN" ? `আমার অ্যাসাইনমেন্ট (${tasks.length})` : `My Tasks (${tasks.length})`,
                icon: CheckSquare,
              },
              {
                id: "ATTENDANCE",
                label: lang === "BN" ? "উপস্থিতি ও শিফট লগ" : "Attendance Log",
                icon: Clock,
              },
              {
                id: "WORKLOG",
                label: lang === "BN" ? "দৈনিক কাজের রিপোর্ট" : "Daily Work Log",
                icon: FileText,
              },
              {
                id: "LEAVE",
                label: lang === "BN" ? `ছুটির আবেদন (${leaves.length})` : `Leaves (${leaves.length})`,
                icon: Calendar,
              },
              {
                id: "PERFORMANCE",
                label: lang === "BN" ? "পারফরম্যান্স ও মূল্যায়ন" : "Performance",
                icon: Award,
              },
              {
                id: "SETTINGS",
                label: lang === "BN" ? "প্রোফাইল ও সেটিংস" : "Settings & Profile",
                icon: Settings,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? "bg-bubt-navy text-white shadow-sm"
                      : "text-slate-600 hover:text-bubt-navy hover:bg-slate-100"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? "text-amber-300" : "text-slate-500"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* TAB 1: MY TASKS */}
        {activeTab === "TASKS" && (
          <div className="space-y-6">
            {/* Task Overview Metric */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">To Do Tasks</div>
                  <div className="text-xl font-black text-slate-800">{todoTasksCount}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                  !
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">In Progress</div>
                  <div className="text-xl font-black text-blue-600">{inProgressTasksCount}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  ~
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Completed</div>
                  <div className="text-xl font-black text-emerald-600">{completedTasksCount}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  ✓
                </div>
              </div>
            </div>

            {/* Mobile Task Segment Filter */}
            <div className="flex sm:hidden items-center bg-slate-200/70 p-1 rounded-xl gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: "ALL", label: `All (${tasks.length})` },
                { id: "TODO", label: `To Do (${todoTasksCount})` },
                { id: "IN_PROGRESS", label: `Active (${inProgressTasksCount})` },
                { id: "COMPLETED", label: `Done (${completedTasksCount})` },
              ].map((seg) => (
                <button
                  key={seg.id}
                  onClick={() => setMobileTaskFilter(seg.id as any)}
                  className={`flex-1 py-1.5 px-2 text-[11px] font-bold rounded-lg transition-all whitespace-nowrap text-center ${
                    mobileTaskFilter === seg.id
                      ? "bg-white text-bubt-navy shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>

            {/* Tasks Kanban Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column: To Do */}
              <div className={`space-y-3 ${mobileTaskFilter !== "ALL" && mobileTaskFilter !== "TODO" ? "hidden md:block" : ""}`}>
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-extrabold text-xs text-slate-700 uppercase tracking-wider">
                    To Do ({todoTasksCount})
                  </h3>
                </div>

                <div className="space-y-3">
                  {tasks
                    .filter((t) => t.status === "TODO")
                    .map((task) => (
                      <div
                        key={task.id}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                            {task.category}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              task.priority === "URGENT"
                                ? "bg-red-100 text-red-800"
                                : task.priority === "HIGH"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                          <span className="text-slate-400 font-mono text-[10px]">
                            Due: {formatDate(task.dueDate)}
                          </span>

                          <button
                            onClick={() => handleTaskStatusChange(task.id, "IN_PROGRESS")}
                            className="px-2.5 py-1 bg-blue-50 text-bubt-blue font-bold rounded-lg text-[11px] hover:bg-blue-100 transition-colors"
                          >
                            Start &rarr;
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Column: In Progress */}
              <div className={`space-y-3 ${mobileTaskFilter !== "ALL" && mobileTaskFilter !== "IN_PROGRESS" ? "hidden md:block" : ""}`}>
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-extrabold text-xs text-blue-800 uppercase tracking-wider">
                    In Progress ({inProgressTasksCount})
                  </h3>
                </div>

                <div className="space-y-3">
                  {tasks
                    .filter((t) => t.status === "IN_PROGRESS")
                    .map((task) => (
                      <div
                        key={task.id}
                        className="bg-white p-4 rounded-2xl border-2 border-blue-200 shadow-xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                            {task.category}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                            Active
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-slate-900">{task.title}</h4>
                        <p className="text-xs text-slate-600">{task.description}</p>

                        {task.workNotes && (
                          <div className="p-2 bg-blue-50/50 rounded-lg text-[11px] text-blue-900 border border-blue-100">
                            <strong>Note: </strong> {task.workNotes}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                          <button
                            onClick={() => handleTaskStatusChange(task.id, "TODO")}
                            className="text-slate-400 hover:text-slate-600 text-[10px]"
                          >
                            &larr; Move Back
                          </button>

                          <button
                            onClick={() => handleTaskStatusChange(task.id, "COMPLETED")}
                            className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg text-[11px] hover:bg-emerald-700 flex items-center gap-1 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Done</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Column: Completed */}
              <div className={`space-y-3 ${mobileTaskFilter !== "ALL" && mobileTaskFilter !== "COMPLETED" ? "hidden md:block" : ""}`}>
                <div className="flex items-center justify-between px-2">
                  <h3 className="font-extrabold text-xs text-emerald-800 uppercase tracking-wider">
                    Completed ({completedTasksCount})
                  </h3>
                </div>

                <div className="space-y-3">
                  {tasks
                    .filter((t) => t.status === "COMPLETED")
                    .map((task) => (
                      <div
                        key={task.id}
                        className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-2xs space-y-2 opacity-90"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded">
                            {task.category}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Done
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-slate-700 line-through">{task.title}</h4>
                        <p className="text-xs text-slate-400 line-clamp-1">{task.description}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATTENDANCE */}
        {activeTab === "ATTENDANCE" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">My Attendance Records</h3>
              <p className="text-xs text-slate-500">Official log of daily punch in & punch out timestamps</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Punch In</th>
                    <th className="pb-3">Punch Out</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 font-mono font-bold text-slate-900">{formatDate(rec.date)}</td>
                      <td className="py-3 font-semibold text-emerald-600">{rec.checkInTime}</td>
                      <td className="py-3 font-semibold text-slate-700">{rec.checkOutTime || "—"}</td>
                      <td className="py-3 font-bold text-slate-900">{rec.workingHours ? `${rec.workingHours} hrs` : "In Progress"}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3 text-slate-500 max-w-xs">{rec.note || "Standard Shift"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DAILY WORK LOG */}
        {activeTab === "WORKLOG" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Submit Worklog Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Submit Daily Work Accomplishments</h3>
                <p className="text-xs text-slate-500">Record tasks completed, milestones achieved, and blockers</p>
              </div>

              <form onSubmit={handleSubmitWorkLog} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tasks & Deliverables Completed Today *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={logTasks}
                    onChange={(e) => setLogTasks(e.target.value)}
                    placeholder="Describe what you worked on today (e.g. 'Handled 12 student walk-ins, tested Lab 402 audio systems...')"
                    className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-bubt-blue"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Estimated Progress Score ({logProgress}%)
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={logProgress}
                      onChange={(e) => setLogProgress(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-bubt-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Working Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="12"
                      value={logHours}
                      onChange={(e) => setLogHours(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Blockers / Questions for Management (Optional)
                  </label>
                  <input
                    type="text"
                    value={logBlockers}
                    onChange={(e) => setLogBlockers(e.target.value)}
                    placeholder="Any technical issues or materials needed?"
                    className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl px-3 py-2"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Work Log to Admin</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Past Worklogs Feed */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">Recent Submitted Logs</h3>
                <p className="text-xs text-slate-500">History of your daily reports</p>
              </div>

              <div className="space-y-4">
                {workLogs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    No work logs submitted yet. Use the form above to submit your first report.
                  </div>
                ) : (
                  workLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs shadow-2xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-bubt-navy">{formatDate(log.date)}</span>
                          <span className="text-[10px] text-slate-400">•</span>
                          <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {log.timeSpentHours || 7.5} hrs logged
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Review Status Badge */}
                          {log.status === "ACKNOWLEDGED" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Acknowledged by Supervisor</span>
                            </span>
                          ) : log.status === "REVIEWED" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                              <Check className="w-3 h-3 text-blue-600" />
                              <span>Reviewed</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending Review</span>
                            </span>
                          )}

                          <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-extrabold text-[10px]">
                            {log.progressPercentage}% Score
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Accomplished Tasks:</span>
                        <p className="text-slate-800 font-medium leading-relaxed whitespace-pre-line bg-white p-3 rounded-xl border border-slate-200">
                          {log.tasksCompleted}
                        </p>
                      </div>

                      {log.blockers && (
                        <div className="text-[11px] text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-start gap-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <strong>Blocker / Issue: </strong>
                            <span>{log.blockers}</span>
                          </div>
                        </div>
                      )}

                      {/* Supervisor Feedback Note */}
                      {log.adminFeedback ? (
                        <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-blue-900">
                            <span className="flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                              <span>Supervisor Feedback</span>
                            </span>
                            {log.reviewedBy && (
                              <span className="text-[10px] text-blue-600 font-normal">
                                From {log.reviewedBy} on {formatDate(log.reviewedAt || log.submittedAt)}
                              </span>
                            )}
                          </div>
                          <p className="text-blue-950 font-medium leading-relaxed italic">
                            "{log.adminFeedback}"
                          </p>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Management review pending</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LEAVE APPLICATIONS */}
        {activeTab === "LEAVE" && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Leave Applications & Status</h3>
                <p className="text-xs text-slate-500">Request time off for university exams, medical, or emergencies</p>
              </div>

              <button
                onClick={() => setIsLeaveModalOpen(true)}
                className="px-4 py-2 bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Apply for Leave</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Type</th>
                      <th className="p-4">Duration</th>
                      <th className="p-4">Reason</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Admin Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-bold text-bubt-navy">{leave.leaveType}</td>
                        <td className="p-4 font-mono text-[11px] text-slate-700">
                          {leave.startDate} to {leave.endDate} ({leave.totalDays}d)
                        </td>
                        <td className="p-4 text-slate-700 max-w-xs">{leave.reason}</td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              leave.status === "APPROVED"
                                ? "bg-emerald-100 text-emerald-800"
                                : leave.status === "REJECTED"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {leave.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 italic">
                          {leave.adminRemark || "Pending management review"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: MY PERFORMANCE */}
        {activeTab === "PERFORMANCE" && (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm max-w-3xl mx-auto space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <Award className="w-8 h-8 text-amber-300" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">Intern Productivity Rating</h2>
              <p className="text-xs text-slate-500 font-medium">BUBT TAFE Operational Excellence Evaluation</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-left">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Task Completion</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {completedTasksCount}/{tasks.length}
                </div>
                <div className="text-xs font-bold text-emerald-600 mt-0.5">
                  {tasks.length ? Math.round((completedTasksCount / tasks.length) * 100) : 100}% Velocity
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Daily Work Reports</div>
                <div className="text-2xl font-black text-indigo-900 mt-1">{workLogs.length} Logged</div>
                <div className="text-xs font-bold text-indigo-600 mt-0.5">
                  {workLogs.length
                    ? `${Math.round(workLogs.reduce((acc, curr) => acc + curr.progressPercentage, 0) / workLogs.length)}% Avg Score`
                    : "No reports yet"}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Punctuality Score</div>
                <div className="text-2xl font-black text-bubt-navy mt-1">98%</div>
                <div className="text-xs font-bold text-blue-600 mt-0.5">Consistent Check-ins</div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Performance Tier</div>
                <div className="text-2xl font-black text-purple-700 mt-1">Grade A</div>
                <div className="text-xs font-bold text-purple-600 mt-0.5">Star Contributor</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SETTINGS & PROFILE */}
        {activeTab === "SETTINGS" && (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
            {/* Card 1: Profile Photo & Logo */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-bubt-blue" />
                  <span>Profile Photo & Avatar Logo</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  This picture represents you across the BUBT TAFE platform, in the navbar header, and on the main Admin CRM panel.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Avatar Preview */}
                <div className="relative group shrink-0">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-4 border-slate-100 shadow-md bg-gradient-to-tr from-bubt-navy to-bubt-blue flex items-center justify-center text-white text-3xl font-black">
                    {settingAvatar && settingAvatar !== "/logo.png" ? (
                      <img src={settingAvatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      settingName ? settingName.charAt(0) : "I"
                    )}
                  </div>
                  {settingAvatar && settingAvatar !== "/logo.png" && (
                    <button
                      type="button"
                      onClick={() => setSettingAvatar("/logo.png")}
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow hover:bg-red-700 transition-colors"
                      title="Reset to default"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Upload Controls */}
                <div className="flex-1 space-y-3 text-center sm:text-left w-full">
                  <div>
                    <label
                      htmlFor="avatar-upload-input"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-bubt-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold shadow cursor-pointer transition-all hover:scale-[1.02]"
                    >
                      <Upload className="w-4 h-4 text-amber-300" />
                      <span>Upload New Image</span>
                    </label>
                    <input
                      id="avatar-upload-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Accepts PNG, JPG, or WebP. Automatically compressed for fast loading and crisp high resolution.
                    </p>
                  </div>

                  {/* Pre-set Avatars */}
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-600 block mb-2">Or choose a pre-set avatar:</span>
                    <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                      {[
                        { label: "BUBT Crest", url: "/logo.png" },
                        { label: "Design Avatar", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arpita&backgroundColor=b6e3f4" },
                        { label: "Creative", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Creative&backgroundColor=ffdfbf" },
                        { label: "Tech Intern", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=TechIntern&backgroundColor=d1d4f9" },
                        { label: "Executive", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=DesignPro&backgroundColor=c0aede" },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSettingAvatar(preset.url)}
                          className={`w-9 h-9 rounded-xl border-2 p-0.5 overflow-hidden transition-all hover:scale-105 ${
                            settingAvatar === preset.url ? "border-bubt-blue ring-2 ring-bubt-blue/30" : "border-slate-200"
                          }`}
                          title={preset.label}
                        >
                          <img src={preset.url} alt={preset.label} className="w-full h-full object-cover rounded-lg" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Personal Details & Login PIN */}
            <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-bubt-blue" />
                  <span>Account & Contact Settings</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Keep your official department and contact information updated.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={settingName}
                    onChange={(e) => setSettingName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Email (Read-Only)</label>
                  <input
                    type="email"
                    disabled
                    value={currentUser?.email || ""}
                    className="w-full bg-slate-100 border border-slate-200 text-slate-500 text-xs font-mono rounded-xl px-3.5 py-2.5 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={settingPhone}
                    onChange={(e) => setSettingPhone(e.target.value)}
                    placeholder="+8801..."
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department / Operations Unit</label>
                  <select
                    value={settingDepartment}
                    onChange={(e) => setSettingDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue"
                  >
                    <option value="Creative Media & Graphics">Creative Media & Graphics</option>
                    <option value="IT & Lab Operations">IT & Lab Operations</option>
                    <option value="Student Counseling & IELTS Wing">Student Counseling & IELTS Wing</option>
                    <option value="Admissions & Front Desk">Admissions & Front Desk</option>
                    <option value="TAFE Operations Support">TAFE Operations Support</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold shadow flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Save className="w-4 h-4 text-emerald-400" />
                  <span>{isSavingSettings ? "Saving Updates..." : "Save All Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Leave Application Modal */}
      <LeaveModal
        mode="APPLY"
        internId={currentUser?.id}
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
      />
    </div>
  );
}
