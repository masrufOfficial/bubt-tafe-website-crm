"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import InvoiceModal from "../../components/InvoiceModal";
import CourseModal from "../../components/CourseModal";
import TaskModal from "../../components/TaskModal";
import LeaveModal from "../../components/LeaveModal";
import AiCopilotModal from "../../components/AiCopilotModal";
import VisitorAnalyticsCard from "../../components/VisitorAnalyticsCard";
import { crmStore, normalizeCourseHours } from "../../lib/store";
import { syncService } from "../../lib/syncService";
import {
  Course,
  InternTask,
  StudentApplication,
  Invoice,
  LeaveRequest,
  AttendanceRecord,
  WorkLog,
  User,
  NoticeItem,
  NoticeCategory,
  LandingPageSettings,
  Certificate,
  TeamMemberItem,
  TeamMemberCategory,
  ShowcaseSlideItem,
  ShowcaseSlideCategory,
} from "../../lib/types";
import { formatBDT, formatDate, formatDateTime } from "../../lib/utils";
import { generateInvoicePDF, generateExecutiveReportPDF } from "../../lib/pdfGenerator";
import { translations } from "../../lib/translations";
import {
  BarChart3,
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  Receipt,
  CreditCard,
  Wallet,
  Sparkles,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  FileDown,
  ChevronRight,
  TrendingUp,
  UserPlus,
  ShieldAlert,
  Download,
  Filter,
  Eye,
  Trash2,
  Edit,
  DollarSign,
  Briefcase,
  CheckSquare,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Palette,
  Bell,
  Image as ImageIcon,
  LayoutTemplate,
  RotateCcw,
  Megaphone,
  Languages,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Database,
  Key,
  Save,
  Server,
  Activity,
  Lock,
  Sliders,
  Globe,
  Zap,
  Moon,
  Sun,
  Smartphone,
  Mail,
  RefreshCw,
  HardDrive,
  Presentation,
  Menu,
  X,
  Upload,
  Camera,
  Award,
  FileText,
  MessageSquare,
  Send,
  UserX,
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

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "OVERVIEW" | "INTERNS" | "COURSES" | "ADMISSIONS" | "INVOICES" | "CERTIFICATES" | "AI_ANALYST" | "LANDING_CMS" | "SETTINGS"
  >("OVERVIEW");

  // State slices from store
  const [courses, setCourses] = useState<Course[]>([]);
  const [tasks, setTasks] = useState<InternTask[]>([]);
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [workLogs, setWorkLogs] = useState<WorkLog[]>([]);
  const [interns, setInterns] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profilePin, setProfilePin] = useState("");
  const [profileDept, setProfileDept] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");

  // Certificate Management State
  const [certSearch, setCertSearch] = useState("");
  const [certFilterCourse, setCertFilterCourse] = useState("ALL");
  const [isIssueCertModalOpen, setIsIssueCertModalOpen] = useState(false);
  const [isManualCertModalOpen, setIsManualCertModalOpen] = useState(false);
  const [selectedAppForCert, setSelectedAppForCert] = useState<StudentApplication | null>(null);
  const [certPosition, setCertPosition] = useState("");
  const [certRemarks, setCertRemarks] = useState("");

  // Manual / Custom Certificate form state
  const [manualCertStudentName, setManualCertStudentName] = useState("");
  const [manualCertCourseName, setManualCertCourseName] = useState("");
  const [manualCertDuration, setManualCertDuration] = useState("3 Months");
  const [manualCertVenue, setManualCertVenue] = useState("BUBT Campus, Mirpur-2, Dhaka");
  const [manualCertIssueDate, setManualCertIssueDate] = useState(
    new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  );
  const [manualCertPosition, setManualCertPosition] = useState("");
  const [manualCertRemarks, setManualCertRemarks] = useState("");

  // Search & Filters & Mobile Navigation
  const [appSearch, setAppSearch] = useState("");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [appFilterStatus, setAppFilterStatus] = useState<string>("ALL");
  const [courseCategoryFilter, setCourseCategoryFilter] = useState<string>("ALL");
  const [copiedCourseId, setCopiedCourseId] = useState<string | null>(null);

  // Modals state
  const [selectedAppForInvoice, setSelectedAppForInvoice] = useState<StudentApplication | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [selectedCourseForEdit, setSelectedCourseForEdit] = useState<Course | null>(null);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedLeaveForReview, setSelectedLeaveForReview] = useState<LeaveRequest | null>(null);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isAiCopilotOpen, setIsAiCopilotOpen] = useState(false);

  // New Intern Form inline state
  const [showAddIntern, setShowAddIntern] = useState(false);
  const [newInternName, setNewInternName] = useState("");
  const [newInternEmail, setNewInternEmail] = useState("");
  const [newInternDept, setNewInternDept] = useState("Marketing & Communications");
  const [newInternPhone, setNewInternPhone] = useState("");
  const [newInternPin, setNewInternPin] = useState("1234");
  const [newInternCertId, setNewInternCertId] = useState("");
  const [newInternPosition, setNewInternPosition] = useState("Marketing Executive");
  const [newInternContribution, setNewInternContribution] = useState("");
  const [newInternStartDate, setNewInternStartDate] = useState("September 2025");
  const [newInternEndDate, setNewInternEndDate] = useState("February 2026");

  // Intern Settings & Edit Modal State
  const [isInternSettingsOpen, setIsInternSettingsOpen] = useState(false);
  const [selectedInternForEdit, setSelectedInternForEdit] = useState<User | null>(null);
  const [editInternName, setEditInternName] = useState("");
  const [editInternEmail, setEditInternEmail] = useState("");
  const [editInternPhone, setEditInternPhone] = useState("");
  const [editInternDept, setEditInternDept] = useState("Marketing & Communications");
  const [editInternPosition, setEditInternPosition] = useState("");
  const [editInternPin, setEditInternPin] = useState("1234");
  const [editInternCertId, setEditInternCertId] = useState("");
  const [editInternStartDate, setEditInternStartDate] = useState("September 2025");
  const [editInternEndDate, setEditInternEndDate] = useState("February 2026");
  const [editInternContribution, setEditInternContribution] = useState("");
  const [editInternIsActive, setEditInternIsActive] = useState(true);

  // Intern Delete Confirmation State
  const [internToDelete, setInternToDelete] = useState<User | null>(null);
  const [deleteAlsoCert, setDeleteAlsoCert] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Intern Work Reports & Progress Monitoring State
  const [selectedInternReportFilter, setSelectedInternReportFilter] = useState<string>("ALL");
  const [reportStatusFilter, setReportStatusFilter] = useState<string>("ALL");
  const [adminFeedbackInputs, setAdminFeedbackInputs] = useState<Record<string, string>>({});
  const [reportSearchQuery, setReportSearchQuery] = useState("");

  // CMS Landing Page State
  const [landingSettings, setLandingSettings] = useState<LandingPageSettings>(crmStore.landingSettings);
  const [notices, setNotices] = useState<NoticeItem[]>(crmStore.notices);
  const [cmsSubTab, setCmsSubTab] = useState<"HERO" | "NOTICES" | "ABOUT" | "TEAM" | "SHOWCASE" | "POPUP">("HERO");

  // Notice Form State
  const [isNoticeFormOpen, setIsNoticeFormOpen] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeCategory, setNoticeCategory] = useState<NoticeCategory>("ADMISSION");
  const [noticeLink, setNoticeLink] = useState("/apply");
  const [noticeIsPinned, setNoticeIsPinned] = useState(false);

  // Team Management CMS State
  const [adminTeamCategory, setAdminTeamCategory] = useState<"ALL" | "OFFICIAL" | "INTERN" | "TRAINER">("ALL");
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeamMemberId, setEditingTeamMemberId] = useState<string | null>(null);
  const [teamMemberName, setTeamMemberName] = useState("");
  const [teamMemberNameBn, setTeamMemberNameBn] = useState("");
  const [teamMemberRole, setTeamMemberRole] = useState("");
  const [teamMemberRoleBn, setTeamMemberRoleBn] = useState("");
  const [teamMemberCategory, setTeamMemberCategory] = useState<TeamMemberCategory>("OFFICIAL");
  const [teamMemberDepartment, setTeamMemberDepartment] = useState("");
  const [teamMemberDepartmentBn, setTeamMemberDepartmentBn] = useState("");
  const [teamMemberImage, setTeamMemberImage] = useState("");
  const [teamMemberEmail, setTeamMemberEmail] = useState("");
  const [teamMemberPhone, setTeamMemberPhone] = useState("");
  const [teamMemberProfileUrl, setTeamMemberProfileUrl] = useState("");
  const [teamMemberBio, setTeamMemberBio] = useState("");
  const [teamMemberBioBn, setTeamMemberBioBn] = useState("");

  // Showcase Management CMS State
  const [adminShowcaseCategory, setAdminShowcaseCategory] = useState<"ALL" | "LAB" | "CAMPUS" | "TRAINING" | "EVENT">("ALL");
  const [isShowcaseModalOpen, setIsShowcaseModalOpen] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideTitle, setSlideTitle] = useState("");
  const [slideTitleEn, setSlideTitleEn] = useState("");
  const [slideCategory, setSlideCategory] = useState<ShowcaseSlideCategory>("LAB");
  const [slideDescription, setSlideDescription] = useState("");
  const [slideDescriptionEn, setSlideDescriptionEn] = useState("");
  const [slideImage, setSlideImage] = useState("");
  const [slideBadge, setSlideBadge] = useState("");
  const [slideBadgeEn, setSlideBadgeEn] = useState("");

  // Success alert message
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [lang, setLang] = useState<"BN" | "EN">("BN");

  // Interactive UI & Profile States
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [visibleOverviewApps, setVisibleOverviewApps] = useState(5);
  const [chartTimeframe, setChartTimeframe] = useState<"MONTHLY" | "WEEKLY" | "YEARLY">("MONTHLY");
  const [selectedDonutCourse, setSelectedDonutCourse] = useState<string | null>(null);

  // CRM Settings State
  const [crmCenterName, setCrmCenterName] = useState(crmStore.crmSystemSettings.crmCenterName);
  const [crmHotline, setCrmHotline] = useState(crmStore.crmSystemSettings.crmHotline);
  const [crmEmail, setCrmEmail] = useState(crmStore.crmSystemSettings.crmEmail);
  const [crmAddress, setCrmAddress] = useState(crmStore.crmSystemSettings.crmAddress);
  const [crmStudentDiscount, setCrmStudentDiscount] = useState(crmStore.crmSystemSettings.crmStudentDiscount);
  const [crmBkashNumber, setCrmBkashNumber] = useState(crmStore.crmSystemSettings.crmBkashNumber);
  const [crmAiModel, setCrmAiModel] = useState(crmStore.crmSystemSettings.crmAiModel);
  const [crmSessionYear, setCrmSessionYear] = useState(crmStore.crmSystemSettings.crmSessionYear);

  // Software & System Settings
  const [crmTheme, setCrmTheme] = useState<"LIGHT" | "DARK" | "AUTO">(
    (crmStore.crmSystemSettings.crmTheme as any) || "LIGHT"
  );
  const [crmDensity, setCrmDensity] = useState<"COMFORTABLE" | "COMPACT">(
    crmStore.crmSystemSettings.crmDensity
  );
  const [crmTimezone, setCrmTimezone] = useState(crmStore.crmSystemSettings.crmTimezone);
  const [crmDateFormat, setCrmDateFormat] = useState(crmStore.crmSystemSettings.crmDateFormat);
  const [crmNotifyEmail, setCrmNotifyEmail] = useState(crmStore.crmSystemSettings.crmNotifyEmail);
  const [crmNotifySms, setCrmNotifySms] = useState(crmStore.crmSystemSettings.crmNotifySms);
  const [crmNotifyDailyDigest, setCrmNotifyDailyDigest] = useState(
    crmStore.crmSystemSettings.crmNotifyDailyDigest
  );
  const [crmSessionTimeout, setCrmSessionTimeout] = useState(
    crmStore.crmSystemSettings.crmSessionTimeout
  );
  const [crm2FaEnabled, setCrm2FaEnabled] = useState(crmStore.crmSystemSettings.crm2FaEnabled);
  const [crmMaintenanceMode, setCrmMaintenanceMode] = useState(
    crmStore.crmSystemSettings.crmMaintenanceMode
  );
  const [crmAutoBackup, setCrmAutoBackup] = useState(crmStore.crmSystemSettings.crmAutoBackup);
  const [crmAdminPin, setCrmAdminPin] = useState(crmStore.crmSystemSettings.crmAdminPin || "2026");

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const isEditingProfileRef = useRef(isEditingProfile);
  isEditingProfileRef.current = isEditingProfile;
  const hasHydratedFormsRef = useRef(false);

  const handleLogout = () => {
    crmStore.setCurrentUser(null);
    router.push("/login");
  };

  const handleSaveCrmSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const effectivePin =
      (profilePin && profilePin !== "••••" ? profilePin.trim() : "") ||
      (crmAdminPin && crmAdminPin !== "••••" ? crmAdminPin.trim() : "") ||
      currentUser?.pin ||
      "2026";

    crmStore.updateCrmSystemSettings({
      crmCenterName: crmCenterName.trim() || "BUBT TAFE Training Center",
      crmHotline: crmHotline.trim() || "+8801935734566",
      crmEmail: crmEmail.trim() || "tafe@bubt.edu.bd",
      crmAddress: crmAddress.trim() || "Mirpur-2, Dhaka-1216",
      crmStudentDiscount: Number(crmStudentDiscount) || 10,
      crmBkashNumber: crmBkashNumber.trim() || "+8801935734566 (Merchant)",
      crmAiModel,
      crmSessionYear: crmSessionYear.trim() || "2026",
      crmTheme: (crmTheme as any) || "LIGHT",
      crmDensity,
      crmTimezone,
      crmDateFormat,
      crmNotifyEmail,
      crmNotifySms,
      crmNotifyDailyDigest,
      crmSessionTimeout,
      crm2FaEnabled,
      crmMaintenanceMode,
      crmAutoBackup,
      crmAdminPin: effectivePin,
    });

    if (currentUser) {
      const updatedUser = {
        id: currentUser.id || "11111111-1111-1111-1111-111111111111",
        name: profileName.trim() || currentUser.name,
        email: profileEmail.trim() || currentUser.email,
        phone: profilePhone.trim() || currentUser.phone || "",
        pin: effectivePin,
        department: profileDept.trim() || currentUser.department || "Executive Management",
        avatar: profileAvatar || currentUser.avatar || "/logo.png",
        role: currentUser.role,
      };
      const saved = crmStore.updateUser(updatedUser);
      setCurrentUser(saved || { ...currentUser, ...updatedUser });
      setProfilePin(effectivePin);
      setCrmAdminPin(effectivePin);
    }

    setSuccessBanner("Super Admin Account & CRM System Settings saved & synced to Cloud!");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleExportJsonBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      center: crmCenterName,
      sessionYear: crmSessionYear,
      applications: crmStore.applications,
      invoices: crmStore.invoices,
      courses: crmStore.courses,
      tasks: crmStore.tasks,
      users: crmStore.users,
      notices: crmStore.notices,
      landingSettings: crmStore.landingSettings,
      crmSystemSettings: crmStore.crmSystemSettings,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bubt-tafe-crm-backup-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSuccessBanner("Database JSON snapshot downloaded successfully!");
    setTimeout(() => setSuccessBanner(null), 3500);
  };

  const loadData = () => {
    setCourses([...crmStore.courses]);
    setTasks([...crmStore.tasks]);
    setApplications([...crmStore.applications]);
    setInvoices([...crmStore.invoices]);
    setCertificates([...crmStore.certificates]);
    setLeaves([...crmStore.leaves]);
    setAttendance([...crmStore.attendance]);
    setWorkLogs([...crmStore.workLogs]);
    setInterns(crmStore.users.filter((u) => u.role === "INTERN"));
    setNotices([...crmStore.notices]);
    setLang(crmStore.currentLanguage);

    // Do not clobber Landing CMS inputs while the admin is actively editing in LANDING_CMS tab
    if (!hasHydratedFormsRef.current || activeTabRef.current !== "LANDING_CMS") {
      setLandingSettings(crmStore.landingSettings);
    }

    const adminUser = crmStore.currentUser;
    if (!adminUser || adminUser.role !== "ADMIN") {
      router.push("/login");
      return;
    }
    setCurrentUser(adminUser);

    // Do not clobber Admin Account or CRM Settings inputs while actively editing in SETTINGS tab or Profile Modal
    if (
      !hasHydratedFormsRef.current ||
      (!isEditingProfileRef.current && activeTabRef.current !== "SETTINGS")
    ) {
      setProfileName(adminUser.name);
      setProfileEmail(adminUser.email);
      setProfilePhone(adminUser.phone || "");
      setProfilePin(adminUser.pin || crmStore.crmSystemSettings.crmAdminPin || "2026");
      setProfileDept(adminUser.department || "Executive Management");
      setProfileAvatar(adminUser.avatar || "/logo.png");

      const sys = crmStore.crmSystemSettings;
      setCrmCenterName(sys.crmCenterName);
      setCrmHotline(sys.crmHotline);
      setCrmEmail(sys.crmEmail);
      setCrmAddress(sys.crmAddress);
      setCrmStudentDiscount(sys.crmStudentDiscount);
      setCrmBkashNumber(sys.crmBkashNumber);
      setCrmAiModel(sys.crmAiModel);
      setCrmSessionYear(sys.crmSessionYear);
      setCrmTheme((sys.crmTheme as any) || "LIGHT");
      setCrmDensity(sys.crmDensity);
      setCrmTimezone(sys.crmTimezone);
      setCrmDateFormat(sys.crmDateFormat);
      setCrmNotifyEmail(sys.crmNotifyEmail);
      setCrmNotifySms(sys.crmNotifySms);
      setCrmNotifyDailyDigest(sys.crmNotifyDailyDigest);
      setCrmSessionTimeout(sys.crmSessionTimeout);
      setCrm2FaEnabled(sys.crm2FaEnabled);
      setCrmMaintenanceMode(sys.crmMaintenanceMode);
      setCrmAutoBackup(sys.crmAutoBackup);
      setCrmAdminPin(adminUser.pin || sys.crmAdminPin || "2026");
      hasHydratedFormsRef.current = true;
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImage(file, 300, 300);
      setProfileAvatar(compressedDataUrl);
      if (currentUser) {
        const updated = {
          id: currentUser.id,
          name: profileName.trim() || currentUser.name,
          email: profileEmail.trim() || currentUser.email,
          phone: profilePhone.trim() || currentUser.phone || "",
          pin: profilePin.trim() || currentUser.pin || "2026",
          department: profileDept.trim() || currentUser.department || "Executive Management",
          role: currentUser.role,
          avatar: compressedDataUrl,
        };
        crmStore.updateUser(updated);
        setCurrentUser({
          ...currentUser,
          ...updated,
        });
        setSuccessBanner("Super Admin image updated & synchronized to Cloud!");
        setTimeout(() => setSuccessBanner(null), 4000);
      }
    } catch (err) {
      console.error("Avatar compression error:", err);
      setSuccessBanner("Failed to process image. Please try another image file.");
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  const handleSelectPresetAvatar = (url: string) => {
    setProfileAvatar(url);
    if (currentUser) {
      const updated = {
        id: currentUser.id,
        avatar: url,
      };
      crmStore.updateUser(updated);
      setCurrentUser({
        ...currentUser,
        avatar: url,
      });
      setSuccessBanner("Super Admin avatar updated and synchronized!");
      setTimeout(() => setSuccessBanner(null), 3500);
    }
  };

  // Certificate Management Handlers
  const handleIssueCertForStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppForCert) return;

    try {
      const res = crmStore.markStudentCompletedAndIssueCertificate(
        selectedAppForCert.id,
        {
          position: certPosition.trim() || undefined,
          remarks: certRemarks.trim() || undefined,
        }
      );

      setCertificates([...crmStore.certificates]);
      setApplications([...crmStore.applications]);
      setIsIssueCertModalOpen(false);
      setSelectedAppForCert(null);
      setCertPosition("");
      setCertRemarks("");

      if (res) {
        setSuccessBanner(
          `Certificate ${res.certificate.certificateId} issued successfully for ${res.certificate.studentName}! Verified on website.`
        );
        setTimeout(() => setSuccessBanner(null), 5000);
      }
    } catch (err: any) {
      console.error("Error issuing certificate:", err);
      setSuccessBanner("Failed to issue certificate. Please try again.");
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  };

  const handleIssueManualCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCertStudentName.trim() || !manualCertCourseName.trim()) return;

    try {
      const newCert = crmStore.issueCertificate({
        studentName: manualCertStudentName.trim(),
        courseName: manualCertCourseName.trim(),
        courseDuration: manualCertDuration.trim() || "3 Months",
        venue: manualCertVenue.trim() || "BUBT Campus, Mirpur-2, Dhaka",
        issueDate: manualCertIssueDate.trim() || new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
        status: "VERIFIED",
        position: manualCertPosition.trim() || undefined,
        remarks: manualCertRemarks.trim() || undefined,
        issuedBy: currentUser?.name || "BUBT TAFE Administration",
      });

      setCertificates([...crmStore.certificates]);
      setIsManualCertModalOpen(false);
      setManualCertStudentName("");
      setManualCertCourseName("");
      setManualCertPosition("");
      setManualCertRemarks("");

      setSuccessBanner(
        `Certificate ${newCert.certificateId} issued for ${newCert.studentName}! Instant verification is active.`
      );
      setTimeout(() => setSuccessBanner(null), 5000);
    } catch (err: any) {
      console.error("Error issuing manual certificate:", err);
      setSuccessBanner("Failed to issue certificate.");
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  };

  const handleDeleteCertificate = (id: string, certId: string) => {
    if (window.confirm(`Are you sure you want to revoke/delete certificate ${certId}?`)) {
      crmStore.deleteCertificate(id);
      setCertificates([...crmStore.certificates]);
      setSuccessBanner(`Certificate ${certId} removed.`);
      setTimeout(() => setSuccessBanner(null), 3500);
    }
  };

  const handleCopyCertUrl = (certificateId: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/verify?id=${encodeURIComponent(certificateId)}`;
      navigator.clipboard.writeText(url);
      setSuccessBanner(`Verification URL for ${certificateId} copied to clipboard!`);
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const effectivePin =
      (profilePin && profilePin !== "••••" ? profilePin.trim() : "") ||
      (crmAdminPin && crmAdminPin !== "••••" ? crmAdminPin.trim() : "") ||
      currentUser.pin ||
      "2026";
    const updated = {
      id: currentUser.id || "11111111-1111-1111-1111-111111111111",
      name: profileName.trim() || currentUser.name,
      email: profileEmail.trim() || currentUser.email,
      phone: profilePhone.trim(),
      pin: effectivePin,
      department: profileDept.trim() || currentUser.department || "Executive Management",
      avatar: profileAvatar || currentUser.avatar || "/logo.png",
      role: currentUser.role,
    };
    const saved = crmStore.updateUser(updated);
    crmStore.updateCrmSystemSettings({ crmAdminPin: effectivePin });
    setCurrentUser(saved || {
      ...currentUser,
      ...updated,
    });
    setProfilePin(effectivePin);
    setCrmAdminPin(effectivePin);
    setIsEditingProfile(false);
    setSuccessBanner("Super Admin profile & PIN updated and synchronized to Cloud!");
    setTimeout(() => setSuccessBanner(null), 4000);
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

  const dict = translations[lang] || translations.BN;

  // Financial & KPI Calculations
  const totalTuitionRevenue = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const totalStudents = applications.length;
  const admittedStudents = applications.filter((a) => a.status === "ADMITTED").length;
  const pendingApplications = applications.filter((a) => a.status === "PENDING").length;
  const activeCoursesCount = courses.filter((c) => c.isActive).length;
  const completedTasksCount = tasks.filter((t) => t.status === "COMPLETED").length;
  const pendingLeavesCount = leaves.filter((l) => l.status === "PENDING").length;

  const handleCreateIntern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInternName || !newInternEmail) return;

    const assignedCertId = newInternCertId.trim() || crmStore.getNextInternCertificateId();

    crmStore.addInternUser({
      name: newInternName,
      email: newInternEmail,
      department: newInternDept,
      phone: newInternPhone || "+8801700000000",
      pin: newInternPin || "1234",
      internCertificateId: assignedCertId,
      position: newInternPosition || "Marketing Executive",
      contribution: newInternContribution.trim() || `Contributed to BUBT TAFE ${newInternDept} operations and projects.`,
      startingDate: newInternStartDate || "September 2025",
      endingDate: newInternEndDate || "February 2026",
      issueCertificateNow: true,
    });

    setNewInternName("");
    setNewInternEmail("");
    setNewInternPhone("");
    setNewInternContribution("");
    setNewInternCertId("");
    setShowAddIntern(false);
    setSuccessBanner(`New Intern Account created with ID: ${assignedCertId} and registered for certificate verification!`);
    setTimeout(() => setSuccessBanner(null), 4500);
  };

  const openInternSettings = (intern: User) => {
    setSelectedInternForEdit(intern);
    setEditInternName(intern.name || "");
    setEditInternEmail(intern.email || "");
    setEditInternPhone(intern.phone || "");
    setEditInternDept(intern.department || "Marketing & Communications");
    setEditInternPosition(intern.position || "");
    setEditInternPin(intern.pin || "1234");
    setEditInternCertId(intern.internCertificateId || "");
    setEditInternStartDate(intern.startingDate || "September 2025");
    setEditInternEndDate(intern.endingDate || "February 2026");
    setEditInternContribution(intern.contribution || "");
    setEditInternIsActive(intern.isActive !== false);
    setIsInternSettingsOpen(true);
  };

  const handleSaveInternSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInternForEdit) return;

    crmStore.updateUser({
      id: selectedInternForEdit.id,
      name: editInternName.trim(),
      email: editInternEmail.trim(),
      phone: editInternPhone.trim(),
      department: editInternDept,
      position: editInternPosition.trim(),
      pin: editInternPin.trim() || "1234",
      internCertificateId: editInternCertId.trim(),
      startingDate: editInternStartDate.trim(),
      endingDate: editInternEndDate.trim(),
      contribution: editInternContribution.trim(),
      isActive: editInternIsActive,
    });

    // Also synchronize certificate in verification registry if matching cert exists
    if (editInternCertId.trim()) {
      const cert = crmStore.certificates.find(
        (c) => c.certificateId.toUpperCase() === editInternCertId.trim().toUpperCase()
      );
      if (cert) {
        crmStore.updateCertificate(cert.id, {
          studentName: editInternName.trim(),
          studentEmail: editInternEmail.trim(),
          studentPhone: editInternPhone.trim(),
          position: editInternPosition.trim(),
          contribution: editInternContribution.trim(),
          startingDate: editInternStartDate.trim(),
          endingDate: editInternEndDate.trim(),
          department: editInternDept,
        });
      }
    }

    setIsInternSettingsOpen(false);
    setSuccessBanner(`Intern profile & operational settings updated for ${editInternName}!`);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteInternAccount = () => {
    if (!internToDelete) return;
    const deletedName = internToDelete.name;
    crmStore.deleteInternUser(internToDelete.id, deleteAlsoCert);
    setIsDeleteConfirmOpen(false);
    setIsInternSettingsOpen(false);
    setInternToDelete(null);
    setSuccessBanner(`Intern account for ${deletedName} has been successfully deleted.`);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleSaveWorkLogFeedback = (
    logId: string,
    customFeedback?: string,
    targetStatus?: "ACKNOWLEDGED" | "REVIEWED"
  ) => {
    const feedbackText = customFeedback !== undefined ? customFeedback : (adminFeedbackInputs[logId] || "");
    crmStore.updateWorkLog(logId, {
      adminFeedback: feedbackText,
      status: targetStatus || "ACKNOWLEDGED",
      reviewedBy: currentUser?.name || "Masruf Rahman",
      reviewedAt: new Date().toISOString(),
    });
    // Clear draft input for this log
    setAdminFeedbackInputs((prev) => {
      const updated = { ...prev };
      delete updated[logId];
      return updated;
    });
    setSuccessBanner(`Supervisor feedback recorded for intern work report.`);
    setTimeout(() => setSuccessBanner(null), 3000);
  };

  const handleCopyCourseLink = (courseId: string) => {
    if (typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/apply?course=${encodeURIComponent(courseId)}`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedCourseId(courseId);
      setSuccessBanner(`Direct Application Link copied to clipboard: ${shareUrl}`);
      setTimeout(() => {
        setCopiedCourseId(null);
        setSuccessBanner(null);
      }, 3500);
    }
  };

  const handleExportExecutiveReport = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    const attendanceRate = attendance.length
      ? Math.round(
          (attendance.filter((a) => a.status === "PRESENT").length / attendance.length) * 100
        )
      : 100;

    generateExecutiveReportPDF({
      totalStudents,
      totalAdmitted: admittedStudents,
      totalRevenue: totalTuitionRevenue,
      activeCourses: activeCoursesCount,
      totalTasks: tasks.length,
      completedTasks: completedTasksCount,
      attendanceRate,
      date: todayStr,
    });
  };

  // CMS Handlers
  const handleSaveLandingSettings = () => {
    crmStore.updateLandingSettings(landingSettings);
    syncService.syncLandingSettings(landingSettings);
    setSuccessBanner("Landing page customization saved! Changes are live on the website.");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleResetLandingSettings = () => {
    if (confirm("Are you sure you want to reset the landing page settings to default?")) {
      crmStore.resetLandingSettings();
      setLandingSettings(crmStore.landingSettings);
      syncService.syncLandingSettings(crmStore.landingSettings);
      setSuccessBanner("Landing page settings have been reset to defaults.");
      setTimeout(() => setSuccessBanner(null), 4000);
    }
  };

  const handleOpenNoticeModal = (noticeToEdit?: NoticeItem) => {
    if (noticeToEdit) {
      setEditingNoticeId(noticeToEdit.id);
      setNoticeTitle(noticeToEdit.title);
      setNoticeContent(noticeToEdit.content);
      setNoticeCategory(noticeToEdit.category);
      setNoticeLink(noticeToEdit.link || "/apply");
      setNoticeIsPinned(!!noticeToEdit.isPinned);
    } else {
      setEditingNoticeId(null);
      setNoticeTitle("");
      setNoticeContent("");
      setNoticeCategory("ADMISSION");
      setNoticeLink("/apply");
      setNoticeIsPinned(false);
    }
    setIsNoticeFormOpen(true);
  };

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim()) return;

    if (editingNoticeId) {
      crmStore.updateNotice(editingNoticeId, {
        title: noticeTitle,
        content: noticeContent,
        category: noticeCategory,
        link: noticeLink,
        isPinned: noticeIsPinned,
      });
      setSuccessBanner("Notice updated successfully!");
    } else {
      crmStore.addNotice({
        title: noticeTitle,
        content: noticeContent,
        category: noticeCategory,
        link: noticeLink,
        isPinned: noticeIsPinned,
        isActive: true,
        date: new Date().toISOString().split("T")[0],
      });
      setSuccessBanner("New notice posted to landing page!");
    }
    setNotices(crmStore.notices);
    syncService.syncNotices(crmStore.notices);
    setIsNoticeFormOpen(false);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteNotice = (id: string) => {
    if (confirm("Delete this notice?")) {
      crmStore.deleteNotice(id);
      setNotices(crmStore.notices);
      syncService.syncNotices(crmStore.notices);
      setSuccessBanner("Notice deleted.");
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  const handleToggleNoticeStatus = (id: string) => {
    crmStore.toggleNoticeStatus(id);
    setNotices(crmStore.notices);
    syncService.syncNotices(crmStore.notices);
  };

  const handleToggleNoticePin = (id: string) => {
    crmStore.toggleNoticePin(id);
    setNotices(crmStore.notices);
    syncService.syncNotices(crmStore.notices);
  };

  // Team Management Handlers
  const handleOpenTeamModal = (memberToEdit?: TeamMemberItem) => {
    if (memberToEdit) {
      setEditingTeamMemberId(memberToEdit.id);
      setTeamMemberName(memberToEdit.name || "");
      setTeamMemberNameBn(memberToEdit.name_bn || "");
      setTeamMemberRole(memberToEdit.role || "");
      setTeamMemberRoleBn(memberToEdit.role_bn || "");
      setTeamMemberCategory(memberToEdit.category || "OFFICIAL");
      setTeamMemberDepartment(memberToEdit.department || "");
      setTeamMemberDepartmentBn(memberToEdit.department_bn || "");
      setTeamMemberImage(memberToEdit.image || "");
      setTeamMemberEmail(memberToEdit.email || "");
      setTeamMemberPhone(memberToEdit.phone || "");
      setTeamMemberProfileUrl(memberToEdit.profileUrl || "");
      setTeamMemberBio(memberToEdit.bio || "");
      setTeamMemberBioBn(memberToEdit.bio_bn || "");
    } else {
      setEditingTeamMemberId(null);
      setTeamMemberName("");
      setTeamMemberNameBn("");
      setTeamMemberRole("");
      setTeamMemberRoleBn("");
      setTeamMemberCategory("OFFICIAL");
      setTeamMemberDepartment("");
      setTeamMemberDepartmentBn("");
      setTeamMemberImage("");
      setTeamMemberEmail("");
      setTeamMemberPhone("");
      setTeamMemberProfileUrl("");
      setTeamMemberBio("");
      setTeamMemberBioBn("");
    }
    setIsTeamModalOpen(true);
  };

  const handleSaveTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamMemberName.trim()) {
      alert("Please provide the member name.");
      return;
    }
    const currentMembers = landingSettings.team?.members || [];
    let updatedMembers: TeamMemberItem[];
    if (editingTeamMemberId) {
      updatedMembers = currentMembers.map((m) =>
        m.id === editingTeamMemberId
          ? {
              ...m,
              name: teamMemberName.trim(),
              name_bn: teamMemberNameBn.trim() || undefined,
              role: teamMemberRole.trim(),
              role_bn: teamMemberRoleBn.trim() || undefined,
              category: teamMemberCategory,
              department: teamMemberDepartment.trim() || undefined,
              department_bn: teamMemberDepartmentBn.trim() || undefined,
              image: teamMemberImage.trim() || "/logo.png",
              email: teamMemberEmail.trim() || undefined,
              phone: teamMemberPhone.trim() || undefined,
              profileUrl: teamMemberProfileUrl.trim() || undefined,
              bio: teamMemberBio.trim() || undefined,
              bio_bn: teamMemberBioBn.trim() || undefined,
            }
          : m
      );
    } else {
      const newMember: TeamMemberItem = {
        id: `team-${Date.now()}`,
        name: teamMemberName.trim(),
        name_bn: teamMemberNameBn.trim() || undefined,
        role: teamMemberRole.trim(),
        role_bn: teamMemberRoleBn.trim() || undefined,
        category: teamMemberCategory,
        department: teamMemberDepartment.trim() || undefined,
        department_bn: teamMemberDepartmentBn.trim() || undefined,
        image: teamMemberImage.trim() || "/logo.png",
        email: teamMemberEmail.trim() || undefined,
        phone: teamMemberPhone.trim() || undefined,
        profileUrl: teamMemberProfileUrl.trim() || undefined,
        bio: teamMemberBio.trim() || undefined,
        bio_bn: teamMemberBioBn.trim() || undefined,
        order: currentMembers.length + 1,
      };
      updatedMembers = [...currentMembers, newMember];
    }
    const updatedSettings: LandingPageSettings = {
      ...landingSettings,
      team: {
        ...(landingSettings.team || {
          badge: "আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম",
          badge_en: "Meet Our Officials, Interns & Certified Trainers",
          title: "দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল",
          title_en: "Empowering Careers with Expert Leadership & Mentorship",
          subtitle: "BUBT TAFE Leadership, Operations & Mentorship Wing",
          subtitle_en: "Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence.",
          members: [],
        }),
        members: updatedMembers,
      },
    };
    setLandingSettings(updatedSettings);
    crmStore.updateLandingSettings(updatedSettings);
    syncService.syncLandingSettings(updatedSettings);
    setIsTeamModalOpen(false);
    setSuccessBanner("Team member updated successfully and live on website!");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteTeamMember = (id: string) => {
    if (confirm("Are you sure you want to remove this team member?")) {
      const currentMembers = landingSettings.team?.members || [];
      const updatedMembers = currentMembers.filter((m) => m.id !== id);
      const updatedSettings: LandingPageSettings = {
        ...landingSettings,
        team: {
          ...(landingSettings.team || {
            badge: "আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম",
            badge_en: "Meet Our Officials, Interns & Certified Trainers",
            title: "দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল",
            title_en: "Empowering Careers with Expert Leadership & Mentorship",
            subtitle: "BUBT TAFE Leadership, Operations & Mentorship Wing",
            subtitle_en: "Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence.",
            members: [],
          }),
          members: updatedMembers,
        },
      };
      setLandingSettings(updatedSettings);
      crmStore.updateLandingSettings(updatedSettings);
      syncService.syncLandingSettings(updatedSettings);
      setSuccessBanner("Team member removed.");
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  // Showcase Management Handlers
  const handleOpenShowcaseModal = (slideToEdit?: ShowcaseSlideItem) => {
    if (slideToEdit) {
      setEditingSlideId(slideToEdit.id);
      setSlideTitle(slideToEdit.title || "");
      setSlideTitleEn(slideToEdit.title_en || "");
      setSlideCategory(slideToEdit.category || "LAB");
      setSlideDescription(slideToEdit.description || "");
      setSlideDescriptionEn(slideToEdit.description_en || "");
      setSlideImage(slideToEdit.image || "");
      setSlideBadge(slideToEdit.badge || "");
      setSlideBadgeEn(slideToEdit.badge_en || "");
    } else {
      setEditingSlideId(null);
      setSlideTitle("");
      setSlideTitleEn("");
      setSlideCategory("LAB");
      setSlideDescription("");
      setSlideDescriptionEn("");
      setSlideImage("");
      setSlideBadge("");
      setSlideBadgeEn("");
    }
    setIsShowcaseModalOpen(true);
  };

  const handleSaveShowcaseSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim() || !slideImage.trim()) {
      alert("Please provide at least a slide title and image URL/upload.");
      return;
    }
    const currentSlides = landingSettings.showcase?.slides || [];
    let updatedSlides: ShowcaseSlideItem[];
    if (editingSlideId) {
      updatedSlides = currentSlides.map((s) =>
        s.id === editingSlideId
          ? {
              ...s,
              title: slideTitle.trim(),
              title_en: slideTitleEn.trim() || undefined,
              category: slideCategory,
              description: slideDescription.trim(),
              description_en: slideDescriptionEn.trim() || undefined,
              image: slideImage.trim(),
              badge: slideBadge.trim() || undefined,
              badge_en: slideBadgeEn.trim() || undefined,
            }
          : s
      );
    } else {
      const newSlide: ShowcaseSlideItem = {
        id: `slide-${Date.now()}`,
        title: slideTitle.trim(),
        title_en: slideTitleEn.trim() || undefined,
        category: slideCategory,
        description: slideDescription.trim(),
        description_en: slideDescriptionEn.trim() || undefined,
        image: slideImage.trim(),
        badge: slideBadge.trim() || undefined,
        badge_en: slideBadgeEn.trim() || undefined,
        order: currentSlides.length + 1,
      };
      updatedSlides = [...currentSlides, newSlide];
    }
    const updatedSettings: LandingPageSettings = {
      ...landingSettings,
      showcase: {
        ...(landingSettings.showcase || {
          badge: "আমাদের আধুনিক ক্যাম্পাস ও হ্যান্ডস-অন ল্যাব শোকেস",
          badge_en: "State-of-the-Art Labs & Dynamic Campus Showcase",
          title: "বাস্তবমুখী প্রশিক্ষণ ল্যাব ও প্রাণবন্ত ক্যাম্পাস লাইফ",
          title_en: "Experience Our World-Class Labs, Campus & Highlights",
          subtitle: "High-Tech Facilities & Practical Student Training Highlights",
          subtitle_en: "Explore our dedicated computer facilities, authorized British Council exam rooms, and vibrant vocational bootcamp moments.",
          slides: [],
        }),
        slides: updatedSlides,
      },
    };
    setLandingSettings(updatedSettings);
    crmStore.updateLandingSettings(updatedSettings);
    syncService.syncLandingSettings(updatedSettings);
    setIsShowcaseModalOpen(false);
    setSuccessBanner("Showcase slide saved successfully and live on website!");
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleDeleteShowcaseSlide = (id: string) => {
    if (confirm("Are you sure you want to remove this showcase slide?")) {
      const currentSlides = landingSettings.showcase?.slides || [];
      const updatedSlides = currentSlides.filter((s) => s.id !== id);
      const updatedSettings: LandingPageSettings = {
        ...landingSettings,
        showcase: {
          ...(landingSettings.showcase || {
            badge: "আমাদের আধুনিক ক্যাম্পাস ও হ্যান্ডস-অন ল্যাব শোকেস",
            badge_en: "State-of-the-Art Labs & Dynamic Campus Showcase",
            title: "বাস্তবমুখী প্রশিক্ষণ ল্যাব ও প্রাণবন্ত ক্যাম্পাস লাইফ",
            title_en: "Experience Our World-Class Labs, Campus & Highlights",
            subtitle: "High-Tech Facilities & Practical Student Training Highlights",
            subtitle_en: "Explore our dedicated computer facilities, authorized British Council exam rooms, and vibrant vocational bootcamp moments.",
            slides: [],
          }),
          slides: updatedSlides,
        },
      };
      setLandingSettings(updatedSettings);
      crmStore.updateLandingSettings(updatedSettings);
      syncService.syncLandingSettings(updatedSettings);
      setSuccessBanner("Showcase slide removed.");
      setTimeout(() => setSuccessBanner(null), 3000);
    }
  };

  // Filtered Applications
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.fullName.toLowerCase().includes(appSearch.toLowerCase()) ||
      app.phone.includes(appSearch) ||
      app.email.toLowerCase().includes(appSearch.toLowerCase()) ||
      (app.bubtStudentId && app.bubtStudentId.includes(appSearch));

    const matchesStatus =
      appFilterStatus === "ALL" ? true : app.status === appFilterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-slate-800 flex font-sans overflow-x-hidden">
      {/* ========================================================================= */}
      {/* 1. LEFT VERTICAL SAAS SIDEBAR (Desktop - Obsidian Dark)                    */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex w-20 lg:w-[84px] bg-[#0F172A] border-r border-slate-800/80 flex-col items-center py-6 select-none shrink-0 sticky top-0 h-screen z-40 justify-between">
        {/* Top Brand Mark */}
        <div className="flex flex-col items-center space-y-6 w-full">
          <Link
            href="/"
            className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg shadow-sky-500/20 hover:scale-105 transition-all group relative border border-slate-700/50"
            title="BUBT TAFE Home"
          >
            <img
              src="/logo.png"
              alt="BUBT TAFE Logo"
              className="w-full h-full object-contain"
            />
            <span className="absolute left-full ml-3 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg z-50 border border-slate-700">
              BUBT TAFE Home
            </span>
          </Link>

          {/* Navigation Icon List */}
          <nav className="flex flex-col items-center space-y-3 w-full px-3">
            {[
              { id: "OVERVIEW", label: dict.admin.tabs.overview, icon: LayoutDashboard },
              { id: "INVOICES", label: dict.admin.tabs.invoices, icon: Receipt, count: invoices.length },
              { id: "ADMISSIONS", label: dict.admin.tabs.admissions, icon: Users, badge: pendingApplications > 0 ? pendingApplications : undefined },
              { id: "CERTIFICATES", label: lang === "BN" ? "সার্টিফিকেট ভেরিফিকেশন" : "Certificates & Verification", icon: Award, count: certificates.length },
              { id: "COURSES", label: dict.admin.tabs.courses, icon: BookOpen, count: courses.length },
              { id: "INTERNS", label: dict.admin.tabs.interns, icon: Briefcase, badge: pendingLeavesCount > 0 ? pendingLeavesCount : undefined },
              { id: "LANDING_CMS", label: dict.admin.tabs.landingCms, icon: LayoutTemplate },
              { id: "SETTINGS", label: "CRM System Settings", icon: Settings },
              { id: "AI_ANALYST", label: "AI Copilot Console", icon: Sparkles, highlight: true },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === "AI_ANALYST") {
                      setIsAiCopilotOpen(true);
                    } else {
                      setActiveTab(tab.id as any);
                    }
                  }}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all relative group ${
                    isActive
                      ? "bg-sky-500 text-white shadow-lg shadow-sky-500/35 scale-105"
                      : tab.highlight
                      ? "text-amber-400 hover:text-white hover:bg-slate-800/80"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/80"
                  }`}
                  aria-label={tab.label}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-white" : ""}`} />
                  {tab.badge && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-amber-400 text-slate-900 rounded-full text-[9px] font-black flex items-center justify-center ring-2 ring-[#0F172A]">
                      {tab.badge}
                    </span>
                  )}
                  {/* Tooltip on hover */}
                  <div className="absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 border border-slate-700 flex items-center gap-1.5">
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span className="text-[10px] text-sky-400 font-mono">({tab.count})</span>
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Utility */}
        <div className="flex flex-col items-center space-y-4 w-full px-3 pt-4 border-t border-slate-800">
          {/* Language Switch */}
          <button
            onClick={() => crmStore.toggleLanguage()}
            className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 flex items-center justify-center transition-all group relative font-bangla text-xs font-bold"
            title="Language / ভাষা"
          >
            <span>{lang === "BN" ? "বাং" : "EN"}</span>
            <span className="absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-slate-700">
              {lang === "BN" ? "Switch to English" : "বাংলা ভাষায় দেখুন"}
            </span>
          </button>

          {/* View Public Website */}
          <a
            href="/"
            target="_blank"
            className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 flex items-center justify-center transition-all group relative"
            title="View Public Website"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-slate-700">
              পাবলিক ওয়েবসাইট
            </span>
          </a>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 1B. MOBILE SLIDEOUT DRAWER (Shown on phones / tablets when toggled)       */}
      {/* ========================================================================= */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileSidebarOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="fixed inset-y-0 left-0 w-72 bg-[#0F172A] text-white p-5 flex flex-col justify-between shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md">
                    <img src="/logo.png" alt="BUBT TAFE" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h2 className="font-black text-sm text-white leading-tight">BUBT TAFE</h2>
                    <p className="text-[10px] text-slate-400 font-semibold">CRM Management Hub</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation list */}
              <nav className="mt-5 space-y-1.5">
                {[
                  { id: "OVERVIEW", label: dict.admin.tabs.overview, icon: LayoutDashboard },
                  { id: "INVOICES", label: dict.admin.tabs.invoices, icon: Receipt, count: invoices.length },
                  { id: "ADMISSIONS", label: dict.admin.tabs.admissions, icon: Users, badge: pendingApplications > 0 ? pendingApplications : undefined },
                  { id: "CERTIFICATES", label: lang === "BN" ? "সার্টিফিকেট ভেরিফিকেশন" : "Certificates & Verification", icon: Award, count: certificates.length },
                  { id: "COURSES", label: dict.admin.tabs.courses, icon: BookOpen, count: courses.length },
                  { id: "INTERNS", label: dict.admin.tabs.interns, icon: Briefcase, badge: pendingLeavesCount > 0 ? pendingLeavesCount : undefined },
                  { id: "LANDING_CMS", label: dict.admin.tabs.landingCms, icon: LayoutTemplate },
                  { id: "SETTINGS", label: "CRM System Settings", icon: Settings },
                  { id: "AI_ANALYST", label: "AI Copilot Console", icon: Sparkles, highlight: true },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setIsMobileSidebarOpen(false);
                        if (tab.id === "AI_ANALYST") {
                          setIsAiCopilotOpen(true);
                        } else {
                          setActiveTab(tab.id as any);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        isActive
                          ? "bg-sky-500 text-white shadow-md shadow-sky-500/30"
                          : tab.highlight
                          ? "text-amber-300 hover:bg-slate-800/80"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </div>
                      {tab.badge && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-900">
                          {tab.badge}
                        </span>
                      )}
                      {tab.count !== undefined && !tab.badge && (
                        <span className="text-[11px] text-slate-500 font-mono">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Drawer Actions */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <Link
                href="/presentation?mode=present"
                target="_blank"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white text-xs font-bold shadow-md shadow-blue-500/20"
              >
                <Presentation className="w-4 h-4 text-amber-300" />
                <span>Present Slide Deck</span>
              </Link>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => {
                    crmStore.toggleLanguage();
                    setIsMobileSidebarOpen(false);
                  }}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:text-white text-center transition-colors"
                >
                  {lang === "BN" ? "English" : "বাংলা"}
                </button>
                <a
                  href="/"
                  target="_blank"
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:text-white text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Public Site</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. MAIN DASHBOARD WORKSPACE (Header + KPI Cards + Content)               */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="bg-white/95 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-2.5 border-b border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between gap-4 sm:gap-6">
            {/* Left: Mobile Hamburger + Dashboard Title & Session Subtitle */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Mobile Sidebar Toggle Button */}
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="md:hidden h-[38px] w-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shrink-0"
                aria-label="Open Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="shrink-0">
                <h1 className="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight whitespace-nowrap leading-tight">
                  {activeTab === "OVERVIEW" && (lang === "BN" ? "এডমিন ড্যাশবোর্ড" : "Admin Dashboard")}
                  {activeTab === "ADMISSIONS" && (lang === "BN" ? "ভর্তি আবেদন পাইপলাইন" : "Student Admissions")}
                  {activeTab === "INVOICES" && (lang === "BN" ? "টিউশন ইনভয়েস ও ক্যাশলেজার" : "Tuition Invoices")}
                  {activeTab === "CERTIFICATES" && (lang === "BN" ? "সার্টিফিকেট ও ভেরিফিকেশন সিস্টেম" : "Certificates & Verification")}
                  {activeTab === "COURSES" && (lang === "BN" ? "কোর্স ও ব্যাচ ক্যাটালগ" : "Course Catalog")}
                  {activeTab === "INTERNS" && (lang === "BN" ? "ইন্টার্ন কর্মী ব্যবস্থাপনা" : "Intern Operations")}
                  {activeTab === "LANDING_CMS" && (lang === "BN" ? "ওয়েবসাইট CMS ও নোটিশ" : "Landing Page CMS")}
                  {activeTab === "SETTINGS" && (lang === "BN" ? "সিআরএম সিস্টেম সেটিংস" : "CRM Settings")}
                  {activeTab === "AI_ANALYST" && "AI Strategic Intelligence"}
                </h1>

                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 font-medium whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Session 2026
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="hidden sm:inline">BUBT TAFE Academic Center</span>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Cloud Synced
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Action Controls with Working Search */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Desktop Search Input (Always visible on md+ screens) */}
              <div className="relative hidden md:block w-44 lg:w-56 xl:w-64 transition-all focus-within:w-60 lg:focus-within:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search candidate, phone..."
                  className="w-full h-[38px] bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/90 text-xs rounded-xl pl-9 pr-8 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 font-sans shadow-2xs"
                />
                {appSearch && (
                  <button
                    onClick={() => setAppSearch("")}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Mobile Search Toggle Button (< md) */}
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className={`md:hidden h-[38px] w-[38px] rounded-xl flex items-center justify-center transition-colors border ${
                  isMobileSearchOpen
                    ? "bg-blue-50 border-blue-300 text-blue-700"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
                }`}
                title="Toggle Search"
                aria-label="Toggle Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Quick Action: Assign Task */}
              <button
                onClick={() => setIsTaskModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold whitespace-nowrap transition-all border border-slate-200/90 shadow-2xs active:scale-95"
              >
                <Plus className="w-3.5 h-3.5 text-sky-600" />
                <span>Assign Task</span>
              </button>

              {/* Quick Action: Add Course */}
              <button
                onClick={() => {
                  setSelectedCourseForEdit(null);
                  setIsCourseModalOpen(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shadow-xs transition-all active:scale-95 border border-slate-800"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>Add Course</span>
              </button>

              {/* Export PDF Button */}
              <button
                onClick={handleExportExecutiveReport}
                className="h-[38px] w-[38px] rounded-xl bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition-all border border-slate-200/90 shadow-2xs active:scale-95 shrink-0"
                title="Download Executive Report"
              >
                <Download className="w-4 h-4" />
              </button>

              {/* Launch PowerPoint Meeting Presentation Deck */}
              <Link
                href="/presentation?mode=present"
                target="_blank"
                className="inline-flex items-center gap-2 h-[38px] px-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold whitespace-nowrap shadow-sm shadow-blue-500/20 transition-all active:scale-95 shrink-0"
                title="Open PowerPoint Meeting Presentation Deck"
              >
                <Presentation className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="hidden sm:inline">Present Slides</span>
              </Link>

              {/* Language Switcher in Admin Header */}
              <button
                type="button"
                onClick={() => crmStore.toggleLanguage()}
                className="flex items-center gap-1.5 h-[38px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200/90 text-slate-800 text-xs font-bold whitespace-nowrap transition-all shadow-2xs active:scale-95 shrink-0 font-bangla"
                title={lang === "BN" ? "Switch to English" : "বাংলা ভাষায় দেখুন"}
              >
                <Languages className="w-3.5 h-3.5 text-bubt-blue shrink-0" />
                <span>{lang === "BN" ? "English" : "বাংলা"}</span>
              </button>

              {/* User Profile Pill Button */}
              <button
                onClick={() => {
                  if (currentUser) {
                    setProfileAvatar(currentUser.avatar || "");
                  }
                  setIsEditingProfile(false);
                  setIsProfileModalOpen(true);
                }}
                className="flex items-center gap-2 h-[38px] pl-1.5 pr-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-800 transition-all shadow-2xs group active:scale-95 shrink-0"
                title="View Admin Profile & Settings"
              >
                <div className="relative">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-xs flex items-center justify-center shadow-xs overflow-hidden">
                    {currentUser?.avatar && currentUser.avatar !== "/logo.png" ? (
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name || "Admin"}
                        className="w-full h-full object-cover"
                      />
                    ) : currentUser?.name ? (
                      currentUser.name.charAt(0).toUpperCase()
                    ) : (
                      "A"
                    )}
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 ring-1.5 ring-white absolute -bottom-0.5 -right-0.5" />
                </div>
                <div className="text-left hidden lg:block">
                  <div className="font-extrabold text-xs text-slate-900 leading-tight whitespace-nowrap flex items-center gap-1">
                    <span>{currentUser?.name || "Admin"}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-transform group-hover:translate-y-0.5 shrink-0" />
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold leading-none whitespace-nowrap">
                    {currentUser?.role === "ADMIN" ? "Super Admin" : (currentUser?.role || "Staff")}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Collapsible Mobile Search Row */}
          {isMobileSearchOpen && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 md:hidden animate-in slide-in-from-top-2 duration-200">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search candidate, phone..."
                  autoFocus
                  className="w-full h-[38px] bg-slate-100 focus:bg-white border border-slate-200 text-xs rounded-xl pl-9 pr-8 text-slate-900 focus:ring-2 focus:ring-sky-500 transition-all font-sans"
                />
                {appSearch && (
                  <button
                    onClick={() => setAppSearch("")}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Success Banner */}
        {successBanner && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-bold text-center flex items-center justify-center gap-2 animate-in fade-in sticky top-[73px] z-20 shadow-md">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successBanner}</span>
          </div>
        )}

        {/* Dashboard Body Content */}
        <main className="p-6 sm:p-8 flex-1 space-y-8">
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === "OVERVIEW" && (
            <div className="space-y-8">
              {/* Row 1: KPI Stat Cards Grid (Matching 2nd Reference Image) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Total Tuition Revenue */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/70 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500">
                      Total Tuition Revenue
                    </span>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                      {formatBDT(totalTuitionRevenue)}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <TrendingUp className="w-3 h-3" />
                      <span>+2.8% target cash-in</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shadow-inner">
                    <DollarSign className="w-6 h-6" />
                  </div>
                </div>

                {/* Card 2: Total Applications */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/70 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500">
                      Admissions Pipeline
                    </span>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                      {admittedStudents} / {totalStudents}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{Math.round((admittedStudents / (totalStudents || 1)) * 100)}% conversion</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-inner">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                {/* Card 3: Active Programs */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/70 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500">
                      Active Courses
                    </span>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                      {activeCoursesCount} Programs
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
                      <BookOpen className="w-3 h-3" />
                      <span>75% avg occupancy</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
                    <BookOpen className="w-6 h-6" />
                  </div>
                </div>

                {/* Card 4: Intern Tasks */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200/70 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-500">
                      Intern Operations
                    </span>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">
                      {completedTasksCount} / {tasks.length} Done
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      <CheckSquare className="w-3 h-3" />
                      <span>100% staff on time</span>
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
                    <Briefcase className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Website Visitor Analytics Graph */}
              <VisitorAnalyticsCard
                accent="navy"
                title={lang === "BN" ? "ওয়েবসাইট ভিজিটর ও ট্রাফিক বিশ্লেষণ" : "Website Visitor Traffic"}
                subtitle="Live visitor traffic & unique sessions recorded in PostgreSQL across BUBT TAFE & IELTS Portal"
              />

              {/* Row 2: Split Section (Left 65% Table, Right 35% Analytics) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 8 Cols: Modern Table Card */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900">
                        All Student Applications
                      </h3>
                      <p className="text-xs text-slate-500">
                        {applications.length} candidates registered in CRM
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={appSearch}
                          onChange={(e) => setAppSearch(e.target.value)}
                          placeholder="Search..."
                          className="bg-slate-50 border border-slate-200 text-xs rounded-xl pl-8 pr-3 py-1.5 focus:bg-white text-slate-900 w-36 sm:w-48"
                        />
                      </div>

                      <select
                        value={appFilterStatus}
                        onChange={(e) => setAppFilterStatus(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl px-2.5 py-1.5 text-slate-700"
                      >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="ADMITTED">Admitted</option>
                        <option value="REVIEWED">Reviewed</option>
                      </select>

                      <button
                        onClick={() => setActiveTab("ADMISSIONS")}
                        className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                      >
                        <span>View All</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* All Student Applications Table Box */}
                  <div className="border border-slate-200/90 rounded-2xl bg-white shadow-2xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                            <th className="py-3 px-4 font-semibold">Candidate Name</th>
                            <th className="py-3 px-4 font-semibold">Course & Batch</th>
                            <th className="py-3 px-4 font-semibold">Deal Stage</th>
                            <th className="py-3 px-4 font-semibold">Fee Value</th>
                            <th className="py-3 px-4 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredApps.slice(0, visibleOverviewApps).map((app) => (
                            <tr key={app.id} className="hover:bg-slate-50/70 transition-colors group">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs group-hover:bg-sky-50 group-hover:text-sky-600 transition-colors">
                                    {app.fullName.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="font-bold text-slate-900 text-xs">{app.fullName}</div>
                                    <div className="text-[11px] text-slate-400 font-mono">{app.phone}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-slate-700 font-medium">
                                <div className="line-clamp-1">{app.courseName}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{app.preferredBatch || "Weekend Batch"}</div>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                    app.status === "ADMITTED"
                                      ? "bg-emerald-50 text-emerald-700"
                                      : app.status === "REVIEWED"
                                      ? "bg-blue-50 text-blue-700"
                                      : "bg-amber-50 text-amber-700"
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      app.status === "ADMITTED"
                                        ? "bg-emerald-500"
                                        : app.status === "REVIEWED"
                                        ? "bg-blue-500"
                                        : "bg-amber-500"
                                    }`}
                                  />
                                  <span>{app.status}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-bold text-slate-900">
                                {formatBDT(app.courseFee)}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                {app.status === "ADMITTED" ? (
                                  <button
                                    onClick={() => {
                                      const inv = invoices.find((i) => i.id === app.invoiceId || i.studentAppId === app.id);
                                      if (inv) generateInvoicePDF(inv, app);
                                    }}
                                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] inline-flex items-center gap-1"
                                  >
                                    <FileDown className="w-3 h-3" />
                                    <span>PDF</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setSelectedAppForInvoice(app);
                                      setIsInvoiceModalOpen(true);
                                    }}
                                    className="px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-bold text-[11px] inline-flex items-center gap-1 shadow-xs"
                                  >
                                    <CheckCircle2 className="w-3 h-3 text-white" />
                                    <span>Confirm</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Box Footer: See More Action Always Visible */}
                    <div className="p-3.5 bg-slate-50/90 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                      <span className="text-slate-500 font-medium">
                        Showing <strong className="text-slate-900">{Math.min(visibleOverviewApps, filteredApps.length)}</strong> of <strong className="text-slate-900">{filteredApps.length}</strong> candidates in CRM
                      </span>
                      <div className="flex items-center gap-2">
                        {visibleOverviewApps < filteredApps.length ? (
                          <button
                            onClick={() => setVisibleOverviewApps((prev) => Math.min(prev + 5, filteredApps.length))}
                            className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-800 font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 shadow-2xs"
                          >
                            <span>See More (+{Math.min(5, filteredApps.length - visibleOverviewApps)})</span>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                          </button>
                        ) : visibleOverviewApps > 5 ? (
                          <button
                            onClick={() => setVisibleOverviewApps(5)}
                            className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-600 font-medium rounded-xl border border-slate-200 transition-all"
                          >
                            Show Less
                          </button>
                        ) : null}
                        <button
                          onClick={() => setActiveTab("ADMISSIONS")}
                          className="px-3.5 py-1.5 bg-bubt-navy hover:bg-blue-900 text-white font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          <span>See More (Admissions Pipeline)</span>
                          <ChevronRight className="w-3.5 h-3.5 text-amber-300" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 4 Cols: Analytics (Sparkline + Donut + Attendance) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Card 1: Transaction Sparkline Chart (Matching Reference Image) */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-sm text-slate-900">Transaction</h4>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-xl font-bold flex items-center gap-1">
                        Monthly <ChevronRight className="w-3 h-3 rotate-90" />
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-2xl font-black text-slate-900">{formatBDT(totalTuitionRevenue)}</div>
                      <div className="text-[11px] text-slate-500">
                        This month day sale volume is 4.6% larger than last month
                      </div>
                    </div>

                    {/* Smooth Wavy SVG Curve */}
                    <div className="pt-2">
                      <svg viewBox="0 0 300 80" className="w-full h-20 overflow-visible">
                        <defs>
                          <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 0 55 Q 35 15, 70 45 T 140 30 T 210 50 T 260 20 T 300 25 L 300 80 L 0 80 Z"
                          fill="url(#curveGradient)"
                        />
                        <path
                          d="M 0 55 Q 35 15, 70 45 T 140 30 T 210 50 T 260 20 T 300 25"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx="140" cy="30" r="3.5" fill="#0284c7" />
                        <circle cx="260" cy="20" r="3.5" fill="#0284c7" />
                      </svg>
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
                        <span>01 Feb</span>
                        <span>15 Feb</span>
                        <span>28 Feb</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Course Distribution Donut Chart (Matching Reference Image) */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-sm text-slate-900">Transaction View</h4>
                      <span className="text-xs font-black text-slate-900">{formatBDT(totalTuitionRevenue)}</span>
                    </div>

                    {/* Donut Chart */}
                    <div className="flex items-center justify-center py-2 relative">
                      <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                        {/* Segment 1: Sky Blue */}
                        <circle cx="50" cy="50" r="38" stroke="#38bdf8" strokeWidth="12" fill="transparent" strokeDasharray="80 160" strokeDashoffset="0" />
                        {/* Segment 2: Amber/Orange */}
                        <circle cx="50" cy="50" r="38" stroke="#f97316" strokeWidth="12" fill="transparent" strokeDasharray="65 175" strokeDashoffset="-80" />
                        {/* Segment 3: Emerald */}
                        <circle cx="50" cy="50" r="38" stroke="#22c55e" strokeWidth="12" fill="transparent" strokeDasharray="55 185" strokeDashoffset="-145" />
                        {/* Segment 4: Indigo */}
                        <circle cx="50" cy="50" r="38" stroke="#818cf8" strokeWidth="12" fill="transparent" strokeDasharray="40 200" strokeDashoffset="-200" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                        <span className="text-lg font-black text-slate-900">75%</span>
                        <span className="text-[10px] text-emerald-600 font-bold">+2.4% growth</span>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-sky-400" />
                        <span>IELTS (73%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-orange-500" />
                        <span>Full Stack (80%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>UI/UX (72%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-400" />
                        <span>Python AI (75%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Advanced Visual Analytics & Performance Intelligence */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* 1. Admissions & Conversion Funnel (4 Cols) */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Admissions Conversion Funnel</h4>
                      <p className="text-[11px] text-slate-400">Application pipeline deal flow</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {Math.round((admittedStudents / (totalStudents || 1)) * 100)}% Conversion
                    </span>
                  </div>

                  <div className="space-y-4 pt-1">
                    {/* Stage 1: Registered */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-sky-500" />
                          1. Application Submitted
                        </span>
                        <span className="font-black text-slate-900 font-mono">{totalStudents} Leads (100%)</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-sky-400 to-sky-600 rounded-full w-full" />
                      </div>
                    </div>

                    {/* Stage 2: Reviewed */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          2. Counselor Screened
                        </span>
                        <span className="font-black text-slate-900 font-mono">
                          {applications.filter((a) => a.status === "REVIEWED" || a.status === "ADMITTED").length} Candidates ({Math.round(((applications.filter((a) => a.status === "REVIEWED" || a.status === "ADMITTED").length) / (totalStudents || 1)) * 100)}%)
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                          style={{
                            width: `${Math.max(15, Math.round(((applications.filter((a) => a.status === "REVIEWED" || a.status === "ADMITTED").length) / (totalStudents || 1)) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Stage 3: Admitted */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          3. Officially Admitted
                        </span>
                        <span className="font-black text-slate-900 font-mono">
                          {admittedStudents} Enrolled ({Math.round((admittedStudents / (totalStudents || 1)) * 100)}%)
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full"
                          style={{
                            width: `${Math.max(12, Math.round((admittedStudents / (totalStudents || 1)) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Stage 4: Invoiced */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-500" />
                          4. Tuition Invoices Cleared
                        </span>
                        <span className="font-black text-slate-900 font-mono">
                          {invoices.length} Invoices ({formatBDT(totalTuitionRevenue)})
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full"
                          style={{
                            width: `${Math.max(10, Math.min(100, Math.round((invoices.length / (totalStudents || 1)) * 100)))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Course Seat Occupancy & Capacity Visualizer (4 Cols) */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Program Seat Capacity & Demand</h4>
                      <p className="text-[11px] text-slate-400">Current batch occupancy benchmarks</p>
                    </div>
                    <button
                      onClick={() => setActiveTab("COURSES")}
                      className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                    >
                      <span>Catalog</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-3.5 pt-1 text-xs">
                    {[
                      { name: "Full Stack Web Development", pct: 85, color: "from-sky-500 to-blue-600" },
                      { name: "Python for AI & Data Science", pct: 72, color: "from-indigo-500 to-purple-600" },
                      { name: "IELTS Comprehensive Prep", pct: 92, color: "from-emerald-500 to-teal-600" },
                      { name: "UI/UX & Product Design", pct: 64, color: "from-amber-500 to-orange-600" },
                      { name: "Cybersecurity & Ethical Hacking", pct: 78, color: "from-rose-500 to-pink-600" },
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 line-clamp-1">{item.name}</span>
                          <span className="font-extrabold text-slate-900 font-mono text-[11px]">{item.pct}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Intern Attendance Today & Team Operations (4 Cols) */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Intern Attendance Today</h4>
                      <p className="text-[11px] text-slate-400">Team operations on shift</p>
                    </div>
                    <button
                      onClick={() => setActiveTab("INTERNS")}
                      className="text-xs font-bold text-sky-600 hover:underline"
                    >
                      Manage
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {interns.map((intern) => {
                      const todayStr = new Date().toISOString().split("T")[0];
                      const record = attendance.find(
                        (a) => a.internId === intern.id && a.date === todayStr
                      );
                      return (
                        <div
                          key={intern.id}
                          className="p-2.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-[10px] overflow-hidden">
                              {intern.avatar && intern.avatar !== "/logo.png" ? (
                                <img src={intern.avatar} alt={intern.name} className="w-full h-full object-cover" />
                              ) : (
                                intern.name.charAt(0)
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs">{intern.name}</div>
                              <div className="text-[10px] text-slate-400">{intern.department}</div>
                            </div>
                          </div>
                          <div>
                            {record ? (
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                                {record.checkInTime}
                              </span>
                            ) : (
                              <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                                Not Checked
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* TAB 2: INTERN MANAGEMENT */}
        {activeTab === "INTERNS" && (
          <div className="space-y-8">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Intern Roster & Operations Hub</h2>
                <p className="text-xs text-slate-500">
                  Assign daily tasks, review punch clock attendance, and approve leave requests
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (!showAddIntern) {
                      setNewInternCertId(crmStore.getNextInternCertificateId());
                    }
                    setShowAddIntern(!showAddIntern);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5 text-bubt-blue" />
                  <span>Create Intern Account</span>
                </button>

                <button
                  onClick={() => setIsTaskModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>Assign New Task</span>
                </button>
              </div>
            </div>

            {/* Inline Add Intern Form */}
            {showAddIntern && (
              <form
                onSubmit={handleCreateIntern}
                className="bg-white p-6 rounded-2xl border-2 border-bubt-blue shadow-md space-y-4 animate-in fade-in"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-bubt-blue" />
                      Register New Intern & Auto-Issue Certificate
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Creates the intern login account and adds their official credential to the Certificate Verification registry.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddIntern(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={newInternName}
                      onChange={(e) => setNewInternName(e.target.value)}
                      placeholder="e.g. Abdullah Al Mamun"
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={newInternEmail}
                      onChange={(e) => setNewInternEmail(e.target.value)}
                      placeholder="e.g. mamun.intern@bubt.edu.bd"
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                    <select
                      value={newInternDept}
                      onChange={(e) => setNewInternDept(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 font-semibold"
                    >
                      <option value="Marketing & Communications">Marketing & Communications</option>
                      <option value="IT & Lab Operations">IT & Lab Operations</option>
                      <option value="Public Relations & Outreach">Public Relations & Outreach</option>
                      <option value="Admissions & Course Sales">Admissions & Course Sales</option>
                      <option value="Media & Creative Production">Media & Creative Production</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Certificate ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={newInternCertId || crmStore.getNextInternCertificateId()}
                      onChange={(e) => setNewInternCertId(e.target.value)}
                      placeholder="TAFE-BUBT-CERT-2026-0013"
                      className="w-full bg-blue-50 border border-blue-300 text-xs rounded-xl p-2.5 font-mono font-bold text-blue-950 uppercase"
                    />
                    <span className="text-[10px] text-blue-600 font-mono mt-0.5 block">
                      Starts from 0013 (Auto-increments)
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Role / Position *</label>
                    <input
                      type="text"
                      required
                      value={newInternPosition}
                      onChange={(e) => setNewInternPosition(e.target.value)}
                      placeholder="e.g. Marketing Executive"
                      list="intern-positions"
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                    />
                    <datalist id="intern-positions">
                      <option value="Marketing Executive" />
                      <option value="Public Relations Executive" />
                      <option value="Sales Executive" />
                      <option value="Media Presenter" />
                      <option value="Videographer" />
                      <option value="Network Associate & Training Intern" />
                      <option value="Marketing & Media Executive" />
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tenure / Session</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={newInternStartDate}
                        onChange={(e) => setNewInternStartDate(e.target.value)}
                        placeholder="September 2025"
                        className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                      />
                      <input
                        type="text"
                        value={newInternEndDate}
                        onChange={(e) => setNewInternEndDate(e.target.value)}
                        placeholder="February 2026"
                        className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={newInternPhone}
                      onChange={(e) => setNewInternPhone(e.target.value)}
                      placeholder="+8801..."
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Login PIN (4 Digits)</label>
                    <input
                      type="password"
                      maxLength={6}
                      value={newInternPin}
                      onChange={(e) => setNewInternPin(e.target.value)}
                      placeholder="Enter 4-digit PIN"
                      required
                      className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Key Contribution & Achievements (Displayed on Verification Registry)
                  </label>
                  <textarea
                    rows={2}
                    value={newInternContribution}
                    onChange={(e) => setNewInternContribution(e.target.value)}
                    placeholder="e.g. Spearheaded BUBT TAFE admissions counseling, campaign outreach, and student relations..."
                    className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 leading-relaxed"
                  />
                  <p className="text-[10px] text-slate-400">
                    This contribution statement will appear directly on their verified certificate verification transcript.
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-bubt-navy text-white text-xs font-bold shadow hover:bg-blue-900"
                  >
                    Save & Create Account
                  </button>
                </div>
              </form>
            )}

            {/* Intern Profiles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {interns.map((intern) => {
                const assignedTasks = tasks.filter(
                  (t) =>
                    t.assignedToId === intern.id ||
                    (t.assignedToName && t.assignedToName.toLowerCase() === intern.name.toLowerCase())
                );
                const completed = assignedTasks.filter((t) => t.status === "COMPLETED").length;

                return (
                  <div
                    key={intern.id}
                    className={`bg-white p-5 rounded-2xl border shadow-2xs flex flex-col justify-between space-y-4 transition-all hover:shadow-md ${
                      intern.isActive === false ? "border-slate-300 opacity-75" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-bubt-navy text-white flex items-center justify-center font-bold text-sm shadow overflow-hidden shrink-0">
                          {intern.avatar && intern.avatar !== "/logo.png" ? (
                            <img src={intern.avatar} alt={intern.name} className="w-full h-full object-cover" />
                          ) : (
                            intern.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">{intern.name}</h4>
                          <div className="text-[11px] text-bubt-blue font-semibold">
                            {intern.position || intern.department}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">{intern.email}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          title="View & Filter Work Reports"
                          onClick={() => {
                            setSelectedInternReportFilter(intern.id);
                            const el = document.getElementById("work-reports-monitoring-hub");
                            el?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-bubt-blue hover:bg-blue-50 transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Intern Settings & Profile"
                          onClick={() => openInternSettings(intern)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {intern.internCertificateId && (
                      <div className="flex items-center justify-between text-[11px] bg-blue-50/70 p-2 rounded-xl border border-blue-100 font-mono">
                        <span className="text-slate-500 font-bold">Cert ID:</span>
                        <Link
                          href={`/verify?id=${encodeURIComponent(intern.internCertificateId)}`}
                          target="_blank"
                          className="text-blue-700 hover:text-blue-900 font-black hover:underline flex items-center gap-1"
                        >
                          <span>{intern.internCertificateId}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl text-center text-xs">
                      <div>
                        <div className="font-black text-slate-900">{completed} / {assignedTasks.length}</div>
                        <div className="text-[10px] text-slate-500 font-medium">Tasks Done</div>
                      </div>
                      <div>
                        <div className="font-black text-emerald-600">
                          {assignedTasks.length ? Math.round((completed / assignedTasks.length) * 100) : 100}%
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">Velocity</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2.5">
                      <span className="font-mono text-[10px] text-slate-400">PIN: ••••</span>

                      <div className="flex items-center gap-2">
                        {intern.isActive !== false ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                            Active Intern
                          </span>
                        ) : (
                          <span className="text-slate-600 font-bold bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                            Inactive
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => openInternSettings(intern)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-bubt-blue text-slate-700 font-bold text-[10px] flex items-center gap-1 transition-colors"
                        >
                          <Settings className="w-3 h-3" />
                          <span>Settings</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Task Delegation Kanban / Table */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Assigned Intern Tasks</h3>
                  <p className="text-xs text-slate-500">Live task progression and review</p>
                </div>

                <button
                  onClick={() => setIsTaskModalOpen(true)}
                  className="px-3 py-1.5 bg-bubt-navy text-white text-xs font-bold rounded-lg hover:bg-blue-900 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Assign Task
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Task Details</th>
                      <th className="pb-3">Assigned To</th>
                      <th className="pb-3">Priority</th>
                      <th className="pb-3">Deadline</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tasks.map((task) => (
                      <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 max-w-xs">
                          <div className="font-bold text-slate-900">{task.title}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">{task.description}</div>
                        </td>
                        <td className="py-3.5 font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            {(() => {
                              const assignedIntern = interns.find(
                                (i) =>
                                  i.id === task.assignedToId ||
                                  (task.assignedToName && i.name.toLowerCase() === task.assignedToName.toLowerCase())
                              );
                              return assignedIntern?.avatar && assignedIntern.avatar !== "/logo.png" ? (
                                <img
                                  src={assignedIntern.avatar}
                                  alt={task.assignedToName}
                                  className="w-5 h-5 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0"
                                />
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-bubt-navy text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                                  {(task.assignedToName || "I").charAt(0)}
                                </div>
                              );
                            })()}
                            <span>{task.assignedToName}</span>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              task.priority === "URGENT"
                                ? "bg-red-100 text-red-800"
                                : task.priority === "HIGH"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-3.5 text-slate-600 font-mono text-[11px]">
                          {formatDate(task.dueDate)}
                        </td>
                        <td className="py-3.5">
                          <select
                            value={task.status}
                            onChange={(e) =>
                              crmStore.updateTaskStatus(task.id, e.target.value as any)
                            }
                            className="bg-slate-100 border border-slate-300 text-slate-800 font-bold rounded-lg px-2 py-1 text-xs"
                          >
                            <option value="TODO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                          </select>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => crmStore.deleteTask(task.id)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Daily Work Reports & Progress Monitoring Hub */}
            <div id="work-reports-monitoring-hub" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-bubt-blue flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">
                        Intern Daily Work Reports & Progress Monitoring
                      </h3>
                      <p className="text-xs text-slate-500">
                        Review daily task logs, logged hours, blockers, and provide direct supervisor feedback
                      </p>
                    </div>
                  </div>
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={selectedInternReportFilter}
                      onChange={(e) => setSelectedInternReportFilter(e.target.value)}
                      className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="ALL">All Interns ({interns.length})</option>
                      {interns.map((intern) => (
                        <option key={intern.id} value={intern.id}>
                          {intern.name} ({intern.position || intern.department})
                        </option>
                      ))}
                    </select>
                  </div>

                  <select
                    value={reportStatusFilter}
                    onChange={(e) => setReportStatusFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl px-2.5 py-2 focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING_REVIEW">Pending Review</option>
                    <option value="ACKNOWLEDGED">Acknowledged</option>
                    <option value="BLOCKERS">Has Blockers</option>
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={reportSearchQuery}
                      onChange={(e) => setReportSearchQuery(e.target.value)}
                      placeholder="Search tasks, blockers..."
                      className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl w-44 focus:outline-none focus:border-bubt-blue"
                    />
                  </div>
                </div>
              </div>

              {/* KPI Summary Cards */}
              {(() => {
                const relevantLogs = workLogs.filter((w) => {
                  if (selectedInternReportFilter !== "ALL" && w.internId !== selectedInternReportFilter) {
                    return false;
                  }
                  return true;
                });
                const totalHours = relevantLogs.reduce((acc, curr) => acc + (curr.timeSpentHours || 0), 0);
                const avgScore = relevantLogs.length
                  ? Math.round(relevantLogs.reduce((acc, curr) => acc + curr.progressPercentage, 0) / relevantLogs.length)
                  : 0;
                const blockersCount = relevantLogs.filter((w) => w.blockers && w.blockers.trim().length > 0).length;
                const pendingReviewCount = relevantLogs.filter((w) => w.status === "PENDING_REVIEW" || !w.status).length;

                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Total Work Reports</div>
                      <div className="text-xl font-black text-slate-900 mt-1 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span>{relevantLogs.length}</span>
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Total Hours Logged</div>
                      <div className="text-xl font-black text-indigo-900 mt-1 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        <span>{totalHours.toFixed(1)} hrs</span>
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Avg Progress Velocity</div>
                      <div className="text-xl font-black text-emerald-700 mt-1 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <span>{avgScore}%</span>
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Action Required</div>
                      <div className="text-xl font-black text-amber-700 mt-1 flex items-center gap-2">
                        {blockersCount > 0 ? (
                          <span className="flex items-center gap-1 text-red-600 text-sm font-bold bg-red-50 px-2 py-0.5 rounded-lg border border-red-100">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {blockersCount} Blockers
                          </span>
                        ) : null}
                        <span className="text-xs text-slate-600 font-semibold">
                          {pendingReviewCount} Unreviewed
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Work Reports Feed */}
              <div className="space-y-4">
                {(() => {
                  const filtered = workLogs.filter((log) => {
                    if (selectedInternReportFilter !== "ALL" && log.internId !== selectedInternReportFilter) {
                      return false;
                    }
                    if (reportStatusFilter === "PENDING_REVIEW" && log.status !== "PENDING_REVIEW" && log.status) {
                      return false;
                    }
                    if (reportStatusFilter === "ACKNOWLEDGED" && log.status !== "ACKNOWLEDGED" && log.status !== "REVIEWED") {
                      return false;
                    }
                    if (reportStatusFilter === "BLOCKERS" && (!log.blockers || log.blockers.trim().length === 0)) {
                      return false;
                    }
                    if (reportSearchQuery.trim()) {
                      const q = reportSearchQuery.toLowerCase();
                      const matchTasks = log.tasksCompleted.toLowerCase().includes(q);
                      const matchBlockers = log.blockers?.toLowerCase().includes(q);
                      const matchName = log.internName.toLowerCase().includes(q);
                      if (!matchTasks && !matchBlockers && !matchName) return false;
                    }
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl p-6">
                        <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <h4 className="font-bold text-sm text-slate-700">No Work Reports Found</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          No daily reports match the current filter criteria. Select another intern or clear search filters.
                        </p>
                      </div>
                    );
                  }

                  return filtered.map((log) => {
                    const internInfo = interns.find((i) => i.id === log.internId);
                    const isAcknowledged = log.status === "ACKNOWLEDGED" || log.status === "REVIEWED";

                    return (
                      <div
                        key={log.id}
                        className={`rounded-2xl border transition-all p-5 space-y-4 ${
                          log.blockers && log.blockers.trim().length > 0
                            ? "bg-amber-50/30 border-amber-200"
                            : isAcknowledged
                            ? "bg-white border-slate-200"
                            : "bg-blue-50/20 border-blue-200 shadow-2xs"
                        }`}
                      >
                        {/* Report Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-bubt-navy text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-2xs">
                              {internInfo?.avatar && internInfo.avatar !== "/logo.png" ? (
                                <img src={internInfo.avatar} alt={log.internName} className="w-full h-full object-cover" />
                              ) : (
                                log.internName.charAt(0)
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-sm text-slate-900">{log.internName}</span>
                                {internInfo?.position && (
                                  <span className="text-[10px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded">
                                    {internInfo.position}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 font-mono">
                                <span>Report Date: {formatDate(log.date)}</span>
                                <span>•</span>
                                <span>Submitted: {formatDateTime(log.submittedAt)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center">
                            {/* Status Badge */}
                            {log.status === "ACKNOWLEDGED" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Acknowledged</span>
                              </span>
                            ) : log.status === "REVIEWED" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                                <Check className="w-3 h-3 text-blue-600" />
                                <span>Reviewed</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                                <Clock className="w-3 h-3 text-amber-600" />
                                <span>Pending Review</span>
                              </span>
                            )}

                            {/* Delete Log Option */}
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm("Are you sure you want to remove this work report?")) {
                                  crmStore.deleteWorkLog(log.id);
                                  setSuccessBanner("Work report deleted.");
                                  setTimeout(() => setSuccessBanner(null), 3000);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                              title="Delete this work log"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Metrics Bar: Hours & Progress Score */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/80 p-3 rounded-xl text-xs">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-500" />
                            <div>
                              <span className="text-slate-500 font-medium">Logged Time: </span>
                              <strong className="text-slate-900 font-bold">{log.timeSpentHours || 7.5} Hours</strong>
                            </div>
                          </div>

                          <div className="sm:col-span-2 space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-medium">Reported Task Velocity:</span>
                              <strong className={`font-black ${
                                log.progressPercentage >= 80
                                  ? "text-emerald-700"
                                  : log.progressPercentage >= 50
                                  ? "text-blue-700"
                                  : "text-amber-700"
                              }`}>
                                {log.progressPercentage}%
                              </strong>
                            </div>
                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  log.progressPercentage >= 80
                                    ? "bg-emerald-500"
                                    : log.progressPercentage >= 50
                                    ? "bg-blue-600"
                                    : "bg-amber-500"
                                }`}
                                style={{ width: `${Math.min(100, Math.max(5, log.progressPercentage))}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Completed Tasks Details */}
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-bubt-blue" />
                            <span>Tasks & Activities Completed</span>
                          </div>
                          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-line shadow-2xs">
                            {log.tasksCompleted}
                          </div>
                        </div>

                        {/* Blocker Alert (if present) */}
                        {log.blockers && log.blockers.trim().length > 0 && (
                          <div className="p-3 bg-red-50/80 border border-red-200 rounded-xl space-y-1">
                            <div className="text-[11px] font-extrabold text-red-800 flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                              <span>Intern Flagged Blocker / Assistance Required</span>
                            </div>
                            <p className="text-xs text-red-950 font-medium leading-relaxed">
                              {log.blockers}
                            </p>
                          </div>
                        )}

                        {/* Supervisor Feedback & Management Remarks */}
                        <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-bubt-navy" />
                              <span>Supervisor Remarks & Direct Feedback</span>
                            </span>
                            {log.reviewedBy && (
                              <span className="text-[10px] text-slate-500 font-mono">
                                Reviewed by {log.reviewedBy} on {formatDate(log.reviewedAt || log.submittedAt)}
                              </span>
                            )}
                          </div>

                          {log.adminFeedback && (
                            <div className="p-2.5 bg-blue-50/80 border border-blue-200 rounded-lg text-xs text-blue-950 leading-relaxed font-medium">
                              "{log.adminFeedback}"
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={
                                adminFeedbackInputs[log.id] !== undefined
                                  ? adminFeedbackInputs[log.id]
                                  : log.adminFeedback || ""
                              }
                              onChange={(e) =>
                                setAdminFeedbackInputs((prev) => ({
                                  ...prev,
                                  [log.id]: e.target.value,
                                }))
                              }
                              placeholder="Type supervisor feedback or directions for this intern..."
                              className="flex-1 bg-white border border-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-bubt-blue"
                            />

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSaveWorkLogFeedback(log.id, undefined, "ACKNOWLEDGED")}
                                className="px-3 py-2 bg-bubt-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs"
                              >
                                <Send className="w-3 h-3" />
                                <span>Save & Acknowledge</span>
                              </button>

                              {!isAcknowledged && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveWorkLogFeedback(log.id, log.adminFeedback || "Report reviewed and approved.", "ACKNOWLEDGED")}
                                  className="px-2.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-2xs"
                                  title="Quick 1-click acknowledge"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>1-Click Sign Off</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Leave Applications Approval Workflow */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Intern Leave Requests</h3>
                <p className="text-xs text-slate-500">Review, approve, or decline student intern leaves</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Intern</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Dates</th>
                      <th className="pb-3">Reason</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 font-bold text-slate-900">{leave.internName}</td>
                        <td className="py-3.5 font-semibold text-bubt-navy">{leave.leaveType}</td>
                        <td className="py-3.5 text-slate-600 font-mono text-[11px]">
                          {leave.startDate} to {leave.endDate} ({leave.totalDays}d)
                        </td>
                        <td className="py-3.5 text-slate-700 max-w-xs">{leave.reason}</td>
                        <td className="py-3.5">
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
                        <td className="py-3.5 text-right">
                          {leave.status === "PENDING" ? (
                            <button
                              onClick={() => {
                                setSelectedLeaveForReview(leave);
                                setIsLeaveModalOpen(true);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-bubt-navy text-white text-xs font-bold hover:bg-blue-900"
                            >
                              Review
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Decided</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COURSE CATALOG BUILDER */}
        {activeTab === "COURSES" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Vocational & Language Course Catalog</h2>
                <p className="text-xs text-slate-500">
                  Manage curriculum, tuition fees, batch schedules, and copy direct application links
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={courseCategoryFilter}
                  onChange={(e) => setCourseCategoryFilter(e.target.value)}
                  className="bg-slate-100 border border-slate-300 text-xs font-semibold rounded-xl px-3 py-2 text-slate-700"
                >
                  <option value="ALL">All Categories</option>
                  <option value="IT">IT & Software</option>
                  <option value="IELTS">IELTS & Language</option>
                  <option value="CREATIVE">Creative Design</option>
                  <option value="AI_DATA">AI & Data</option>
                  <option value="GOVT">Govt / Freelancing</option>
                </select>

                <button
                  onClick={() => {
                    setSelectedCourseForEdit(null);
                    setIsCourseModalOpen(true);
                  }}
                  className="px-4 py-2 bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add New Course</span>
                </button>
              </div>
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses
                .filter((c) => courseCategoryFilter === "ALL" || c.category === courseCategoryFilter)
                .map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                          {course.code}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-bubt-blue px-2 py-0.5 rounded">
                          {course.category}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-bubt-navy transition-colors">
                        {course.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>

                      <div className="space-y-1 text-xs text-slate-600 pt-1">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{course.schedule}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{normalizeCourseHours(course.duration, course.totalHours, course.code)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Standard Fee</div>
                          <div className="text-sm font-black text-slate-900">{formatBDT(course.fees)}</div>
                        </div>

                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Enrollment</div>
                          <div className="text-xs font-bold text-emerald-600">
                            {course.enrolledCount} / {course.seats} Seats
                          </div>
                        </div>
                      </div>

                      {/* Action buttons including share link */}
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyCourseLink(course.id)}
                          className="w-full py-1.5 bg-blue-50 hover:bg-blue-100 text-bubt-blue font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-blue-200"
                        >
                          {copiedCourseId === course.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Link Copied!</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Copy Direct Application Link</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedCourseForEdit(course);
                              setIsCourseModalOpen(true);
                            }}
                            className="flex-1 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => crmStore.deleteCourse(course.id)}
                            className="p-1.5 rounded-xl text-red-500 hover:bg-red-50 border border-slate-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 4: ADMISSIONS PIPELINE */}
        {activeTab === "ADMISSIONS" && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Student Admissions Pipeline</h2>
                <p className="text-xs text-slate-500">
                  1-Click confirm admission and dispatch branded PDF money receipts
                </p>
              </div>

              {/* Search & Filter bar */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Search candidate name, phone, BUBT ID..."
                    className="bg-slate-50 border border-slate-300 text-xs rounded-xl pl-9 pr-3 py-2 w-64 focus:bg-white focus:ring-2 focus:ring-bubt-blue"
                  />
                </div>

                <select
                  value={appFilterStatus}
                  onChange={(e) => setAppFilterStatus(e.target.value)}
                  className="bg-slate-50 border border-slate-300 text-xs font-semibold rounded-xl px-3 py-2 text-slate-700"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending Only</option>
                  <option value="REVIEWED">Reviewed</option>
                  <option value="ADMITTED">Admitted / Paid</option>
                </select>
              </div>
            </div>

            {/* Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-4">App ID & Date</th>
                      <th className="p-4">Candidate Information</th>
                      <th className="p-4">Applied Course</th>
                      <th className="p-4">Fee Structure</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Admit / Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <div className="font-mono font-bold text-bubt-navy">{app.applicationNo}</div>
                          <div className="text-[10px] text-slate-400">{formatDate(app.appliedAt)}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-900 text-sm">{app.fullName}</div>
                          <div className="text-[11px] text-slate-500">{app.phone} • {app.email}</div>
                          {app.bubtStudentId && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded mt-1 inline-block">
                              BUBT ID: {app.bubtStudentId}
                            </span>
                          )}
                        </td>
                        <td className="p-4 max-w-xs">
                          <div className="font-semibold text-slate-800">{app.courseName}</div>
                          <div className="text-[11px] text-slate-500">{app.preferredBatch}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-black text-slate-900">{formatBDT(app.courseFee)}</div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              app.status === "ADMITTED"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : app.status === "REVIEWED"
                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                : "bg-amber-100 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {app.status === "ADMITTED" ? (
                            <div className="flex flex-col items-end gap-1.5 ml-auto">
                              {certificates.some((c) => c.studentAppId === app.id) ? (
                                <Link
                                  href={`/verify?id=${certificates.find((c) => c.studentAppId === app.id)?.certificateId}`}
                                  target="_blank"
                                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 shadow-2xs"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{certificates.find((c) => c.studentAppId === app.id)?.certificateId} ↗</span>
                                </Link>
                              ) : (
                                <button
                                  onClick={() => {
                                    setSelectedAppForCert(app);
                                    setIsIssueCertModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs"
                                >
                                  <Award className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Issue Certificate</span>
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  const inv = invoices.find((i) => i.id === app.invoiceId || i.studentAppId === app.id);
                                  if (inv) generateInvoicePDF(inv, app);
                                }}
                                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] flex items-center gap-1 border border-slate-200"
                              >
                                <FileDown className="w-3 h-3 text-bubt-blue" />
                                <span>Download PDF Invoice</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedAppForInvoice(app);
                                setIsInvoiceModalOpen(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs flex items-center gap-1.5 ml-auto shadow-md"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              <span>Confirm Admission & Invoice</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: INVOICES & RECEIPTS */}
        {activeTab === "INVOICES" && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Official Money Receipts Ledger</h2>
                <p className="text-xs text-slate-500">
                  Total collected tuition: <strong>{formatBDT(totalTuitionRevenue)}</strong> across {invoices.length} invoices
                </p>
              </div>

              <button
                onClick={handleExportExecutiveReport}
                className="px-4 py-2 rounded-xl bg-bubt-navy text-white text-xs font-bold hover:bg-blue-900 flex items-center gap-1.5 shadow"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Export Financial Summary PDF</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Invoice No & Date</th>
                      <th className="p-4">Student Details</th>
                      <th className="p-4">Course Enrolled</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Amount Paid</th>
                      <th className="p-4">Due Balance</th>
                      <th className="p-4 text-right">PDF Money Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4">
                          <div className="font-mono font-bold text-bubt-navy">{inv.invoiceNumber}</div>
                          <div className="text-[10px] text-slate-400">{formatDate(inv.issuedAt)}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-900">{inv.studentName}</div>
                          <div className="text-[11px] text-slate-500">{inv.studentPhone}</div>
                        </td>
                        <td className="p-4 max-w-xs font-medium text-slate-800">
                          {inv.courseName}
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {inv.paymentMethod}
                          </span>
                          {inv.transactionId && (
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {inv.transactionId}
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-black text-emerald-600">
                          {formatBDT(inv.paidAmount)}
                        </td>
                        <td className="p-4 font-bold text-slate-600">
                          {inv.dueAmount > 0 ? (
                            <span className="text-amber-600">{formatBDT(inv.dueAmount)}</span>
                          ) : (
                            <span className="text-emerald-700">PAID IN FULL</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => generateInvoicePDF(inv)}
                            className="px-3.5 py-1.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs flex items-center gap-1.5 ml-auto shadow-2xs"
                          >
                            <FileDown className="w-3.5 h-3.5 text-amber-300" />
                            <span>Download PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CERTIFICATES & VERIFICATION */}
        {activeTab === "CERTIFICATES" && (
          <div className="space-y-6 animate-in fade-in duration-200 font-sans">
            {/* Top Certificate Header Banner */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-1.5 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>BUBT TAFE Verification Authority</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight font-bangla">
                  সার্টিফিকেট ইস্যু ও ভেরিফিকেশন ম্যানেজমেন্ট
                </h2>
                <p className="text-xs text-slate-500 font-bangla">
                  কোর্স সম্পন্নকারী শিক্ষার্থীদের সার্টিফিকেট প্রদান এবং ওয়েবসাইটে তাৎক্ষণিক সত্যতা যাচাইকরণ পোর্টাল
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-bangla">
                <Link
                  href="/verify"
                  target="_blank"
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 border border-slate-200 shadow-2xs transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
                  <span>পাবলিক ভেরিফিকেশন পোর্টাল ↗</span>
                </Link>

                <button
                  onClick={() => setIsManualCertModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Plus className="w-3.5 h-3.5 text-white" />
                  <span>কাস্টম সার্টিফিকেট ইস্যু করুন</span>
                </button>
              </div>
            </div>

            {/* 4 Metric / KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 font-bangla">মোট ভেরিফাইড সার্টিফিকেট</span>
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 font-sans">
                  {certificates.length}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium font-bangla">
                  ওয়েবসাইটে তাৎক্ষণিক যাচাইযোগ্য
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 font-bangla">পরবর্তী সার্টিফিকেট সিরিয়াল</span>
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-bubt-blue flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-base sm:text-lg font-black text-bubt-navy font-mono">
                  {crmStore.getNextCertificateId()}
                </div>
                <div className="text-[11px] text-slate-400 font-bangla">
                  নতুন ছাত্রছাত্রীদের জন্য স্বয়ংক্রিয় সিরিয়াল
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 font-bangla">পূর্ববর্তী সিডেড ডাটাবেস</span>
                  <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 font-sans">
                  346
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  333 Students + 13 Interns
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 font-bangla">মেধা স্থান ও বিশেষ সম্মাননা</span>
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-amber-600 font-sans">
                  {certificates.filter((c) => Boolean(c.position)).length}
                </div>
                <div className="text-[11px] text-slate-500 font-bangla">
                  1st, 2nd ও 3rd স্থান অর্জনকারী
                </div>
              </div>
            </div>

            {/* Section 1: Quick Issue from Enrolled / Admitted Students */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900 font-bangla flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>কোর্স সম্পন্নকারী শিক্ষার্থীকে সার্টিফিকেট প্রদান করুন</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-bangla">
                    ভর্তিকৃত শিক্ষার্থীদের তালিকা থেকে কোর্স সমাপ্ত হলে ১-ক্লিকে অফিসিয়াল সার্টিফিকেট ইস্যু করুন
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
                  {applications.length} জন নিবন্ধিত শিক্ষার্থী
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider font-bangla">
                    <tr>
                      <th className="p-3">আবেদন নম্বর</th>
                      <th className="p-3">শিক্ষার্থীর নাম ও যোগাযোগ</th>
                      <th className="p-3">কোর্স প্রোগ্রাম</th>
                      <th className="p-3">ভর্তি স্ট্যাটাস</th>
                      <th className="p-3">সার্টিফিকেট স্ট্যাটাস</th>
                      <th className="p-3 text-right">একশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bangla">
                    {applications.slice(0, 8).map((app) => {
                      const issuedCert = certificates.find((c) => c.studentAppId === app.id);
                      return (
                        <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3 font-mono font-bold text-bubt-navy">
                            {app.applicationNo}
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{app.fullName}</div>
                            <div className="text-[11px] text-slate-500 font-sans">{app.phone} • {app.email}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-800">{app.courseName}</div>
                            <div className="text-[10px] text-slate-400">{app.preferredBatch}</div>
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              app.status === "ADMITTED" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="p-3">
                            {issuedCert ? (
                              <div className="flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[11px]">
                                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{issuedCert.certificateId}</span>
                                </span>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">সার্টিফিকেট অপেক্ষমান</span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            {issuedCert ? (
                              <Link
                                href={`/verify?id=${issuedCert.certificateId}`}
                                target="_blank"
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 border border-slate-200"
                              >
                                <ExternalLink className="w-3 h-3 text-slate-600" />
                                <span>যাচাই দেখুন ↗</span>
                              </Link>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedAppForCert(app);
                                  setIsIssueCertModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs"
                              >
                                <Award className="w-3.5 h-3.5 text-amber-300" />
                                <span>কোর্স সম্পন্ন ও ইস্যু করুন</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 2: Complete Certificate Directory & Search */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2">
                <div>
                  <h3 className="text-base font-black text-slate-900 font-bangla flex items-center gap-2">
                    <Award className="w-5 h-5 text-bubt-blue" />
                    <span>সার্টিফিকেট ডিরেক্টরি ও অনুসন্ধান ({
                      certificates.filter((c) => {
                        const q = certSearch.trim().toLowerCase();
                        const matchesSearch =
                          !q ||
                          c.certificateId.toLowerCase().includes(q) ||
                          c.studentName.toLowerCase().includes(q) ||
                          c.courseName.toLowerCase().includes(q) ||
                          (c.position && c.position.toLowerCase().includes(q));

                        const matchesCourse =
                          certFilterCourse === "ALL" ||
                          c.courseName.toLowerCase().includes(certFilterCourse.toLowerCase());

                        return matchesSearch && matchesCourse;
                      }).length
                    })</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-bangla">
                    সার্টিফিকেট আইডি (যেমন TAFE-25-BUBT-00001 বা 00334), শিক্ষার্থীর নাম অথবা কোর্স দিয়ে খুঁজুন
                  </p>
                </div>

                {/* Search & Course Filter */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={certSearch}
                      onChange={(e) => setCertSearch(e.target.value)}
                      placeholder="আইডি বা নাম দিয়ে খুঁজুন..."
                      className="bg-slate-50 border border-slate-300 text-xs rounded-xl pl-9 pr-3 py-2 w-56 sm:w-64 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                    />
                  </div>

                  <select
                    value={certFilterCourse}
                    onChange={(e) => setCertFilterCourse(e.target.value)}
                    className="bg-slate-50 border border-slate-300 text-xs font-semibold rounded-xl px-3 py-2 text-slate-700 font-bangla"
                  >
                    <option value="ALL">সকল কোর্স প্রোগ্রাম ({certificates.length})</option>
                    <option value="Internship">ইন্টার্নশিপ সার্টিফিকেট ({certificates.filter(c => c.isIntern || c.certificateId.startsWith("TAFE-BUBT-CERT")).length})</option>
                    <option value="Computer Application">Computer Application</option>
                    <option value="Graphics Design">Graphics Design</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Spoken English">Spoken English</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider sticky top-0 z-10 font-bangla">
                      <tr>
                        <th className="p-3.5">সার্টিফিকেট আইডি</th>
                        <th className="p-3.5">শিক্ষার্থীর নাম</th>
                        <th className="p-3.5">কোর্স ও ব্যাপ্তি</th>
                        <th className="p-3.5">ইস্যুর তারিখ ও ভেন্যু</th>
                        <th className="p-3.5">স্থান / সম্মাননা</th>
                        <th className="p-3.5">স্ট্যাটাস</th>
                        <th className="p-3.5 text-right">একশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bangla">
                      {certificates
                        .filter((c) => {
                          const q = certSearch.trim().toLowerCase();
                          const matchesSearch =
                            !q ||
                            c.certificateId.toLowerCase().includes(q) ||
                            c.studentName.toLowerCase().includes(q) ||
                            c.courseName.toLowerCase().includes(q) ||
                            (c.position && c.position.toLowerCase().includes(q));

                          const matchesCourse =
                            certFilterCourse === "ALL" ||
                            (certFilterCourse === "Internship"
                              ? (c.isIntern || c.certificateId.startsWith("TAFE-BUBT-CERT"))
                              : c.courseName.toLowerCase().includes(certFilterCourse.toLowerCase()));

                          return matchesSearch && matchesCourse;
                        })
                        .slice(0, 100)
                        .map((cert) => (
                          <tr key={cert.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-3.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-black text-bubt-navy text-xs sm:text-sm">
                                  {cert.certificateId}
                                </span>
                                <button
                                  onClick={() => handleCopyCertUrl(cert.certificateId)}
                                  title="লিংক কপি করুন"
                                  className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-700"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            <td className="p-3.5">
                              <div className="font-bold text-slate-900 text-sm">{cert.studentName}</div>
                              {cert.studentPhone && (
                                <div className="text-[10px] text-slate-400 font-sans">{cert.studentPhone}</div>
                              )}
                            </td>
                            <td className="p-3.5">
                              <div className="font-semibold text-slate-800">{cert.courseName}</div>
                              <div className="text-[11px] text-slate-500 font-sans">{cert.courseDuration}</div>
                            </td>
                            <td className="p-3.5">
                              <div className="font-medium text-slate-700">{cert.issueDate}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-xs">{cert.venue}</div>
                            </td>
                            <td className="p-3.5">
                              {cert.isIntern || cert.certificateId.startsWith("TAFE-BUBT-CERT") ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-bold text-[10px] border border-blue-300 shadow-2xs font-sans">
                                  <Briefcase className="w-3 h-3 text-blue-600" />
                                  <span>{cert.position || "Executive Intern"}</span>
                                </span>
                              ) : cert.position ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-300 shadow-2xs font-sans">
                                  <Sparkles className="w-3 h-3 text-amber-600" />
                                  <span>{cert.position} Position</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[10px]">সাধারণ</span>
                              )}
                            </td>
                            <td className="p-3.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 font-sans">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>{cert.status}</span>
                              </span>
                            </td>
                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  href={`/verify?id=${encodeURIComponent(cert.certificateId)}`}
                                  target="_blank"
                                  className="px-3 py-1.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs flex items-center gap-1 shadow-2xs"
                                >
                                  <ExternalLink className="w-3 h-3 text-amber-300" />
                                  <span>যাচাই ↗</span>
                                </Link>

                                <button
                                  onClick={() => handleDeleteCertificate(cert.id, cert.certificateId)}
                                  title="সার্টিফিকেট বাতিল"
                                  className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {certificates.filter((c) => {
                  const q = certSearch.trim().toLowerCase();
                  const matchesSearch =
                    !q ||
                    c.certificateId.toLowerCase().includes(q) ||
                    c.studentName.toLowerCase().includes(q) ||
                    c.courseName.toLowerCase().includes(q) ||
                    (c.position && c.position.toLowerCase().includes(q));

                  const matchesCourse =
                    certFilterCourse === "ALL" ||
                    c.courseName.toLowerCase().includes(certFilterCourse.toLowerCase());

                  return matchesSearch && matchesCourse;
                }).length > 100 && (
                  <div className="p-3 bg-slate-50 text-center text-xs text-slate-500 font-bangla border-t border-slate-200">
                    প্রথম ১০০টি রেকর্ড প্রদর্শিত হচ্ছে। নির্দিষ্ট শিক্ষার্থী বা আইডি দেখতে উপরে সার্চ করুন।
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: LANDING PAGE CMS */}
        {activeTab === "LANDING_CMS" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* CMS Top Header */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-bubt-blue text-[11px] font-bold uppercase tracking-wider mb-1.5 border border-blue-200">
                  <Palette className="w-3.5 h-3.5" />
                  <span>Public Landing Page CMS</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  BUBT TAFE Training Center Customizer
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update cover image, live notice board announcements, and About Training Center content in real time.
                </p>
              </div>

              <div className="flex items-center flex-wrap gap-2.5">
                <a
                  href="/"
                  target="_blank"
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-600" />
                  <span>Preview Live Page</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                <button
                  onClick={handleResetLandingSettings}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>

                <button
                  onClick={handleSaveLandingSettings}
                  className="px-5 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4 text-amber-300" />
                  <span>Save All Changes</span>
                </button>
              </div>
            </div>

            {/* Sub-tab Navigation */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-200/60 p-1.5 rounded-2xl w-fit">
              <button
                onClick={() => setCmsSubTab("HERO")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  cmsSubTab === "HERO"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Cover Image &amp; Hero</span>
              </button>

              <button
                onClick={() => setCmsSubTab("NOTICES")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  cmsSubTab === "NOTICES"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notice Board ({notices.length})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("ABOUT")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  cmsSubTab === "ABOUT"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                <span>About Training Center</span>
              </button>

              <button
                onClick={() => setCmsSubTab("TEAM")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  cmsSubTab === "TEAM"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>Our Team ({(landingSettings.team?.members || []).length})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("SHOWCASE")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  cmsSubTab === "SHOWCASE"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-rose-600" />
                <span>Campus &amp; Lab Slides ({(landingSettings.showcase?.slides || []).length})</span>
              </button>

              <button
                onClick={() => setCmsSubTab("POPUP")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  cmsSubTab === "POPUP"
                    ? "bg-white text-bubt-navy shadow-xs font-extrabold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>IELTS Mock Popup</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    landingSettings.ieltsPopup?.enabled !== false ? "bg-emerald-500 ring-2 ring-emerald-200" : "bg-slate-300"
                  }`}
                  title={landingSettings.ieltsPopup?.enabled !== false ? "Popup Active on Homepage" : "Popup Disabled"}
                />
              </button>
            </div>

            {/* SUBTAB 1: HERO & COVER IMAGE */}
            {cmsSubTab === "HERO" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Form: Cover Image & Hero Text */}
                <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-bubt-blue" />
                      Hero Banner & Cover Image Settings
                    </h3>
                    <span className="text-[11px] text-slate-500">Auto-persisted to landing page</span>
                  </div>

                  {/* Cover Image URL Input + Local File Upload */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 block">
                        Cover Image Source / URL
                      </label>
                      <label className="cursor-pointer text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Custom Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result) {
                                  setLandingSettings({
                                    ...landingSettings,
                                    coverImage: event.target.result as string,
                                  });
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={landingSettings.coverImage}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          coverImage: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-bubt-blue/30 focus:border-bubt-blue font-mono"
                      placeholder="/hero-student.jpg or https://images..."
                    />

                    {/* Fast Image Presets */}
                    <div className="pt-1">
                      <span className="text-[10px] font-bold text-slate-400 block mb-1.5 uppercase tracking-wider">
                        Quick Preset Images:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          {
                            label: "BUBT Student Official - Mishat (Primary)",
                            url: "/hero-student.jpg",
                          },
                          {
                            label: "Students Group",
                            url: "/students-real.jpg",
                          },
                          {
                            label: "Modern IT Lab",
                            url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80",
                          },
                          {
                            label: "Academic Campus",
                            url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80",
                          },
                          {
                            label: "AI & Tech Workshop",
                            url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80",
                          },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setLandingSettings({
                                ...landingSettings,
                                coverImage: preset.url,
                              })
                            }
                            className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all ${
                              landingSettings.coverImage === preset.url
                                ? "bg-blue-50 border-bubt-blue text-bubt-navy font-bold"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Cover Image Caption
                    </label>
                    <input
                      type="text"
                      value={landingSettings.coverImageCaption || ""}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          coverImageCaption: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue"
                      placeholder="e.g. BUBT TAFE Training Center Practical Lab"
                    />
                  </div>

                  {/* Hero Badge */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Hero Badge Text
                    </label>
                    <input
                      type="text"
                      value={landingSettings.heroBadge}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          heroBadge: e.target.value,
                          heroBadge_en: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue"
                    />
                  </div>

                  {/* Hero Headlines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">
                        Hero Main Headline
                      </label>
                      <input
                        type="text"
                        value={landingSettings.heroTitle1}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            heroTitle1: e.target.value,
                            heroTitle1_en: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">
                        Hero Sub-Headline
                      </label>
                      <input
                        type="text"
                        value={landingSettings.heroTitle2}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            heroTitle2: e.target.value,
                            heroTitle2_en: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue text-bubt-navy font-bold"
                      />
                    </div>
                  </div>

                  {/* Hero Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Hero Description Paragraph
                    </label>
                    <textarea
                      rows={3}
                      value={landingSettings.heroDesc}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          heroDesc: e.target.value,
                          heroDesc_en: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue"
                    />
                  </div>

                  {/* Notice Ticker Switch */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        Notice Ticker Bar
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Display active announcements ticker bar above the hero section
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLandingSettings({
                          ...landingSettings,
                          noticeTickerEnabled: !landingSettings.noticeTickerEnabled,
                        })
                      }
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
                        landingSettings.noticeTickerEnabled
                          ? "bg-emerald-600 justify-end"
                          : "bg-slate-300 justify-start"
                      }`}
                    >
                      <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                    </button>
                  </div>

                  <button
                    onClick={handleSaveLandingSettings}
                    className="w-full py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4 text-amber-300" />
                    <span>Save Hero & Cover Settings</span>
                  </button>
                </div>

                {/* Right Preview Card */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 sticky top-24">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-black text-slate-900">
                        Live Hero Cover Preview
                      </span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                        Real-time
                      </span>
                    </div>

                    {/* Preview Box */}
                    <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-inner bg-slate-900">
                      <div className="relative aspect-video w-full overflow-hidden bg-slate-800 flex items-center justify-center">
                        <img
                          src={landingSettings.coverImage}
                          alt="Cover Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/students-real.jpg";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                          <span className="text-[10px] uppercase font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded w-fit mb-1">
                            {landingSettings.heroBadge}
                          </span>
                          <h4 className="font-extrabold text-sm leading-snug">
                            {landingSettings.heroTitle1}
                          </h4>
                          <h5 className="font-bold text-xs text-amber-300">
                            {landingSettings.heroTitle2}
                          </h5>
                        </div>
                      </div>
                      {landingSettings.coverImageCaption && (
                        <div className="bg-slate-900 p-2.5 text-center text-[10px] text-slate-400 font-medium">
                          {landingSettings.coverImageCaption}
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 text-[11px] text-blue-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        Live Landing Page Sync
                      </div>
                      <p className="text-blue-800/80 leading-relaxed">
                        Whenever you click "Save All Changes", this image and title appear immediately on the public website for prospective students and visitors.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 2: NOTICE BOARD ANNOUNCEMENTS */}
            {cmsSubTab === "NOTICES" && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <Bell className="w-4 h-4 text-bubt-blue" />
                        Training Center Notice Board & Announcements
                      </h3>
                      <p className="text-xs text-slate-500">
                        Notices are highlighted on the landing page ticker, hero banner, and notice modal.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenNoticeModal()}
                      className="px-4 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4 text-amber-300" />
                      <span>Create New Notice</span>
                    </button>
                  </div>

                  {/* Notice Form Drawer / Inline Box */}
                  {isNoticeFormOpen && (
                    <form
                      onSubmit={handleSaveNotice}
                      className="bg-blue-50/60 p-5 rounded-2xl border border-blue-200 space-y-4 animate-in fade-in"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-bubt-navy flex items-center gap-1.5">
                          <Megaphone className="w-4 h-4" />
                          {editingNoticeId ? "Edit Notice" : "Compose New Announcement"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsNoticeFormOpen(false)}
                          className="text-xs text-slate-400 hover:text-slate-700 font-bold"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 space-y-1">
                          <label className="text-xs font-bold text-slate-700 block">Notice Title</label>
                          <input
                            type="text"
                            required
                            value={noticeTitle}
                            onChange={(e) => setNoticeTitle(e.target.value)}
                            placeholder="e.g. নতুন ব্যাচে ভর্তি শুরু: আসন সীমিত"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block">Category</label>
                          <select
                            value={noticeCategory}
                            onChange={(e) => setNoticeCategory(e.target.value as NoticeCategory)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-bubt-blue"
                          >
                            <option value="ADMISSION">ADMISSION (ভর্তি)</option>
                            <option value="EXAM">EXAM (পরীক্ষা / IELTS)</option>
                            <option value="EVENT">EVENT (সেমিনার / ইভেন্ট)</option>
                            <option value="GENERAL">GENERAL (সাধারণ নোটিশ)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">Notice Details / Content</label>
                        <textarea
                          required
                          rows={3}
                          value={noticeContent}
                          onChange={(e) => setNoticeContent(e.target.value)}
                          placeholder="বিস্তারিত নোটিশ বা নির্দেশনা লিখুন..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block">Button Link (Optional)</label>
                          <input
                            type="text"
                            value={noticeLink}
                            onChange={(e) => setNoticeLink(e.target.value)}
                            placeholder="/apply or #courses"
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-bubt-blue font-mono"
                          />
                        </div>

                        <div className="flex items-center gap-4 pt-4 sm:pt-2">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                            <input
                              type="checkbox"
                              checked={noticeIsPinned}
                              onChange={(e) => setNoticeIsPinned(e.target.checked)}
                              className="rounded text-bubt-navy focus:ring-bubt-blue w-4 h-4"
                            />
                            <span>Pin to Top of Notice Board</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsNoticeFormOpen(false)}
                          className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs shadow-md"
                        >
                          {editingNoticeId ? "Save Notice Updates" : "Publish Notice"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Notices List */}
                  <div className="space-y-3">
                    {notices.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs font-medium">
                        No notices found. Click "Create New Notice" to add one.
                      </div>
                    ) : (
                      notices.map((notice) => (
                        <div
                          key={notice.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            notice.isActive
                              ? "bg-white border-slate-200/90 shadow-2xs hover:border-slate-300"
                              : "bg-slate-50/70 border-slate-200 opacity-60"
                          }`}
                        >
                          <div className="space-y-1.5 max-w-2xl">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                                  notice.category === "ADMISSION"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : notice.category === "EXAM"
                                    ? "bg-purple-50 text-purple-700 border border-purple-200"
                                    : notice.category === "EVENT"
                                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                                    : "bg-blue-50 text-bubt-blue border border-blue-200"
                                }`}
                              >
                                {notice.category}
                              </span>

                              {notice.isPinned && (
                                <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                                  PINNED
                                </span>
                              )}

                              <span className="text-[11px] text-slate-400 font-mono">
                                {notice.date}
                              </span>

                              {!notice.isActive && (
                                <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded">
                                  HIDDEN
                                </span>
                              )}
                            </div>

                            <h4 className="font-extrabold text-sm text-slate-900 font-bangla">
                              {notice.title}
                            </h4>
                            <p className="text-xs text-slate-600 font-bangla line-clamp-2">
                              {notice.content}
                            </p>
                          </div>

                          {/* Notice Action Buttons */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleNoticeStatus(notice.id)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                                notice.isActive
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                                  : "bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {notice.isActive ? "Active" : "Inactive"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenNoticeModal(notice)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteNotice(notice.id)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 3: ABOUT TRAINING CENTER CONTENT */}
            {cmsSubTab === "ABOUT" && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <LayoutTemplate className="w-4 h-4 text-bubt-blue" />
                      About BUBT TAFE Training Center Content Editor
                    </h3>
                    <p className="text-xs text-slate-500">
                      Customize the mission, vision, facility pillars, and descriptive copy of the Training Center.
                    </p>
                  </div>

                  <button
                    onClick={handleSaveLandingSettings}
                    className="px-5 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Check className="w-4 h-4 text-amber-300" />
                    <span>Save About Content</span>
                  </button>
                </div>

                {/* Main Titles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Section Badge Text</label>
                    <input
                      type="text"
                      value={landingSettings.aboutTrainingCenter.badge}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            badge: e.target.value,
                            badge_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue font-bangla"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Main Heading</label>
                    <input
                      type="text"
                      value={landingSettings.aboutTrainingCenter.title}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            title: e.target.value,
                            title_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue font-bangla font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Subtitle (English)</label>
                    <input
                      type="text"
                      value={landingSettings.aboutTrainingCenter.subtitle}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            subtitle: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue"
                    />
                  </div>
                </div>

                {/* Paragraphs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Primary Description Paragraph
                    </label>
                    <textarea
                      rows={4}
                      value={landingSettings.aboutTrainingCenter.mainDescription}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            mainDescription: e.target.value,
                            mainDescription_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue font-bangla"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      Secondary Description Paragraph
                    </label>
                    <textarea
                      rows={4}
                      value={landingSettings.aboutTrainingCenter.secondaryDescription}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            secondaryDescription: e.target.value,
                            secondaryDescription_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-bubt-blue font-bangla"
                    />
                  </div>
                </div>

                {/* Mission & Vision */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-1.5">
                    <label className="text-xs font-black text-bubt-navy block">
                      Training Center Mission Statement
                    </label>
                    <textarea
                      rows={3}
                      value={landingSettings.aboutTrainingCenter.mission}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            mission: e.target.value,
                            mission_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-blue-200 text-xs bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1.5">
                    <label className="text-xs font-black text-amber-900 block">
                      Training Center Vision Statement
                    </label>
                    <textarea
                      rows={3}
                      value={landingSettings.aboutTrainingCenter.vision}
                      onChange={(e) =>
                        setLandingSettings({
                          ...landingSettings,
                          aboutTrainingCenter: {
                            ...landingSettings.aboutTrainingCenter,
                            vision: e.target.value,
                            vision_en: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:border-amber-600 font-bangla"
                    />
                  </div>
                </div>

                {/* Facilities & Features */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Key Training Center Facilities & Pillars (4 Display Cards)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {landingSettings.aboutTrainingCenter.facilities.map((fac, idx) => (
                      <div
                        key={fac.id || idx}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-bubt-blue uppercase bg-blue-50 px-2 py-0.5 rounded">
                            Facility #{idx + 1}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={fac.title}
                          onChange={(e) => {
                            const newFacs = [...landingSettings.aboutTrainingCenter.facilities];
                            newFacs[idx].title = e.target.value;
                            setLandingSettings({
                              ...landingSettings,
                              aboutTrainingCenter: {
                                ...landingSettings.aboutTrainingCenter,
                                facilities: newFacs,
                              },
                            });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-bubt-blue font-bangla font-bold"
                          placeholder="Pillar Title"
                        />
                        <textarea
                          rows={2}
                          value={fac.description}
                          onChange={(e) => {
                            const newFacs = [...landingSettings.aboutTrainingCenter.facilities];
                            newFacs[idx].description = e.target.value;
                            setLandingSettings({
                              ...landingSettings,
                              aboutTrainingCenter: {
                                ...landingSettings.aboutTrainingCenter,
                                facilities: newFacs,
                              },
                            });
                          }}
                          className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                          placeholder="Pillar Description"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={handleSaveLandingSettings}
                    className="px-6 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-amber-300" />
                    <span>Save All About Center Changes</span>
                  </button>
                </div>
              </div>
            )}

            {/* SUBTAB: TEAM */}
            {cmsSubTab === "TEAM" && (
              <div className="space-y-6">
                {/* Team Section Header Settings */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-bubt-blue flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900">
                          টিম সেকশন হেডার ও সেটিংস (Our Team Header Settings)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Customize the team section title, badge, and subtitles displayed on the public landing page.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveLandingSettings}
                      className="px-4 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <Check className="w-4 h-4 text-amber-300" />
                      <span>Save Section Headers</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Badge (বাংলা)</label>
                      <input
                        type="text"
                        value={landingSettings.team?.badge || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            team: {
                              ...(landingSettings.team || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                members: [],
                              }),
                              badge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                        placeholder="আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Badge (English)</label>
                      <input
                        type="text"
                        value={landingSettings.team?.badge_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            team: {
                              ...(landingSettings.team || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                members: [],
                              }),
                              badge_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                        placeholder="Meet Our Officials, Interns & Certified Trainers"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Main Title (বাংলা)</label>
                      <input
                        type="text"
                        value={landingSettings.team?.title || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            team: {
                              ...(landingSettings.team || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                members: [],
                              }),
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla font-bold"
                        placeholder="দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Main Title (English)</label>
                      <input
                        type="text"
                        value={landingSettings.team?.title_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            team: {
                              ...(landingSettings.team || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                members: [],
                              }),
                              title_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans font-bold"
                        placeholder="Empowering Careers with Expert Leadership & Mentorship"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700 block">Section Subtitle / Description (English / বাংলা)</label>
                      <textarea
                        rows={2}
                        value={landingSettings.team?.subtitle_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            team: {
                              ...(landingSettings.team || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                members: [],
                              }),
                              subtitle_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                        placeholder="Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence."
                      />
                    </div>
                  </div>
                </div>

                {/* Team Members List Card */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <span>সদস্য তালিকা</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold font-mono">
                          {landingSettings.team?.members?.length || 0} Total
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        Manage members across Officials, Interns, and Trainers. Changes appear immediately on the website.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenTeamModal()}
                      className="px-4 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
                    >
                      <Plus className="w-4 h-4 text-amber-300" />
                      <span>Add New Member</span>
                    </button>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                    {[
                      { id: "ALL", label: "All Members", count: landingSettings.team?.members?.length || 0 },
                      {
                        id: "OFFICIAL",
                        label: "Officials",
                        count: (landingSettings.team?.members || []).filter((m) => m.category === "OFFICIAL").length,
                      },
                      {
                        id: "INTERN",
                        label: "Interns",
                        count: (landingSettings.team?.members || []).filter((m) => m.category === "INTERN").length,
                      },
                      {
                        id: "TRAINER",
                        label: "Trainers",
                        count: (landingSettings.team?.members || []).filter((m) => m.category === "TRAINER").length,
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setAdminTeamCategory(tab.id as any)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                          adminTeamCategory === tab.id
                            ? "bg-bubt-navy text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            adminTeamCategory === tab.id ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Members Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(landingSettings.team?.members || [])
                      .filter((m) => adminTeamCategory === "ALL" || m.category === adminTeamCategory)
                      .map((member) => (
                        <div
                          key={member.id}
                          className="bg-slate-50 hover:bg-white rounded-2xl p-4 border border-slate-200 hover:border-bubt-blue/30 hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                          <div className="flex items-start gap-3.5">
                            <img
                              src={member.image || "/logo.png"}
                              alt={member.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/logo.png";
                              }}
                              className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-white shrink-0 shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                <span
                                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                    member.category === "OFFICIAL"
                                      ? "bg-blue-100 text-blue-900 border border-blue-200"
                                      : member.category === "INTERN"
                                      ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                                      : "bg-amber-100 text-amber-900 border border-amber-200"
                                  }`}
                                >
                                  {member.category}
                                </span>
                              </div>
                              <h4 className="text-xs font-black text-slate-900 leading-snug truncate">
                                {member.name}
                              </h4>
                              {member.name_bn && (
                                <p className="text-[11px] text-slate-500 font-bangla truncate">
                                  {member.name_bn}
                                </p>
                              )}
                              <p className="text-[11px] text-bubt-blue font-bold truncate mt-0.5">
                                {member.role}
                              </p>
                              {member.department && (
                                <p className="text-[10px] text-slate-500 truncate">
                                  {member.department}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Member Footer Info & Actions */}
                          <div className="pt-3 mt-3 border-t border-slate-200/80 flex items-center justify-between">
                            <div className="text-[10px] text-slate-500 truncate max-w-[130px]">
                              {member.email || member.phone || "No direct contact"}
                            </div>
                            <div className="flex items-center gap-1">
                              {member.profileUrl && (
                                <a
                                  href={member.profileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-bubt-blue hover:bg-blue-50 transition-colors"
                                  title="View Profile URL"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenTeamModal(member)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-bubt-navy hover:bg-slate-200 transition-colors"
                                title="Edit Member"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTeamMember(member.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete Member"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>

                  {(landingSettings.team?.members || []).length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl p-6">
                      <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-700">No team members added yet</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Click "Add New Member" to add Officials, Interns, or Trainers.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB: SHOWCASE */}
            {cmsSubTab === "SHOWCASE" && (
              <div className="space-y-6">
                {/* Showcase Section Header Settings */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900">
                          ল্যাব ও ক্যাম্পাস শোকেস হেডার (Showcase Header Settings)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Configure titles and badges for the interactive gallery carousel of labs, campus, and training moments.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveLandingSettings}
                      className="px-4 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <Check className="w-4 h-4 text-amber-300" />
                      <span>Save Section Headers</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Badge (বাংলা)</label>
                      <input
                        type="text"
                        value={landingSettings.showcase?.badge || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            showcase: {
                              ...(landingSettings.showcase || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                slides: [],
                              }),
                              badge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                        placeholder="আমাদের আধুনিক ক্যাম্পাস ও হ্যান্ডস-অন ল্যাব শোকেস"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Badge (English)</label>
                      <input
                        type="text"
                        value={landingSettings.showcase?.badge_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            showcase: {
                              ...(landingSettings.showcase || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                slides: [],
                              }),
                              badge_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                        placeholder="State-of-the-Art Labs & Dynamic Campus Showcase"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Main Title (বাংলা)</label>
                      <input
                        type="text"
                        value={landingSettings.showcase?.title || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            showcase: {
                              ...(landingSettings.showcase || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                slides: [],
                              }),
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla font-bold"
                        placeholder="বাস্তবমুখী প্রশিক্ষণ ল্যাব ও প্রাণবন্ত ক্যাম্পাস লাইফ"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Section Main Title (English)</label>
                      <input
                        type="text"
                        value={landingSettings.showcase?.title_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            showcase: {
                              ...(landingSettings.showcase || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                slides: [],
                              }),
                              title_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans font-bold"
                        placeholder="Experience Our World-Class Labs, Campus & Highlights"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700 block">Section Subtitle / Description (English / বাংলা)</label>
                      <textarea
                        rows={2}
                        value={landingSettings.showcase?.subtitle_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            showcase: {
                              ...(landingSettings.showcase || {
                                badge: "",
                                badge_en: "",
                                title: "",
                                title_en: "",
                                subtitle: "",
                                subtitle_en: "",
                                slides: [],
                              }),
                              subtitle_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                        placeholder="Explore our dedicated computer facilities, authorized British Council exam rooms, and vibrant vocational bootcamp moments."
                      />
                    </div>
                  </div>
                </div>

                {/* Slides List Card */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <span>স্লাইড শোকেস তালিকা</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold font-mono">
                          {landingSettings.showcase?.slides?.length || 0} Slides
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        Upload or update lab photos, campus views, and training highlight slides for the homepage carousel.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenShowcaseModal()}
                      className="px-4 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto"
                    >
                      <Plus className="w-4 h-4 text-amber-300" />
                      <span>Add New Slide</span>
                    </button>
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                    {[
                      { id: "ALL", label: "All Slides", count: landingSettings.showcase?.slides?.length || 0 },
                      {
                        id: "LAB",
                        label: "Labs",
                        count: (landingSettings.showcase?.slides || []).filter((s) => s.category === "LAB").length,
                      },
                      {
                        id: "CAMPUS",
                        label: "Campus",
                        count: (landingSettings.showcase?.slides || []).filter((s) => s.category === "CAMPUS").length,
                      },
                      {
                        id: "TRAINING",
                        label: "Training",
                        count: (landingSettings.showcase?.slides || []).filter((s) => s.category === "TRAINING").length,
                      },
                      {
                        id: "EVENT",
                        label: "Events",
                        count: (landingSettings.showcase?.slides || []).filter((s) => s.category === "EVENT").length,
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setAdminShowcaseCategory(tab.id as any)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                          adminShowcaseCategory === tab.id
                            ? "bg-bubt-navy text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            adminShowcaseCategory === tab.id ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Slides Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(landingSettings.showcase?.slides || [])
                      .filter((s) => adminShowcaseCategory === "ALL" || s.category === adminShowcaseCategory)
                      .map((slide) => (
                        <div
                          key={slide.id}
                          className="bg-slate-50 hover:bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-bubt-blue/30 hover:shadow-md transition-all flex flex-col justify-between group"
                        >
                          <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                            <img
                              src={slide.image}
                              alt={slide.title}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "/logo.png";
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-2 left-2 flex items-center gap-1.5">
                              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white border border-white/20">
                                {slide.category}
                              </span>
                              {slide.badge && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-400 text-slate-950">
                                  {slide.badge}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="text-xs font-black text-slate-900 leading-snug line-clamp-1">
                                {slide.title}
                              </h4>
                              {slide.title_en && (
                                <p className="text-[11px] text-bubt-blue font-sans font-semibold line-clamp-1 mt-0.5">
                                  {slide.title_en}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-2 font-bangla">
                                {slide.description}
                              </p>
                            </div>

                            <div className="pt-3 mt-3 border-t border-slate-200/80 flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenShowcaseModal(slide)}
                                className="px-2.5 py-1 rounded-lg text-slate-600 hover:text-bubt-navy hover:bg-slate-200 text-xs font-bold transition-colors flex items-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteShowcaseSlide(slide.id)}
                                className="px-2.5 py-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>

                  {(landingSettings.showcase?.slides || []).length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl p-6">
                      <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-700">No showcase slides added yet</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Click "Add New Slide" to showcase Labs, Campus, or Training Highlights.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB: IELTS POPUP SETTINGS */}
            {cmsSubTab === "POPUP" && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900">
                          Main Homepage IELTS Mock Test Promotional Popup Modal
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Control visibility and customize the promotional popup that appears for visitors on the main website.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveLandingSettings}
                      className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                    >
                      <Check className="w-4 h-4 text-amber-300" />
                      <span>Save Popup Settings</span>
                    </button>
                  </div>

                  {/* Toggle Switch */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Enable Homepage IELTS Mock Test Popup
                      </div>
                      <div className="text-[11px] text-slate-500">
                        When enabled, visitors to the homepage see an engaging modal offering instant registration to the IELTS Mock platform.
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={landingSettings.ieltsPopup?.enabled !== false}
                        onChange={(e) => {
                          const updated = {
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || {}),
                              enabled: e.target.checked,
                            },
                          };
                          setLandingSettings(updated);
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {/* Form fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Badge Text</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.badge || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              badge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                        placeholder="e.g. Official Cambridge Simulation"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Destination URL</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.ctaUrl || "/ielts-portal"}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              ctaUrl: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                        placeholder="/ielts-portal"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Title (Bengali)</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.title || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Title (English)</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.title_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              title_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700">Description (Bengali)</label>
                      <textarea
                        rows={2}
                        value={landingSettings.ieltsPopup?.description || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              description: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700">Description (English)</label>
                      <textarea
                        rows={2}
                        value={landingSettings.ieltsPopup?.description_en || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              description_en: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Call to Action (CTA) Button Text</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.ctaText || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              ctaText: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                        placeholder="রেজিস্ট্রেশন ও মক টেস্ট শুরু করুন →"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Cover Image URL</label>
                      <input
                        type="text"
                        value={landingSettings.ieltsPopup?.image || ""}
                        onChange={(e) =>
                          setLandingSettings({
                            ...landingSettings,
                            ieltsPopup: {
                              ...(landingSettings.ieltsPopup || { enabled: true }),
                              image: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                        placeholder="/ielts-mock-hero.jpg"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: CRM SETTINGS */}
        {activeTab === "SETTINGS" && (
          <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
                  <Settings className="w-6 h-6 text-sky-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">CRM System Settings</h2>
                  <p className="text-xs text-slate-500">
                    Manage institutional parameters, tuition waivers, cloud synchronization, and AI preferences.
                  </p>
                </div>
              </div>

              <button
                onClick={handleSaveCrmSettings}
                className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
              >
                <Save className="w-4 h-4 text-amber-300" />
                <span>Save All Settings</span>
              </button>
            </div>

            {/* Grid of Settings Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 0: Super Admin Profile Photo & Identity */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 md:col-span-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">Super Administrator Profile & Photo</h3>
                      <p className="text-[11px] text-slate-400">Manage your official administrator display photo, identity details, and cloud synchronization</p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                    MASTER SUPER ADMIN
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pt-1">
                  {/* Avatar Preview & Quick Actions */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className="relative group">
                      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-2xl flex items-center justify-center shadow-lg overflow-hidden border-4 border-slate-50">
                        {profileAvatar || (currentUser?.avatar && currentUser.avatar !== "/logo.png") ? (
                          <img
                            src={profileAvatar || currentUser?.avatar}
                            alt={currentUser?.name || "Admin"}
                            className="w-full h-full object-cover"
                          />
                        ) : currentUser?.name ? (
                          currentUser.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
                        ) : (
                          "AD"
                        )}
                      </div>
                      <label
                        htmlFor="settings-admin-avatar-file"
                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 border-2 border-white"
                        title="Upload new image"
                      >
                        <Camera className="w-4 h-4" />
                      </label>
                      <input
                        id="settings-admin-avatar-file"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />
                    </div>

                    {profileAvatar && profileAvatar !== "/logo.png" && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileAvatar("/logo.png");
                          if (currentUser) {
                            const updated = { id: currentUser.id, avatar: "/logo.png" };
                            crmStore.updateUser(updated);
                            setCurrentUser({ ...currentUser, avatar: "/logo.png" });
                            setSuccessBanner("Profile photo reset to default crest.");
                            setTimeout(() => setSuccessBanner(null), 3000);
                          }
                        }}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 hover:underline"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>

                  {/* Details and Upload Options */}
                  <div className="flex-1 space-y-4 text-xs w-full">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                        <label className="text-slate-400 font-semibold block text-[10px] uppercase">Super Admin Name</label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="Super Admin Name"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-extrabold text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                        <label className="text-slate-400 font-semibold block text-[10px] uppercase">Official Email</label>
                        <input
                          type="email"
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          placeholder="admin@bubt.edu.bd"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-mono font-bold text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                        <label className="text-slate-400 font-semibold block text-[10px] uppercase">Department / Designation</label>
                        <input
                          type="text"
                          value={profileDept}
                          onChange={(e) => setProfileDept(e.target.value)}
                          placeholder="Executive Management"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-bold text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                        <label className="text-slate-400 font-semibold block text-[10px] uppercase">Contact Phone</label>
                        <input
                          type="text"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-bold text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                        <label className="text-slate-400 font-semibold block text-[10px] uppercase">Admin Login PIN</label>
                        <input
                          type="password"
                          maxLength={6}
                          value={profilePin}
                          onChange={(e) => {
                            setProfilePin(e.target.value);
                            setCrmAdminPin(e.target.value);
                          }}
                          placeholder="4-6 Digit PIN"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-mono font-black tracking-widest text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={handleSaveProfile}
                          className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Admin Account</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="settings-admin-avatar-button"
                        className="px-4 py-2 bg-bubt-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-all hover:scale-[1.02] flex items-center gap-2"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-300" />
                        <span>Upload Super Admin Image</span>
                      </label>
                      <input
                        id="settings-admin-avatar-button"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (currentUser) {
                            setProfileName(currentUser.name);
                            setProfileEmail(currentUser.email);
                            setProfilePhone(currentUser.phone || "");
                            setProfilePin(currentUser.pin || "");
                            setProfileDept(currentUser.department || "Executive Management");
                            setProfileAvatar(currentUser.avatar || "");
                          }
                          setIsEditingProfile(true);
                          setIsProfileModalOpen(true);
                        }}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-slate-200/80"
                      >
                        <Edit className="w-3.5 h-3.5 text-blue-600" />
                        <span>Open Profile Modal</span>
                      </button>
                    </div>

                    {/* Pre-set Avatars */}
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-500 block mb-2">
                        Or select an official pre-set admin avatar:
                      </span>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {[
                          { label: "BUBT Crest", url: "/logo.png" },
                          { label: "Executive Admin", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=SuperAdmin&backgroundColor=b6e3f4" },
                          { label: "Director", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Director&backgroundColor=c0aede" },
                          { label: "Management", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Management&backgroundColor=ffdfbf" },
                          { label: "Tech Officer", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=TechOfficer&backgroundColor=d1d4f9" },
                        ].map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectPresetAvatar(preset.url)}
                            className={`w-9 h-9 rounded-xl border-2 p-0.5 overflow-hidden transition-all hover:scale-105 ${
                              (profileAvatar || currentUser?.avatar) === preset.url
                                ? "border-blue-600 ring-2 ring-blue-400/40"
                                : "border-slate-200"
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

              {/* Card 1: Center Information */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <Server className="w-5 h-5 text-sky-600" />
                  <h3 className="font-extrabold text-sm text-slate-900">Academic Center Details</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Center / Institution Title</label>
                    <input
                      type="text"
                      value={crmCenterName}
                      onChange={(e) => setCrmCenterName(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Session Year</label>
                      <input
                        type="text"
                        value={crmSessionYear}
                        onChange={(e) => setCrmSessionYear(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Contact Hotline</label>
                      <input
                        type="text"
                        value={crmHotline}
                        onChange={(e) => setCrmHotline(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Official CRM Email</label>
                    <input
                      type="email"
                      value={crmEmail}
                      onChange={(e) => setCrmEmail(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Campus Physical Address</label>
                    <textarea
                      rows={2}
                      value={crmAddress}
                      onChange={(e) => setCrmAddress(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Financial Rules & Gateway */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-extrabold text-sm text-slate-900">Tuition & Payment Rules</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">BUBT Student Discount / Waiver (%)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={crmStudentDiscount}
                        onChange={(e) => setCrmStudentDiscount(Number(e.target.value))}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <span className="px-3 py-2 bg-emerald-50 text-emerald-700 font-black rounded-xl border border-emerald-200">
                        % OFF
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Applied automatically when candidates check "Current BUBT Student".
                    </p>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold mb-1">bKash Merchant Account Number</label>
                    <input
                      type="text"
                      value={crmBkashNumber}
                      onChange={(e) => setCrmBkashNumber(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700">Currency Representation</span>
                      <span className="font-black text-slate-900 font-mono">BDT (৳)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700">Auto PDF Receipt Emailing</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Enabled
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: PostgreSQL Database Sync */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <Database className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-extrabold text-sm text-slate-900">PostgreSQL Database (VPS / Self-Hosted)</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    POSTGRESQL READY
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-slate-500">
                      <span>Driver Engine</span>
                      <span className="font-bold text-slate-800 font-mono text-[11px] truncate max-w-[200px]">
                        node-postgres (pg) via /api/db
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Connection Env</span>
                      <span className="font-bold text-slate-800 font-mono">DATABASE_URL</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Active Synced Tables</span>
                      <span className="font-bold text-slate-800">
                        All 13 Core CRM Tables
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-[11px] text-slate-700 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-slate-900">
                      <Database className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Direct PostgreSQL Connection</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Set <span className="font-mono font-bold text-slate-800">DATABASE_URL=postgresql://user:pass@localhost:5432/dbname</span> in <span className="font-mono">.env.local</span> and import <span className="font-mono">supabase_schema.sql</span> into your PostgreSQL instance.
                    </p>
                  </div>

                  <div className="pt-2 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await syncService.pushAllLocalDataToCloud();
                          if (res.success) {
                            setSuccessBanner(`Successfully synced ${res.count} records to PostgreSQL Database!`);
                          } else {
                            setSuccessBanner(`Sync notice: ${res.message}`);
                          }
                          setTimeout(() => setSuccessBanner(null), 4000);
                        }}
                        className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all flex items-center justify-center gap-1.5 text-xs shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300" />
                        <span>Push CRM to DB</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await syncService.fetchAllCloudData();
                          loadData();
                          setSuccessBanner("PostgreSQL Database refreshed successfully!");
                          setTimeout(() => setSuccessBanner(null), 3000);
                        }}
                        className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all border border-slate-200 flex items-center justify-center gap-1.5 text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Pull DB Resync</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 4: Gemini AI Engine Preferences */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h3 className="font-extrabold text-sm text-slate-900">AI Copilot Engine</h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    Google Gemini
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Active AI Model</label>
                    <select
                      value={crmAiModel}
                      onChange={(e) => setCrmAiModel(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
                    >
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended - Ultra Fast)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Strategic Analysis)</option>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (High Throughput)</option>
                    </select>
                  </div>

                  <div className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-1 text-slate-600 text-[11px]">
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>CRM Database Sandbox Access</span>
                    </div>
                    <p>
                      The AI Assistant has isolated read-only access to all applicant deals, invoice records, and intern workload metrics for intelligent reporting.
                    </p>
                  </div>

                  <button
                    onClick={() => setIsAiCopilotOpen(true)}
                    className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold transition-all border border-amber-200 flex items-center justify-center gap-2 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Open AI Copilot Console</span>
                  </button>
                </div>
              </div>

              {/* Card 5: Software Display & UI Preferences */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <Palette className="w-5 h-5 text-purple-600" />
                  <h3 className="font-extrabold text-sm text-slate-900">Software Display & UI Preferences</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Color Theme & Visual Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "LIGHT", label: "Light Standard", icon: Sun },
                        { id: "DARK", label: "Dark Executive", icon: Moon },
                        { id: "AUTO", label: "System Sync", icon: Sliders },
                      ].map((th) => {
                        const Icon = th.icon;
                        const isSel = crmTheme === th.id;
                        return (
                          <button
                            type="button"
                            key={th.id}
                            onClick={() => setCrmTheme(th.id as any)}
                            className={`p-2 rounded-xl border text-center font-bold text-xs flex flex-col items-center gap-1 transition-all ${
                              isSel
                                ? "bg-purple-50 border-purple-400 text-purple-700 shadow-2xs"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="text-[10px]">{th.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Table Row Density</label>
                      <select
                        value={crmDensity}
                        onChange={(e) => setCrmDensity(e.target.value as any)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-purple-500 outline-none"
                      >
                        <option value="COMFORTABLE">Comfortable (Standard)</option>
                        <option value="COMPACT">Compact (High Data)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold mb-1">System Timezone</label>
                      <select
                        value={crmTimezone}
                        onChange={(e) => setCrmTimezone(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-purple-500 outline-none"
                      >
                        <option value="Asia/Dhaka (GMT+6)">Asia/Dhaka (GMT+6)</option>
                        <option value="UTC (GMT+0)">UTC (GMT+0)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Date Display Format</label>
                    <div className="flex gap-2">
                      {["DD/MM/YYYY", "YYYY-MM-DD", "DD MMM YYYY"].map((fmt) => (
                        <button
                          type="button"
                          key={fmt}
                          onClick={() => setCrmDateFormat(fmt)}
                          className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all ${
                            crmDateFormat === fmt
                              ? "bg-purple-100 border-purple-400 text-purple-800"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 6: Notifications & Automated Alerts */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <Bell className="w-5 h-5 text-rose-500" />
                  <h3 className="font-extrabold text-sm text-slate-900">System Notifications & Alerts</h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  {[
                    {
                      title: "New Student Application Alerts",
                      desc: "Instant notification when a candidate applies online",
                      icon: Mail,
                      checked: crmNotifyEmail,
                      toggle: () => setCrmNotifyEmail(!crmNotifyEmail),
                    },
                    {
                      title: "bKash Tuition Payment SMS Confirmation",
                      desc: "Dispatch instant SMS confirmation upon invoice receipt",
                      icon: Smartphone,
                      checked: crmNotifySms,
                      toggle: () => setCrmNotifySms(!crmNotifySms),
                    },
                    {
                      title: "Intern Daily 9:00 AM Task Reminder",
                      desc: "Auto notify interns about their assigned tasks each morning",
                      icon: Clock,
                      checked: crmNotifyDailyDigest,
                      toggle: () => setCrmNotifyDailyDigest(!crmNotifyDailyDigest),
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={idx}
                        onClick={item.toggle}
                        className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 flex items-center justify-between cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-2.5 pr-2">
                          <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 leading-tight">{item.title}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                        </div>
                        <div
                          className={`w-9 h-5 rounded-full transition-colors relative flex items-center p-0.5 shrink-0 ${
                            item.checked ? "bg-rose-500 justify-end" : "bg-slate-300 justify-start"
                          }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card 7: Security, Authentication & Session Policy */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <Lock className="w-5 h-5 text-blue-600" />
                  <h3 className="font-extrabold text-sm text-slate-900">Security & Session Management</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Super Admin Security PIN</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        maxLength={6}
                        value={crmAdminPin}
                        onChange={(e) => {
                          setCrmAdminPin(e.target.value);
                          setProfilePin(e.target.value);
                        }}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 font-mono font-black tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <span className="px-3 py-2 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-xl border border-blue-200 whitespace-nowrap">
                        PIN ACTIVE
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Inactivity Timeout</label>
                      <select
                        value={crmSessionTimeout}
                        onChange={(e) => setCrmSessionTimeout(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="15m">15 Minutes</option>
                        <option value="30m">30 Minutes (Recommended)</option>
                        <option value="1h">1 Hour</option>
                        <option value="never">Never (Dev Mode)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 font-bold mb-1">Two-Factor Auth (2FA)</label>
                      <button
                        type="button"
                        onClick={() => setCrm2FaEnabled(!crm2FaEnabled)}
                        className={`w-full py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-between transition-all ${
                          crm2FaEnabled
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
                      >
                        <span>{crm2FaEnabled ? "Enabled" : "Disabled"}</span>
                        <span className={`w-2 h-2 rounded-full ${crm2FaEnabled ? "bg-emerald-500" : "bg-slate-400"}`} />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Single-Device Session Enforcement</span>
                    </div>
                    <span className="text-emerald-600 font-extrabold text-[10px]">Active</span>
                  </div>
                </div>
              </div>

              {/* Card 8: Database Backup, Export & Maintenance */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <HardDrive className="w-5 h-5 text-teal-600" />
                    <h3 className="font-extrabold text-sm text-slate-900">Database Backup & Maintenance</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-teal-700 border border-teal-200">
                    Auto Daily
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                    <div className="flex justify-between items-center text-slate-600">
                      <span>Scheduled Cloud Snapshot</span>
                      <span className="font-black text-slate-900 font-mono">02:00 AM (Nightly)</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-600">
                      <span>Maintenance Mode</span>
                      <button
                        type="button"
                        onClick={() => setCrmMaintenanceMode(!crmMaintenanceMode)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          crmMaintenanceMode
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {crmMaintenanceMode ? "ENABLED (Portal Locked)" : "DISABLED (Live)"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleExportJsonBackup}
                      className="py-2.5 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold transition-all border border-teal-200 flex items-center justify-center gap-1.5 text-xs shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download JSON Backup</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        crmStore.reload();
                        loadData();
                        setSuccessBanner("Local state re-hydrated from browser storage!");
                        setTimeout(() => setSuccessBanner(null), 3000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all border border-slate-200 flex items-center justify-center gap-1.5 text-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
                      <span>Re-hydrate Cache</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: AI ANALYST */}
        {activeTab === "AI_ANALYST" && (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm max-w-4xl mx-auto space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-900 to-indigo-900 text-white flex items-center justify-center mx-auto shadow-lg">
              <Sparkles className="w-8 h-8 text-amber-300" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900">BUBT TAFE AI Operations Copilot</h2>
              <p className="text-slate-500 text-xs sm:text-sm max-w-xl mx-auto">
                Interactive real-time intelligence for course demand forecasting, intern work log summarization, follow-up email drafts, and financial health audits.
              </p>
            </div>

            <button
              onClick={() => setIsAiCopilotOpen(true)}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-950 hover:to-indigo-950 text-white font-extrabold text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-2 mx-auto"
            >
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>Launch AI Copilot Interactive Console</span>
            </button>
          </div>
        )}
      </main>
      </div>

      {/* Modals */}
      <InvoiceModal
        application={selectedAppForInvoice}
        isOpen={isInvoiceModalOpen}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setSelectedAppForInvoice(null);
        }}
        onSuccess={(inv) => {
          setSuccessBanner(`Admission Confirmed! PDF Invoice ${inv.invoiceNumber} generated & sent to ${inv.studentEmail}`);
          setTimeout(() => setSuccessBanner(null), 5000);
        }}
      />

      <CourseModal
        course={selectedCourseForEdit}
        isOpen={isCourseModalOpen}
        onClose={() => {
          setIsCourseModalOpen(false);
          setSelectedCourseForEdit(null);
        }}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />

      <LeaveModal
        mode="REVIEW"
        leaveRequest={selectedLeaveForReview}
        isOpen={isLeaveModalOpen}
        onClose={() => {
          setIsLeaveModalOpen(false);
          setSelectedLeaveForReview(null);
        }}
      />

      <AiCopilotModal
        isOpen={isAiCopilotOpen}
        onClose={() => setIsAiCopilotOpen(false)}
      />

      {/* Admin Profile & Logout Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="relative group/avatar">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-base flex items-center justify-center shadow-md overflow-hidden border-2 border-white">
                    {profileAvatar || (currentUser?.avatar && currentUser.avatar !== "/logo.png") ? (
                      <img
                        src={isEditingProfile ? (profileAvatar || currentUser?.avatar) : (currentUser?.avatar || profileAvatar)}
                        alt={currentUser?.name || "Admin"}
                        className="w-full h-full object-cover"
                      />
                    ) : currentUser?.name ? (
                      currentUser.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()
                    ) : (
                      "AD"
                    )}
                  </div>
                  <label
                    htmlFor="modal-header-avatar-upload"
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 border-2 border-white"
                    title="Change profile image"
                  >
                    <Camera className="w-3 h-3" />
                  </label>
                  <input
                    id="modal-header-avatar-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    {currentUser?.name || "Administrator"}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs text-emerald-600 font-bold">
                      {currentUser?.role === "ADMIN" ? "Super Administrator" : currentUser?.role || "Staff"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsProfileModalOpen(false);
                  setIsEditingProfile(false);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Profile Content: Edit Mode or View Mode */}
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
                {/* Super Admin Avatar Upload Section */}
                <div className="p-3 bg-white rounded-2xl border border-blue-200 shadow-2xs space-y-2.5">
                  <label className="block text-slate-700 font-bold text-xs">
                    Super Admin Profile Photo / Logo
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 border-2 border-blue-300 flex items-center justify-center overflow-hidden shadow-xs">
                        {profileAvatar && profileAvatar !== "/logo.png" ? (
                          <img
                            src={profileAvatar}
                            alt="Admin Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-black text-slate-400">
                            {profileName ? profileName.charAt(0).toUpperCase() : "A"}
                          </span>
                        )}
                      </div>
                      {profileAvatar && profileAvatar !== "/logo.png" && (
                        <button
                          type="button"
                          onClick={() => setProfileAvatar("/logo.png")}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow"
                          title="Reset to default logo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <label
                        htmlFor="admin-avatar-upload"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-bubt-navy hover:bg-blue-900 text-white rounded-xl text-[11px] font-bold shadow-xs cursor-pointer transition-all hover:scale-[1.02]"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-300" />
                        <span>Upload Image</span>
                      </label>
                      <input
                        id="admin-avatar-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />
                      <p className="text-[10px] text-slate-400 leading-tight">
                        PNG, JPG, or WebP. Auto-compressed for cloud sync.
                      </p>
                    </div>
                  </div>

                  {/* Pre-set Avatars */}
                  <div className="pt-1.5 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-500 block mb-1.5">
                      Or choose a pre-set avatar:
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {[
                        { label: "BUBT Crest", url: "/logo.png" },
                        { label: "Executive Admin", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=SuperAdmin&backgroundColor=b6e3f4" },
                        { label: "Director", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Director&backgroundColor=c0aede" },
                        { label: "Management", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Management&backgroundColor=ffdfbf" },
                        { label: "Tech Officer", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=TechOfficer&backgroundColor=d1d4f9" },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setProfileAvatar(preset.url)}
                          className={`w-7 h-7 rounded-lg border-2 p-0.5 overflow-hidden transition-all hover:scale-110 ${
                            profileAvatar === preset.url ? "border-blue-600 ring-2 ring-blue-400/40" : "border-slate-200"
                          }`}
                          title={preset.label}
                        >
                          <img src={preset.url} alt={preset.label} className="w-full h-full object-cover rounded" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
                  <div className="font-bold text-slate-900 flex items-center justify-between">
                    <span>Edit Profile & Credentials</span>
                    <span className="text-[10px] text-blue-600 font-normal">Syncs to Supabase</span>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+8801..."
                        className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Login PIN (4-6 digits)</label>
                      <input
                        type="password"
                        required
                        maxLength={8}
                        value={profilePin}
                        onChange={(e) => setProfilePin(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Department</label>
                    <input
                      type="text"
                      value={profileDept}
                      onChange={(e) => setProfileDept(e.target.value)}
                      placeholder="Executive Management"
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5 text-amber-300" />
                    <span>Save & Sync to Cloud</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Profile Details */}
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Email Address</span>
                      <span className="font-bold text-slate-900 font-mono">
                        {currentUser?.email || "admin@bubt.edu.bd"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Department</span>
                      <span className="font-bold text-slate-900">
                        {currentUser?.department || "Executive Management"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Role Access</span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-extrabold text-[10px]">
                        {currentUser?.role === "ADMIN" ? "SUPER ADMIN (FULL)" : currentUser?.role || "STAFF"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Phone Number</span>
                      <span className="font-bold text-slate-900 font-mono">
                        {currentUser?.phone || "+8801935734566"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Login PIN</span>
                      <span className="font-bold text-slate-900 font-mono">
                        {currentUser?.pin ? `•••• (${currentUser.pin})` : "Default (2026)"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Profile Photo</span>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                          {currentUser?.avatar && currentUser.avatar !== "/logo.png" ? (
                            <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[10px] font-bold text-slate-600">
                              {currentUser?.name ? currentUser.name.charAt(0) : "A"}
                            </span>
                          )}
                        </div>
                        <label
                          htmlFor="view-mode-avatar-upload"
                          className="text-[11px] text-blue-600 hover:text-blue-700 font-bold cursor-pointer hover:underline flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200/60"
                        >
                          <Camera className="w-3 h-3" />
                          <span>Change Photo</span>
                        </label>
                        <input
                          id="view-mode-avatar-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleAvatarFileChange}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200/60 flex items-center gap-2.5 text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-[11px] leading-tight">
                      Authenticated session linked to Supabase Cloud <span className="font-mono text-[10px] text-emerald-700 font-bold">users</span> table.
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => {
                      if (currentUser) {
                        setProfileName(currentUser.name);
                        setProfileEmail(currentUser.email);
                        setProfilePhone(currentUser.phone || "");
                        setProfilePin(currentUser.pin || "");
                        setProfileDept(currentUser.department || "Executive Management");
                        setProfileAvatar(currentUser.avatar || "");
                      }
                      setIsEditingProfile(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold transition-all flex items-center justify-center gap-2 text-xs border border-blue-200/60"
                  >
                    <Edit className="w-3.5 h-3.5 text-blue-600" />
                    <span>Edit Profile, Photo & Login PIN</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("SETTINGS");
                      setIsProfileModalOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-all flex items-center justify-center gap-2 text-xs"
                  >
                    <Settings className="w-4 h-4 text-slate-600" />
                    <span>Configure CRM Settings</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition-all shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out from CRM Dashboard</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 1. MODAL: ISSUE CERTIFICATE FOR ENROLLED STUDENT */}
      {isIssueCertModalOpen && selectedAppForCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-5 animate-in zoom-in-95 font-bangla">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    কোর্স সম্পন্ন ও সার্টিফিকেট প্রদান
                  </h3>
                  <p className="text-[11px] text-slate-500 font-sans">
                    Issue Verified BUBT TAFE Completion Certificate
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsIssueCertModalOpen(false);
                  setSelectedAppForCert(null);
                }}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Next ID Preview Banner */}
            <div className="p-3.5 bg-blue-50 rounded-2xl border border-blue-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-blue-700 block">পরবর্তী সার্টিফিকেট আইডি</span>
                <span className="text-base font-black text-bubt-navy font-mono">
                  {crmStore.getNextCertificateId()}
                </span>
              </div>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-sans">
                Auto-Increment
              </span>
            </div>

            <form onSubmit={handleIssueCertForStudent} className="space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-medium">শিক্ষার্থীর নাম:</span>
                  <span className="font-bold text-slate-900">{selectedAppForCert.fullName}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-medium">কোর্স প্রোগ্রাম:</span>
                  <span className="font-bold text-slate-900">{selectedAppForCert.courseName}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-medium">মোবাইল / যোগাযোগ:</span>
                  <span className="font-mono font-bold text-emerald-700">{selectedAppForCert.phone}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  স্থান বা মেধা সম্মাননা (Position / Honors) [ঐচ্ছিক]
                </label>
                <select
                  value={certPosition}
                  onChange={(e) => setCertPosition(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 text-xs font-bold rounded-xl p-2.5 focus:bg-white"
                >
                  <option value="">সাধারণ সমাপ্তি (No Merit Rank)</option>
                  <option value="1st">১ম স্থান (1st Position)</option>
                  <option value="2nd">২য় স্থান (2nd Position)</option>
                  <option value="3rd">৩য় স্থান (3rd Position)</option>
                  <option value="Top Performer">সেরা পারফর্মার (Top Performer)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  বিশেষ মন্তব্য বা নোট (Remarks) [ঐচ্ছিক]
                </label>
                <input
                  type="text"
                  value={certRemarks}
                  onChange={(e) => setCertRemarks(e.target.value)}
                  placeholder="যেমন: অসাধারণ প্রজেক্ট কাজ ও উপস্থিতি..."
                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsIssueCertModalOpen(false);
                    setSelectedAppForCert(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  <span>সার্টিফিকেট নিশ্চিত ও ইস্যু করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. MODAL: ISSUE CUSTOM / MANUAL CERTIFICATE */}
      {isManualCertModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 animate-in zoom-in-95 font-bangla">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-bubt-blue flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    নতুন কাস্টম সার্টিফিকেট তৈরি করুন
                  </h3>
                  <p className="text-[11px] text-slate-500 font-sans">
                    Manual / Legacy Student Certificate Issuance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsManualCertModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Next ID Preview Banner */}
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">বরাদ্দকৃত সার্টিফিকেট আইডি</span>
                <span className="text-base font-black text-emerald-950 font-mono">
                  {crmStore.getNextCertificateId()}
                </span>
              </div>
              <span className="text-[10px] font-bold bg-emerald-200/80 text-emerald-900 px-2.5 py-0.5 rounded-full font-sans">
                Auto Assigned
              </span>
            </div>

            <form onSubmit={handleIssueManualCert} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">শিক্ষার্থীর পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  value={manualCertStudentName}
                  onChange={(e) => setManualCertStudentName(e.target.value)}
                  placeholder="যেমন: Md. Samiul Karim"
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 font-bold rounded-xl p-2.5 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">কোর্স প্রোগ্রাম *</label>
                <input
                  type="text"
                  required
                  value={manualCertCourseName}
                  onChange={(e) => setManualCertCourseName(e.target.value)}
                  placeholder="যেমন: Computer Application, Web Development..."
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl p-2.5 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">কোর্স ব্যাপ্তি</label>
                  <input
                    type="text"
                    value={manualCertDuration}
                    onChange={(e) => setManualCertDuration(e.target.value)}
                    placeholder="3 Months"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white font-sans"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">স্থান / অবস্থান (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={manualCertPosition}
                    onChange={(e) => setManualCertPosition(e.target.value)}
                    placeholder="1st, 2nd, 3rd..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ভেন্যু (Training Venue)</label>
                <input
                  type="text"
                  value={manualCertVenue}
                  onChange={(e) => setManualCertVenue(e.target.value)}
                  placeholder="BUBT Campus, Mirpur-2, Dhaka"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ইস্যুর তারিখ</label>
                <input
                  type="text"
                  value={manualCertIssueDate}
                  onChange={(e) => setManualCertIssueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsManualCertModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-black text-xs flex items-center gap-1.5 shadow"
                >
                  <Save className="w-3.5 h-3.5 text-amber-300" />
                  <span>সার্টিফিকেট সংরক্ষণ ও যাচাই সক্রিয় করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Intern Settings & Profile Management Modal */}
      {isInternSettingsOpen && selectedInternForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl max-w-2xl w-full p-6 sm:p-7 space-y-6 animate-scaleUp my-8 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-bubt-blue flex items-center justify-center font-bold text-lg shrink-0">
                  <Settings className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                    <span>Intern Settings & Profile</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-mono font-bold">
                      {selectedInternForEdit.name}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Update personal information, operational role, login PIN, and verified credentials.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsInternSettingsOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveInternSettings} className="space-y-5 text-xs">
              {/* Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editInternName}
                    onChange={(e) => setEditInternName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editInternEmail}
                    onChange={(e) => setEditInternEmail(e.target.value)}
                    placeholder="email@bubt.edu.bd"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-slate-800 focus:bg-white"
                  />
                </div>
              </div>

              {/* Row 2: Department & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <select
                    value={editInternDept}
                    onChange={(e) => setEditInternDept(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-semibold text-slate-800 focus:bg-white"
                  >
                    <option value="Marketing & Communications">Marketing & Communications</option>
                    <option value="IT & Lab Operations">IT & Lab Operations</option>
                    <option value="Public Relations & Outreach">Public Relations & Outreach</option>
                    <option value="Admissions & Course Sales">Admissions & Course Sales</option>
                    <option value="Media & Creative Production">Media & Creative Production</option>
                    <option value="Operations & Coordination">Operations & Coordination</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role / Position Title</label>
                  <input
                    type="text"
                    value={editInternPosition}
                    onChange={(e) => setEditInternPosition(e.target.value)}
                    placeholder="e.g. Public Relations Executive"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-semibold text-slate-800 focus:bg-white"
                  />
                </div>
              </div>

              {/* Row 3: Phone, PIN & Active Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone (WhatsApp)</label>
                  <input
                    type="text"
                    value={editInternPhone}
                    onChange={(e) => setEditInternPhone(e.target.value)}
                    placeholder="+8801..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-slate-800 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Login PIN</label>
                  <input
                    type="password"
                    maxLength={6}
                    value={editInternPin}
                    onChange={(e) => setEditInternPin(e.target.value)}
                    placeholder="4 Digits"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-slate-800 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Account Status</label>
                  <button
                    type="button"
                    onClick={() => setEditInternIsActive(!editInternIsActive)}
                    className={`w-full p-2.5 rounded-xl border text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                      editInternIsActive
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-slate-100 border-slate-300 text-slate-600"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{editInternIsActive ? "Active Intern" : "Inactive / On Leave"}</span>
                  </button>
                </div>
              </div>

              {/* Row 4: Certificate ID & Tenure Session */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Certificate ID</label>
                  <input
                    type="text"
                    value={editInternCertId}
                    onChange={(e) => setEditInternCertId(e.target.value)}
                    placeholder="TAFE-BUBT-CERT-2026-XXXX"
                    className="w-full bg-blue-50 border border-blue-300 rounded-xl p-2.5 font-mono font-bold text-blue-900 uppercase focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Month</label>
                  <input
                    type="text"
                    value={editInternStartDate}
                    onChange={(e) => setEditInternStartDate(e.target.value)}
                    placeholder="September 2025"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-sans text-slate-800 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Month</label>
                  <input
                    type="text"
                    value={editInternEndDate}
                    onChange={(e) => setEditInternEndDate(e.target.value)}
                    placeholder="February 2026"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-sans text-slate-800 focus:bg-white"
                  />
                </div>
              </div>

              {/* Contribution Description */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Key Contribution & Accomplishments (Shown on /verify)
                </label>
                <textarea
                  rows={3}
                  value={editInternContribution}
                  onChange={(e) => setEditInternContribution(e.target.value)}
                  placeholder="Official contribution statement that appears on their public certificate verification transcript..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-800 leading-relaxed focus:bg-white"
                />
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Edits made here are live synchronized with the public Certificate Verification record for this intern.
                </p>
              </div>

              {/* Danger Zone: Account Deletion */}
              <div className="p-4 bg-red-50/60 border border-red-200 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h4 className="font-extrabold text-xs text-red-900 flex items-center gap-1.5">
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    <span>Danger Zone: Delete Intern Account</span>
                  </h4>
                  <p className="text-[11px] text-red-700 mt-0.5">
                    Permanently delete this intern account from the roster and revoke CRM login access.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInternToDelete(selectedInternForEdit);
                    setDeleteAlsoCert(false);
                    setIsDeleteConfirmOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shrink-0 flex items-center gap-1.5 shadow-2xs transition-colors"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>Delete Intern</span>
                </button>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInternSettingsOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <Save className="w-3.5 h-3.5 text-amber-300" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Intern Deletion Confirmation Modal */}
      {isDeleteConfirmOpen && internToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl border border-red-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scaleUp">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Confirm Intern Account Deletion</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900">{internToDelete.name}</div>
              <div className="text-slate-600 font-mono text-[11px]">{internToDelete.email}</div>
              <div className="text-blue-700 font-mono text-[11px]">
                Cert ID: {internToDelete.internCertificateId || "None"}
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={deleteAlsoCert}
                  onChange={(e) => setDeleteAlsoCert(e.target.checked)}
                  className="mt-0.5 rounded border-amber-300 text-red-600 focus:ring-red-500"
                />
                <span>
                  <strong>Also remove certificate from Verification Registry.</strong>
                  <span className="block text-[11px] text-amber-800">
                    If unchecked, their certificate ID remains verifiable for institutional archives.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setInternToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Keep Intern
              </button>
              <button
                type="button"
                onClick={handleDeleteInternAccount}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Permanently Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Team Member Modal */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 my-8 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-bubt-blue flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {editingTeamMemberId ? "টিম সদস্য সম্পাদনা করুন" : "নতুন টিম সদস্য যুক্ত করুন"}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-sans">
                    {editingTeamMemberId ? "Update Team Member Profile & Roles" : "Add Official, Intern, or Certified Trainer"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTeamModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTeamMember} className="space-y-4 text-xs">
              {/* Category selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">ক্যাটাগরি নির্বাচন করুন (Category) *</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "OFFICIAL", label: "Official", sub: "অফিসিয়াল", color: "blue" },
                    { id: "INTERN", label: "Intern", sub: "ইন্টার্ন", color: "emerald" },
                    { id: "TRAINER", label: "Trainer", sub: "ট্রেইনার", color: "amber" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTeamMemberCategory(cat.id as TeamMemberCategory)}
                      className={`p-2.5 rounded-2xl border text-center transition-all ${
                        teamMemberCategory === cat.id
                          ? "bg-bubt-navy text-white border-bubt-navy shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className="font-black text-xs">{cat.label}</div>
                      <div className={`text-[10px] ${teamMemberCategory === cat.id ? "text-amber-300" : "text-slate-400"}`}>
                        {cat.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পূর্ণ নাম (English) *</label>
                  <input
                    type="text"
                    required
                    value={teamMemberName}
                    onChange={(e) => setTeamMemberName(e.target.value)}
                    placeholder="e.g. Sudipto Chaki"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পূর্ণ নাম (বাংলা)</label>
                  <input
                    type="text"
                    value={teamMemberNameBn}
                    onChange={(e) => setTeamMemberNameBn(e.target.value)}
                    placeholder="যেমন: সুদীপ্ত চাকি"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                  />
                </div>
              </div>

              {/* Role Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পদবী / রোল (English) *</label>
                  <input
                    type="text"
                    required
                    value={teamMemberRole}
                    onChange={(e) => setTeamMemberRole(e.target.value)}
                    placeholder="e.g. Director (Acting) or Web Development Intern"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পদবী / রোল (বাংলা)</label>
                  <input
                    type="text"
                    value={teamMemberRoleBn}
                    onChange={(e) => setTeamMemberRoleBn(e.target.value)}
                    placeholder="যেমন: পরিচালক (ভারপ্রাপ্ত)"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                  />
                </div>
              </div>

              {/* Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ডিপার্টমেন্ট / প্রতিষ্ঠান (English)</label>
                  <input
                    type="text"
                    value={teamMemberDepartment}
                    onChange={(e) => setTeamMemberDepartment(e.target.value)}
                    placeholder="e.g. BUBT TAFE & Dept. of CSE"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ডিপার্টমেন্ট / প্রতিষ্ঠান (বাংলা)</label>
                  <input
                    type="text"
                    value={teamMemberDepartmentBn}
                    onChange={(e) => setTeamMemberDepartmentBn(e.target.value)}
                    placeholder="যেমন: বিইউবিটি টেফ ও সিএসই বিভাগ"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                  />
                </div>
              </div>

              {/* Photo Image Upload & URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">প্রোফাইল ছবি (Photo URL বা সরাসরি ফাইল আপলোড)</label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {teamMemberImage ? (
                      <img
                        src={teamMemberImage}
                        alt="Preview"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/logo.png";
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={teamMemberImage}
                      onChange={(e) => setTeamMemberImage(e.target.value)}
                      placeholder="https://... or /logo.png"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs focus:bg-white focus:outline-none focus:border-bubt-blue font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1.5 transition-colors">
                        <Upload className="w-3.5 h-3.5 text-bubt-blue" />
                        <span>Upload from device</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                const compressed = await compressImage(file, 400, 400);
                                setTeamMemberImage(compressed);
                              } catch (err) {
                                alert("Failed to process image.");
                              }
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setTeamMemberImage("/logo.png")}
                        className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 text-[11px]"
                      >
                        Use BUBT Logo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ইমেইল ঠিকানা (Email)</label>
                  <input
                    type="email"
                    value={teamMemberEmail}
                    onChange={(e) => setTeamMemberEmail(e.target.value)}
                    placeholder="member@bubt.edu.bd"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ফোন / মোবাইল (Phone)</label>
                  <input
                    type="text"
                    value={teamMemberPhone}
                    onChange={(e) => setTeamMemberPhone(e.target.value)}
                    placeholder="+8801700000000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
              </div>

              {/* Profile URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">অফিসিয়াল প্রোফাইল বা লিঙ্কডইন লিংক (Profile Link)</label>
                <input
                  type="text"
                  value={teamMemberProfileUrl}
                  onChange={(e) => setTeamMemberProfileUrl(e.target.value)}
                  placeholder="https://www.bubt.edu.bd/offices/bubt-tafe or LinkedIn profile"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-mono text-xs"
                />
              </div>

              {/* Bio / Description */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">সংক্ষিপ্ত পরিচিতি / বায়ো (Bio)</label>
                <textarea
                  rows={2}
                  value={teamMemberBio}
                  onChange={(e) => setTeamMemberBio(e.target.value)}
                  placeholder="Specialization, expertise, or key responsibilities..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTeamModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-black text-xs flex items-center gap-1.5 shadow"
                >
                  <Save className="w-3.5 h-3.5 text-amber-300" />
                  <span>{editingTeamMemberId ? "Update Member" : "Add Member"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Showcase Slide Modal */}
      {isShowcaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 my-8 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {editingSlideId ? "শোকেস স্লাইড সম্পাদনা করুন" : "নতুন শোকেস স্লাইড যুক্ত করুন"}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-sans">
                    {editingSlideId ? "Update Slide Details & High-Res Image" : "Add Labs, Campus, or Training Highlights Slide"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsShowcaseModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShowcaseSlide} className="space-y-4 text-xs">
              {/* Category selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">ক্যাটাগরি নির্বাচন করুন (Category) *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "LAB", label: "Labs", sub: "কম্পিউটার ল্যাব" },
                    { id: "CAMPUS", label: "Campus", sub: "ক্যাম্পাস" },
                    { id: "TRAINING", label: "Training", sub: "ট্রেনিং মুহূর্ত" },
                    { id: "EVENT", label: "Events", sub: "ইভেন্ট ও সেমিনার" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSlideCategory(cat.id as ShowcaseSlideCategory)}
                      className={`p-2.5 rounded-2xl border text-center transition-all ${
                        slideCategory === cat.id
                          ? "bg-bubt-navy text-white border-bubt-navy shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className="font-black text-xs">{cat.label}</div>
                      <div className={`text-[10px] ${slideCategory === cat.id ? "text-amber-300" : "text-slate-400"}`}>
                        {cat.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">স্লাইড শিরোনাম (বাংলা) *</label>
                  <input
                    type="text"
                    required
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    placeholder="যেমন: আধুনিক কম্পিউটার ল্যাব ও প্রোগ্রামিং স্টেশন"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">স্লাইড শিরোনাম (English)</label>
                  <input
                    type="text"
                    value={slideTitleEn}
                    onChange={(e) => setSlideTitleEn(e.target.value)}
                    placeholder="e.g. Advanced Computer & Networking Labs"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans font-bold"
                  />
                </div>
              </div>

              {/* Badge Tag Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ব্যাজ ট্যাগ (বাংলা)</label>
                  <input
                    type="text"
                    value={slideBadge}
                    onChange={(e) => setSlideBadge(e.target.value)}
                    placeholder="যেমন: ল্যাব ২০৩ - মিরপুর ক্যাম্পাস"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ব্যাজ ট্যাগ (English)</label>
                  <input
                    type="text"
                    value={slideBadgeEn}
                    onChange={(e) => setSlideBadgeEn(e.target.value)}
                    placeholder="e.g. Lab 203 - High Spec Workstations"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
              </div>

              {/* Slide Image Upload & URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">স্লাইড ছবি (Image URL বা সরাসরি আপলোড) *</label>
                <div className="space-y-2">
                  <div className="relative aspect-video w-full rounded-2xl bg-slate-900 border border-slate-200 overflow-hidden flex items-center justify-center">
                    {slideImage ? (
                      <img
                        src={slideImage}
                        alt="Preview"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/logo.png";
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center text-slate-400 p-4">
                        <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                        <span className="text-xs">No image selected</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={slideImage}
                      onChange={(e) => setSlideImage(e.target.value)}
                      placeholder="https://images.unsplash.com/... or upload image"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:bg-white focus:outline-none focus:border-bubt-blue font-mono"
                    />
                    <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0 flex items-center gap-1.5 transition-colors">
                      <Upload className="w-4 h-4 text-bubt-blue" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const compressed = await compressImage(file, 1280, 800);
                              setSlideImage(compressed);
                            } catch (err) {
                              alert("Failed to process image.");
                            }
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Preset quick selection */}
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-[11px] text-slate-500 font-bold">Presets:</span>
                    {[
                      {
                        label: "Modern Lab",
                        url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop",
                      },
                      {
                        label: "Campus Building",
                        url: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1200&auto=format&fit=crop",
                      },
                      {
                        label: "Coding Bootcamp",
                        url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=1200&auto=format&fit=crop",
                      },
                      {
                        label: "Seminar / Workshop",
                        url: "https://images.unsplash.com/photo-1544531585-9847b68c8c86?q=80&w=1200&auto=format&fit=crop",
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setSlideImage(preset.url)}
                        className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">বর্ণনা (বাংলা) *</label>
                  <textarea
                    rows={2}
                    required
                    value={slideDescription}
                    onChange={(e) => setSlideDescription(e.target.value)}
                    placeholder="হাতে-কলমে কোডিং, নেটওয়ার্কিং ও সফটওয়্যার প্রজেক্টের জন্য সর্বাধুনিক ওয়ার্কস্টেশন..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-bangla"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">বর্ণনা (English)</label>
                  <textarea
                    rows={2}
                    value={slideDescriptionEn}
                    onChange={(e) => setSlideDescriptionEn(e.target.value)}
                    placeholder="High-speed dual-screen terminals with dedicated server testing rack and high-speed broadband."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:bg-white focus:outline-none focus:border-bubt-blue font-sans"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsShowcaseModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white font-black text-xs flex items-center gap-1.5 shadow"
                >
                  <Save className="w-3.5 h-3.5 text-amber-300" />
                  <span>{editingSlideId ? "Update Slide" : "Save Slide"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fixed Bottom-Right Floating AI Copilot Trigger */}
      <div className="fixed bottom-6 right-6 z-40 group">
        <button
          onClick={() => setIsAiCopilotOpen(true)}
          className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 via-blue-600 to-indigo-700 hover:from-sky-400 hover:via-blue-500 hover:to-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/40 hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-white/80 relative"
          aria-label="Launch AI Copilot"
          title="Launch BUBT TAFE AI Copilot"
        >
          <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
          <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-white absolute -top-1 -right-1 animate-ping" />
          <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white absolute -top-1 -right-1" />
        </button>
        {/* Tooltip on hover */}
        <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none border border-slate-700 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>BUBT TAFE AI Copilot</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono">Gemini</span>
        </div>
      </div>
    </div>
  );
}
