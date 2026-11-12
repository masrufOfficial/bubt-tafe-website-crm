export type UserRole = "ADMIN" | "COUNSELOR" | "INTERN" | "EVALUATOR";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  phone?: string;
  pin?: string;
  avatar?: string;
  joinedDate?: string;
  isActive?: boolean;
  internCertificateId?: string;
  position?: string;
  contribution?: string;
  startingDate?: string;
  endingDate?: string;
}

export type CourseCategory = "IT" | "IELTS" | "CREATIVE" | "AI_DATA" | "GOVT";

export interface Course {
  id: string;
  code: string;
  title: string;
  category: CourseCategory;
  description: string;
  duration: string;
  totalHours: string;
  fees: number;
  discountFee?: number;
  schedule: string;
  seats: number;
  enrolledCount: number;
  isActive: boolean;
  syllabus: string[];
  trainerName?: string;
}

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED";

export interface InternTask {
  id: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedToName: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
  workNotes?: string;
}

export type AttendanceStatus = "PRESENT" | "LATE" | "HALF_DAY" | "ABSENT";

export interface AttendanceRecord {
  id: string;
  internId: string;
  internName: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  workingHours?: number;
  status: AttendanceStatus;
  note?: string;
}

export type LeaveType = "SICK" | "CASUAL" | "ACADEMIC";
export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface LeaveRequest {
  id: string;
  internId: string;
  internName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  adminRemark?: string;
}

export type WorkLogStatus = "PENDING_REVIEW" | "REVIEWED" | "ACKNOWLEDGED";

export interface WorkLog {
  id: string;
  internId: string;
  internName: string;
  date: string;
  tasksCompleted: string;
  progressPercentage: number;
  blockers?: string;
  timeSpentHours: number;
  submittedAt: string;
  status?: WorkLogStatus;
  adminFeedback?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type ApplicationStatus = "PENDING" | "REVIEWED" | "ADMITTED" | "REJECTED";

export interface StudentApplication {
  id: string;
  applicationNo: string;
  fullName: string;
  email: string;
  phone: string;
  altPhone?: string;
  bubtStudentId?: string;
  occupation?: string;
  institute?: string;
  comment?: string;
  nidOrBirthCert?: string;
  gender?: "Male" | "Female" | "Other";
  address?: string;
  courseId: string;
  courseName: string;
  courseFee: number;
  preferredBatch: string;
  status: ApplicationStatus;
  appliedAt: string;
  admittedAt?: string;
  invoiceId?: string;
  notes?: string;
}

export type CertificateStatus = "VERIFIED" | "COMPLETED" | "REVOKED";

export interface Certificate {
  id: string;
  certificateId: string; // Format: TAFE-25-BUBT-00001, TAFE-BUBT-CERT-2026-0001
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  courseName: string;
  courseDuration: string;
  venue: string;
  issueDate: string;
  status: CertificateStatus;
  position?: string; // e.g. "Marketing Executive", "1st", etc.
  contribution?: string; // key contribution / role statement
  startingDate?: string; // e.g. "September 2025"
  endingDate?: string; // e.g. "February 2026"
  isIntern?: boolean; // true for intern certificates
  department?: string;
  studentAppId?: string;
  issuedBy?: string;
  remarks?: string;
  createdAt?: string;
}

export type PaymentMethod = "BKASH" | "NAGAD" | "BANK" | "CASH";
export type PaymentStatus = "PAID" | "PARTIAL" | "UNPAID";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentAppId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  bubtStudentId?: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  courseFee: number;
  discount: number;
  netPayable: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  status: PaymentStatus;
  issuedAt: string;
  issuedBy: string;
  receiptSentEmail: boolean;
}

export type NoticeCategory = "ADMISSION" | "EXAM" | "GENERAL" | "EVENT";

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  date: string;
  isActive: boolean;
  category: NoticeCategory;
  link?: string;
  isPinned?: boolean;
}

export interface AboutFacilityItem {
  id: string;
  title: string;
  title_en?: string;
  description: string;
  description_en?: string;
  iconName?: string;
}

export type TeamMemberCategory = "OFFICIAL" | "INTERN" | "TRAINER";

export interface TeamMemberItem {
  id: string;
  name: string;
  name_bn?: string;
  role: string;
  role_bn?: string;
  category: TeamMemberCategory;
  department?: string;
  department_bn?: string;
  image: string;
  email?: string;
  phone?: string;
  profileUrl?: string;
  bio?: string;
  bio_bn?: string;
  order?: number;
}

export type ShowcaseSlideCategory = "LAB" | "CAMPUS" | "TRAINING" | "EVENT";

export interface ShowcaseSlideItem {
  id: string;
  title: string;
  title_en?: string;
  category: ShowcaseSlideCategory;
  description: string;
  description_en?: string;
  image: string;
  badge?: string;
  badge_en?: string;
  order?: number;
}

export interface LandingPageSettings {
  coverImage: string;
  coverImageCaption?: string;
  heroBadge: string;
  heroBadge_en?: string;
  heroTitle1: string;
  heroTitle1_en?: string;
  heroTitle2: string;
  heroTitle2_en?: string;
  heroDesc: string;
  heroDesc_en?: string;
  noticeTickerEnabled: boolean;
  aboutTrainingCenter: {
    badge: string;
    badge_en?: string;
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    mainDescription: string;
    mainDescription_en?: string;
    secondaryDescription: string;
    secondaryDescription_en?: string;
    mission: string;
    mission_en?: string;
    vision: string;
    vision_en?: string;
    stats: { label: string; label_en?: string; value: string; value_en?: string }[];
    facilities: AboutFacilityItem[];
  };
  team?: {
    badge: string;
    badge_en?: string;
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    members: TeamMemberItem[];
  };
  showcase?: {
    badge: string;
    badge_en?: string;
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    slides: ShowcaseSlideItem[];
  };
  ieltsPopup?: {
    enabled: boolean;
    title?: string;
    title_bn?: string;
    title_en?: string;
    description?: string;
    description_bn?: string;
    description_en?: string;
    badge?: string;
    ctaText?: string;
    ctaText_en?: string;
    ctaUrl?: string;
    image?: string;
  };
}
