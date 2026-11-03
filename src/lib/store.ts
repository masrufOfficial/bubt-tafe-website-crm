"use client";

import {
  Course,
  StudentApplication,
  Invoice,
  InternTask,
  AttendanceRecord,
  LeaveRequest,
  User,
  WorkLog,
  NoticeItem,
  LandingPageSettings,
  Certificate,
} from "./types";
import { INITIAL_CERTIFICATES, INITIAL_INTERN_CERTIFICATES } from "./initialCertificates";

export function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const INITIAL_USERS: User[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Masruf Rahman",
    email: "admin@bubt.edu.bd",
    role: "ADMIN",
    department: "Executive Management",
    phone: "+8801935734566",
    pin: "2026",
    avatar: "/logo.png",
    joinedDate: "2024-01-01",
    isActive: true,
  },
];

const INITIAL_WORK_LOGS: WorkLog[] = [];

const INITIAL_COURSES: Course[] = [
  {
    id: "course-excel-pbi",
    code: "EXCEL-PBI-01",
    title: "Advanced Excel & Power BI Training Series",
    category: "IT",
    description:
      "Master high-impact data analysis, functions & formulas, pivot tables, dashboard design, Power Query, and Power BI interactive reporting.",
    duration: "Short-Term (3 Training Series)",
    totalHours: "12 Hours",
    fees: 1800,
    schedule: "Saturday (10:00 AM - 1:00 PM)",
    seats: 30,
    enrolledCount: 14,
    isActive: true,
    trainerName: "Corporate Data Analytics Specialist",
    syllabus: [
      "Excel Basics, Advanced Functions & Complex Formulas",
      "Data Analysis, Pivot Tables & Dynamic Slicers",
      "Interactive Dashboard Design & Automation",
      "Power Query Data Modeling & Power BI Business Reporting",
    ],
  },
  {
    id: "course-comp-ai",
    code: "COMP-AI-02",
    title: "Computer Skills & AI Essentials",
    category: "IT",
    description:
      "Fundamental modern workplace skills: MS Office, Internet & Email, Google Workspace, Generative AI Tools, Digital Productivity, and Research Tools.",
    duration: "Short-Term (1 Training)",
    totalHours: "8 Hours",
    fees: 1000,
    schedule: "Saturday (2:00 PM - 5:00 PM)",
    seats: 30,
    enrolledCount: 18,
    isActive: true,
    trainerName: "Digital Productivity & AI Trainer",
    syllabus: [
      "Computer Fundamentals & MS Office Suite",
      "Internet Communication, Email & Google Workspace",
      "Modern AI Tools, ChatGPT & Generative Prompting",
      "Digital Productivity & Online Academic Research Tools",
    ],
  },
  {
    id: "course-career-prep",
    code: "CAREER-03",
    title: "Professional Career Preparation & Mock Interview",
    category: "IT",
    description:
      "Accelerate corporate readiness: Professional CV Writing, Cover Letters, LinkedIn Profile optimization, Interview Skills, HR Questions, and Mock Sessions.",
    duration: "Short-Term (1 Training)",
    totalHours: "8 Hours",
    fees: 1000,
    schedule: "Friday (3:00 PM - 6:00 PM)",
    seats: 30,
    enrolledCount: 16,
    isActive: true,
    trainerName: "Senior HR & Talent Acquisition Lead",
    syllabus: [
      "ATS-Friendly CV Writing & Tailored Cover Letters",
      "LinkedIn Profile Optimization & Personal Branding",
      "Behavioral & Technical HR Interview Preparation",
      "Live One-on-One Mock Interviews & Real-time Feedback",
    ],
  },
  {
    id: "course-content-brand",
    code: "CONTENT-04",
    title: "Content Creation & Personal Branding",
    category: "CREATIVE",
    description:
      "Become a digital creator: Canva graphic design, video editing for social media, viral content strategy, personal branding, and portfolio development.",
    duration: "Short-Term (3 Training Series)",
    totalHours: "12 Hours",
    fees: 1800,
    schedule: "Friday (10:00 AM - 1:00 PM)",
    seats: 25,
    enrolledCount: 12,
    isActive: true,
    trainerName: "Creative Media & Brand Strategist",
    syllabus: [
      "Canva Pro Graphic Design & Visual Identity",
      "Video Editing for Reels, TikTok & YouTube Shorts",
      "Social Media Content Strategy & Viral Copywriting",
      "Personal Branding & Professional Creator Portfolio",
    ],
  },
  {
    id: "course-odoo-dev",
    code: "ODOO-05",
    title: "Odoo Technical Development Training",
    category: "IT",
    description:
      "Enterprise ERP development: Odoo Architecture, Python Basics, PostgreSQL, Custom Module Development, Models, Views, QWeb Reports, and REST API Integration.",
    duration: "Short-Term Series",
    totalHours: "10 Hours",
    fees: 1000,
    schedule: "Saturday (6:00 PM - 8:30 PM)",
    seats: 25,
    enrolledCount: 11,
    isActive: true,
    trainerName: "Certified Odoo ERP Specialist",
    syllabus: [
      "Odoo Architecture, Environment & Python Basics",
      "PostgreSQL Integration & ORM Models",
      "Custom Module Architecture, XML Views & Actions",
      "QWeb Business Reports & External REST API Integration",
    ],
  },
  {
    id: "course-mikrotik-net",
    code: "MIKROTIK-06",
    title: "Professional MikroTik Network Administration",
    category: "IT",
    description:
      "Carrier-grade networking: RouterOS configuration, static/dynamic routing, enterprise firewalls, DHCP server/client, VPN tunneling, wireless, and network troubleshooting.",
    duration: "Mid-Term Certification (2.5 Months)",
    totalHours: "36 Hours",
    fees: 8000,
    schedule: "Saturday (10:00 AM - 1:00 PM)",
    seats: 25,
    enrolledCount: 15,
    isActive: true,
    trainerName: "MTCNA & MTCRE Certified Engineer",
    syllabus: [
      "Networking Fundamentals, IP Addressing & Subnetting",
      "MikroTik RouterOS Setup & DHCP Administration",
      "Advanced Firewall Filter Rules, NAT & Bandwidth Queues",
      "VPN Tunneling (PPTP/L2TP/SSTP) & Network Diagnostics",
    ],
  },
  {
    id: "course-ielts-prep",
    code: "IELTS-07",
    title: "Computer-Based IELTS Preparation",
    category: "IELTS",
    description:
      "Official computer-delivered test simulation: Listening audio labs, Academic/General Reading, Task 1 & 2 Writing frameworks, One-on-One Speaking, and full software mocks.",
    duration: "Mid-Term Certification (3 Months)",
    totalHours: "36 Hours",
    fees: 8000,
    schedule: "Saturday (2:00 PM - 5:00 PM)",
    seats: 25,
    enrolledCount: 21,
    isActive: true,
    trainerName: "British Council Certified IELTS Expert",
    syllabus: [
      "Computer-Based Listening Lab Simulation & Accent Training",
      "Speed Reading, Scanning & Skimming Strategies",
      "Task 1 & Task 2 High-Scoring Writing Frameworks",
      "Fluency-Focused Speaking Interviews & Full-Length CBT Mocks",
    ],
  },
  {
    id: "course-cyber-sec",
    code: "CYBER-08",
    title: "Cyber Defense & Ethical Hacking",
    category: "IT",
    description:
      "Hands-on offensive & defensive security: Linux command line, network vulnerability scanning, web security (OWASP Top 10), penetration testing, and security tools.",
    duration: "Mid-Term Certification (3 Months)",
    totalHours: "40 Hours",
    fees: 8000,
    schedule: "Friday (3:00 PM - 6:00 PM)",
    seats: 20,
    enrolledCount: 17,
    isActive: true,
    trainerName: "Offensive Security Certified Lead",
    syllabus: [
      "Linux Administration & Networking for Cyber Professionals",
      "Reconnaissance, Nmap Scanning & Vulnerability Assessment",
      "Web Security (OWASP Top 10) & Injection Flaws",
      "Penetration Testing Tools (Burp Suite, Metasploit, Wireshark)",
    ],
  },
  {
    id: "course-digital-mkt",
    code: "DIGITAL-09",
    title: "Digital Marketing & Freelancing",
    category: "CREATIVE",
    description:
      "Drive business growth: Search Engine Optimization (SEO), Facebook & Instagram Ads, Google Search & Display Ads, Content Marketing, and Fiverr/Upwork client acquisition.",
    duration: "Mid-Term Certification (2.5 Months)",
    totalHours: "30 Hours",
    fees: 5000,
    schedule: "Saturday (10:00 AM - 1:00 PM)",
    seats: 25,
    enrolledCount: 19,
    isActive: true,
    trainerName: "Digital Growth & Marketplace Strategist",
    syllabus: [
      "On-Page & Off-Page SEO & Keyword Research",
      "Facebook & Meta Ads Manager Campaigns & Retargeting",
      "Google Search, Display & Performance Max Ads",
      "Fiverr, Upwork Marketplace Optimization & Client Management",
    ],
  },
  {
    id: "course-python-data",
    code: "PYTHON-10",
    title: "Data Analytics with Python",
    category: "AI_DATA",
    description:
      "Turn raw data into business intelligence: Python programming, NumPy arrays, Pandas dataframes, statistical analysis, data cleaning, Seaborn visualization, and ML basics.",
    duration: "Mid-Term Certification (3 Months)",
    totalHours: "36 Hours",
    fees: 8000,
    schedule: "Saturday (2:00 PM - 5:00 PM)",
    seats: 20,
    enrolledCount: 14,
    isActive: true,
    trainerName: "Lead Python & Data Scientist",
    syllabus: [
      "Python Logic, Data Structures & Automation Scripting",
      "Data Cleaning, Wrangling & Transformation with Pandas",
      "Statistical Insights & Visual Storytelling with Seaborn",
      "Exploratory Data Analysis & Machine Learning Fundamentals",
    ],
  },
  {
    id: "course-itee-cert",
    code: "ITEE-11",
    title: "ITEE Certification Program (Government Funded)",
    category: "GOVT",
    description:
      "Government-funded Japan standard engineering: Programming fundamentals, relational databases, network protocols, information security, algorithms, and FE exam preparation.",
    duration: "Government-Funded (3 Months)",
    totalHours: "48 Hours",
    fees: 0,
    schedule: "Saturday & Sunday (Batch Scheduled)",
    seats: 25,
    enrolledCount: 24,
    isActive: true,
    trainerName: "ITEE Level-2 Certified Academic Fellow",
    syllabus: [
      "Discrete Math, Algorithms & Data Structures",
      "Computer Systems Architecture & OS Internals",
      "Database Systems, Normalization & SQL Queries",
      "Information Security & Japan FE Official Past Papers",
    ],
  },
  {
    id: "course-arvr-unity",
    code: "ARVR-12",
    title: "AR, VR & XR Development with Unity (Government Funded)",
    category: "GOVT",
    description:
      "Government-funded spatial computing: Unity 3D engine, C# scripting, 3D interaction design, AR Foundation for mobile AR, Meta Quest VR immersion, and real-world project development.",
    duration: "Government-Funded (3 Months)",
    totalHours: "48 Hours",
    fees: 0,
    schedule: "Saturday & Sunday (Batch Scheduled)",
    seats: 20,
    enrolledCount: 18,
    isActive: true,
    trainerName: "Senior Unity & XR Experience Architect",
    syllabus: [
      "Unity 3D Engine Essentials, Physics & C# Programming",
      "Spatial Computing, 3D Assets & Lighting Environments",
      "Augmented Reality Apps with AR Foundation & ARCore",
      "Virtual Reality Headset Integration & Capstone Project",
    ],
  },
  {
    id: "course-aiml-govt",
    code: "AIML-13",
    title: "Artificial Intelligence & Machine Learning with Python (Government Funded)",
    category: "GOVT",
    description:
      "Government-funded advanced AI: High-performance Python, data pipelines, Scikit-Learn algorithms, Deep Learning with PyTorch, NLP, Computer Vision, and Applied AI deployments.",
    duration: "Government-Funded (3 Months)",
    totalHours: "48 Hours",
    fees: 0,
    schedule: "Saturday & Sunday (Batch Scheduled)",
    seats: 20,
    enrolledCount: 20,
    isActive: true,
    trainerName: "AI Research Scientist & Machine Learning Lead",
    syllabus: [
      "Advanced Python & Mathematical Foundations for Machine Learning",
      "Supervised & Unsupervised Machine Learning Algorithms",
      "Deep Learning, Neural Networks & Computer Vision",
      "Natural Language Processing, LLMs & Real-World Deployments",
    ],
  },
];

const INITIAL_APPLICATIONS: StudentApplication[] = [];

const INITIAL_INVOICES: Invoice[] = [];

const INITIAL_TASKS: InternTask[] = [];

const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: "notice-1",
    title: "Admissions Open: Limited Seats Available for New Saturday Batches",
    content: "Complete your enrollment for upcoming IELTS, Full Stack Web Development & Python AI batches at BUBT TAFE Training Center. Special 10% fee waiver available for BUBT students.",
    date: "2026-03-01",
    isActive: true,
    category: "ADMISSION",
    link: "/apply",
    isPinned: true,
  },
  {
    id: "notice-2",
    title: "British Council Official IELTS Mock Test Session",
    content: "Full-length British Council authorized IELTS mock test and one-on-one speaking assessment will be held this Saturday at BUBT TAFE Training Center.",
    date: "2026-03-05",
    isActive: true,
    category: "EXAM",
    link: "#courses",
    isPinned: true,
  },
  {
    id: "notice-3",
    title: "Industry & Freelancing Career Orientation Seminar",
    content: "Free career roadmap seminar covering real-world software engineering, creative design, and global freelance marketplace strategies.",
    date: "2026-03-10",
    isActive: true,
    category: "EVENT",
    link: "#about",
  },
];

const INITIAL_LANDING_SETTINGS: LandingPageSettings = {
  coverImage: "/students-real.jpg",
  coverImageCaption: "BUBT TAFE ট্রেনিং সেন্টারের শিক্ষার্থী ও প্র্যাকটিক্যাল ল্যাব সেশন",
  heroBadge: "স্পেশালাইজড প্রফেশনাল ও ভোকেশনাল স্কিল উইং",
  heroBadge_en: "Specialized Professional & Vocational Training Wing",
  heroTitle1: "কর্মমুখী দক্ষতায় গড়ুন উজ্জ্বল ভবিষ্যৎ",
  heroTitle1_en: "Master Industry Skills at",
  heroTitle2: "BUBT TAFE ট্রেনিং সেন্টারে",
  heroTitle2_en: "BUBT TAFE Training Center",
  heroDesc:
    "মিরপুর-২, ঢাকায় অবস্থিত বিইউবিটি তাফে ট্রেনিং সেন্টারে রয়েছে অভিজ্ঞ ট্রেইনার ও আধুনিক ল্যাব সুবিধা। ব্রিটিশ কাউন্সিল পার্টনারশিপে আইইএলটিএস, ওয়েব ডেভেলপমেন্ট, ইউআই/ইউএক্স ও এআই কোর্স করে নিজেকে গড়ে তুলুন জব-রেডি।",
  heroDesc_en:
    "Located in Mirpur-2, Dhaka, BUBT TAFE Training Center provides modern computer labs, industry-certified mentors, official British Council IELTS preparation, full-stack software engineering, UI/UX design, and AI automation to make you career-ready.",
  noticeTickerEnabled: true,
  aboutTrainingCenter: {
    badge: "বিইউবিটি তাফে ট্রেনিং সেন্টার পরিচিতি",
    badge_en: "About BUBT TAFE Training Center",
    title: "দক্ষ মানবসম্পদ ও গ্লোবাল ক্যারিয়ার গঠনের অগ্রদূত",
    title_en: "Pioneering Technical Excellence & Global Career Competence",
    subtitle: "About BUBT TAFE Training Center",
    subtitle_en: "Premier Technical & Vocational Training Wing of BUBT",
    mainDescription:
      "বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি (BUBT)-এর আওতাধীন 'টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন ট্রেনিং সেন্টার' (BUBT TAFE Training Center) দেশের তরুণ প্রজন্ম ও শিক্ষার্থীদের আন্তর্জাতিক মানের কর্মমুখী ও প্রযুক্তিগত দক্ষতায় গড়ে তুলতে প্রতিশ্রুতিবদ্ধ।",
    mainDescription_en:
      "Operating under Bangladesh University of Business and Technology (BUBT), the BUBT TAFE Training Center is dedicated to empowering students and ambitious youth with globally benchmarked vocational, linguistic, and tech competencies.",
    secondaryDescription:
      "ব্রিটিশ কাউন্সিলের অফিসিয়াল অংশীদারিত্বে পরিচালিত IELTS প্রোগ্রাম থেকে শুরু করে অত্যাধুনিক ফুল স্ট্যাক ওয়েব ইঞ্জিনিয়ারিং, ডেটা সায়েন্স, কৃত্রিম বুদ্ধিমত্তা এবং ক্রিয়েটিভ ডিজাইন—প্রতিটি কোর্স সাজানো হয়েছে শতভাগ প্র্যাকটিক্যাল ও হ্যান্ডস-অন ল্যাব ভিত্তিক শিক্ষণ পদ্ধতির সমন্বয়ে।",
    secondaryDescription_en:
      "From authorized British Council IELTS exam pathways to cutting-edge full-stack software engineering, artificial intelligence, and creative media design, every curriculum is structured around 100% practical, lab-based project delivery.",
    mission:
      "শিক্ষার্থীদের তাত্ত্বিক জ্ঞানের পাশাপাশি আধুনিক ইন্ডাস্ট্রির বাস্তব চাহিদা অনুযায়ী দক্ষ করে তোলা এবং দেশীয় ও আন্তর্জাতিক জব মার্কেটপ্লেসে তাদের সফল ক্যারিয়ার নিশ্চিত করা।",
    mission_en:
      "To impart hands-on technical proficiencies that bridge academic theory with real industry demand, securing high-value careers in local and global markets.",
    vision:
      "বাংলাদেশের অন্যতম শীর্ষস্থানীয় ও বিশ্বস্ত ভোকেশনাল ও পেশাগত প্রযুক্তিগত প্রশিক্ষণ কেন্দ্র হিসেবে প্রতিষ্ঠা লাভ করা।",
    vision_en:
      "To be recognized as Bangladesh's most innovative and trusted center of technical, vocational, and technological excellence.",
    stats: [
      { label: "সফল শিক্ষার্থী ও ট্রেইনি", label_en: "Successful Graduates", value: "১২৫০+", value_en: "1,250+" },
      { label: "প্র্যাকটিক্যাল হাইটেক ল্যাব", label_en: "Hands-On Practical Labs", value: "১০০%", value_en: "100%" },
      { label: "অভিজ্ঞ প্রফেশনাল মেন্টর", label_en: "Professional Mentors", value: "২০+", value_en: "20+" },
      { label: "জব ও ইন্টার্নশিপ সাপোর্ট", label_en: "Placement Support", value: "৮৫%+", value_en: "85%+" },
    ],
    facilities: [
      {
        id: "fac-1",
        title: "অত্যাধুনিক মাল্টিমিডিয়া কম্পিউটার ল্যাব",
        title_en: "High-Tech Multimedia Computer Labs",
        description:
          "উচ্চক্ষমতাসম্পন্ন পিসি, হাই-স্পিড ব্রডব্যান্ড ইন্টারনেট এবং ইন্ডাস্ট্রি-স্ট্যান্ডার্ড সফটওয়্যার সমৃদ্ধ সার্বক্ষণিক ল্যাব সুবিধা।",
        description_en:
          "Equipped with high-performance workstations, gigabit broadband, and industry-standard creative and development toolsets.",
      },
      {
        id: "fac-2",
        title: "ব্রিটিশ কাউন্সিল অনুমোদিত এক্সাম ও ল্যাঙ্গুয়েজ উইং",
        title_en: "British Council Authorized IELTS Wing",
        description:
          "আন্তর্জাতিক মানের স্পিকিং অডিও ল্যাব, সার্বক্ষণিক মক এক্সাম ও সার্টিফাইড মাস্টার ট্রেইনারদের বিশেষ গাইডেন্স।",
        description_en:
          "Features acoustic speaking pods, weekly mock evaluations, and Band 7+ masterclasses with certified trainers.",
      },
      {
        id: "fac-3",
        title: "বাস্তবমুখী প্রজেক্ট ও পোর্টফোলিও বিল্ডিং",
        title_en: "Real-World Project & Portfolio Development",
        description:
          "শুধু লেকচার নয়, প্রতিটি কোর্সে বাস্তব ইন্ডাস্ট্রি প্রজেক্ট সম্পন্ন করে আন্তর্জাতিক মানের পোর্টফোলিও তৈরি করা হয়।",
        description_en:
          "Beyond lectures, students build deployable client deliverables to create standout professional portfolios.",
      },
      {
        id: "fac-4",
        title: "ইন্টার্নশিপ ও কর্পোরেট প্লেসমেন্ট সেল",
        title_en: "Internship & Career Placement Cell",
        description:
          "সেরা পারফরমারদের জন্য বিইউবিটি তাফে টিম এবং বিভিন্ন পার্টনার প্রতিষ্ঠানে ইন্টার্নশিপ ও জবের সরাসরি সুযোগ।",
        description_en:
          "Direct pipelines for top performers into BUBT TAFE operations, software departments, and corporate partners.",
      },
    ],
  },
};

const STORAGE_KEY = "bubt_tafe_crm_data_v5";

interface StoredData {
  courses: Course[];
  applications: StudentApplication[];
  invoices: Invoice[];
  tasks: InternTask[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  users: User[];
  workLogs: WorkLog[];
  currentPortal: "TAFE" | "FREELANCING";
  currentLanguage: "BN" | "EN";
  landingSettings: LandingPageSettings;
  notices: NoticeItem[];
  certificates: Certificate[];
}

class CRMStore {
  private data: StoredData = {
    courses: INITIAL_COURSES,
    applications: INITIAL_APPLICATIONS,
    invoices: INITIAL_INVOICES,
    tasks: INITIAL_TASKS,
    attendance: INITIAL_ATTENDANCE,
    leaves: [],
    users: INITIAL_USERS,
    workLogs: INITIAL_WORK_LOGS,
    currentPortal: "TAFE",
    currentLanguage: "EN",
    landingSettings: INITIAL_LANDING_SETTINGS,
    notices: INITIAL_NOTICES,
    certificates: INITIAL_CERTIFICATES,
  };

  private listeners: Array<() => void> = [];
  private _currentUser: User | null = null;

  public get currentUser(): User | null {
    if (this._currentUser) return this._currentUser;
    if (typeof window !== "undefined") {
      try {
        const userRaw = localStorage.getItem("bubt_tafe_crm_current_user");
        if (userRaw) {
          this._currentUser = JSON.parse(userRaw);
          return this._currentUser;
        }
      } catch {
        return null;
      }
    }
    return null;
  }

  public set currentUser(user: User | null) {
    this.setCurrentUser(user);
  }

  constructor() {
    if (typeof window !== "undefined") {
      this.load();
    }
  }

  private load() {
    try {
      const userRaw = localStorage.getItem("bubt_tafe_crm_current_user");
      if (userRaw) {
        try {
          this.currentUser = JSON.parse(userRaw);
        } catch {
          this.currentUser = null;
        }
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const hasOutdatedCourses =
          !Array.isArray(parsed.courses) ||
          parsed.courses.length < 13 ||
          parsed.courses.some((c: any) => c.code && (c.code.startsWith("TAFE-") || c.code === "FSD-02" || c.code === "UIUX-04" || c.code === "GD-05" || c.code === "TAFE-NEW-387"));

        const hasTestApplications = (parsed.applications || []).some((a: any) =>
          ["TAFE-2026-8812", "TAFE-2026-8813", "TAFE-2026-8814", "TAFE-2026-5802", "TAFE-2026-3356", "TAFE-2026-6557"].includes(a.applicationNo) ||
          ["arpita", "SCK", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(a.fullName)
        );
        const hasTestInvoices = (parsed.invoices || []).some((inv: any) =>
          ["BUBT-INV-2026-91623", "BUBT-INV-2026-75803", "BUBT-INV-2026-37632", "BUBT-INV-2026-0043", "BUBT-INV-2026-0042"].includes(inv.invoiceNumber) ||
          ["arpita", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(inv.studentName)
        );

        this.data = {
          ...this.data,
          ...parsed,
          courses: hasOutdatedCourses ? INITIAL_COURSES : parsed.courses,
          users: parsed.users?.length ? parsed.users : INITIAL_USERS,
          applications: hasTestApplications ? [] : (parsed.applications || []),
          invoices: hasTestInvoices ? [] : (parsed.invoices || []),
          workLogs: parsed.workLogs?.length ? parsed.workLogs : INITIAL_WORK_LOGS,
          currentLanguage: "EN",
          landingSettings: parsed.landingSettings || INITIAL_LANDING_SETTINGS,
          notices:
            parsed.notices?.length &&
            !parsed.notices.some((n: any) => n.title?.includes("ভর্তি চলছে"))
              ? parsed.notices
              : INITIAL_NOTICES,
          certificates: parsed.certificates?.length ? parsed.certificates : INITIAL_CERTIFICATES,
        };
        if (hasOutdatedCourses || hasTestApplications || hasTestInvoices) {
          this.save();
        }
      } else {
        // Migration support from v4 or v3
        const oldRaw = localStorage.getItem("bubt_tafe_crm_data_v4") || localStorage.getItem("bubt_tafe_crm_data_v3");
        if (oldRaw) {
          const parsedOld = JSON.parse(oldRaw);
          this.data = {
            ...this.data,
            ...parsedOld,
            courses: INITIAL_COURSES,
            workLogs: parsedOld.workLogs?.length ? parsedOld.workLogs : INITIAL_WORK_LOGS,
            landingSettings: parsedOld.landingSettings || INITIAL_LANDING_SETTINGS,
            notices: parsedOld.notices?.length ? parsedOld.notices : INITIAL_NOTICES,
            certificates: parsedOld.certificates?.length ? parsedOld.certificates : INITIAL_CERTIFICATES,
          };
        }
        this.save();
      }

      // Guarantee official 13 courses are present and obsolete courses are removed
      if (
        !this.data.courses ||
        this.data.courses.length < 13 ||
        this.data.courses.some((c: any) => c.code && (c.code.startsWith("TAFE-") || c.code === "FSD-02" || c.code === "UIUX-04" || c.code === "GD-05"))
      ) {
        this.data.courses = INITIAL_COURSES;
        this.save();
      }

      // User request: remove all test applications & invoices
      if (this.data.applications && this.data.applications.some((a) =>
        ["TAFE-2026-8812", "TAFE-2026-8813", "TAFE-2026-8814", "TAFE-2026-5802", "TAFE-2026-3356", "TAFE-2026-6557"].includes(a.applicationNo) ||
        ["arpita", "SCK", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(a.fullName)
      )) {
        this.data.applications = [];
        this.save();
      }

      if (this.data.invoices && this.data.invoices.some((inv) =>
        ["BUBT-INV-2026-91623", "BUBT-INV-2026-75803", "BUBT-INV-2026-37632", "BUBT-INV-2026-0043", "BUBT-INV-2026-0042"].includes(inv.invoiceNumber) ||
        ["arpita", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(inv.studentName)
      )) {
        this.data.invoices = [];
        this.save();
      }

      // Ensure admin user exists
      if (this.data.users) {
        let addedUsers = false;
        for (const u of INITIAL_USERS) {
          const exists = this.data.users.some(
            (existing) => existing.id === u.id || existing.email.toLowerCase() === u.email.toLowerCase()
          );
          if (!exists) {
            this.data.users.push(u);
            addedUsers = true;
          }
        }
        if (addedUsers) {
          this.save();
        }
      }

      // Ensure all 13 initial intern certificates are seeded into certificates list
      if (this.data.certificates) {
        let addedAny = false;
        for (const ic of INITIAL_INTERN_CERTIFICATES) {
          const exists = this.data.certificates.some(
            (c) => c.certificateId.toUpperCase() === ic.certificateId.toUpperCase()
          );
          if (!exists) {
            this.data.certificates.push(ic);
            addedAny = true;
          }
        }
        if (addedAny) {
          this.save();
        }
      }
    } catch (e) {
      console.error("Error loading CRM state:", e);
    }
  }

  private save() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        console.error("Error saving CRM state:", e);
      }
    }
    this.notify();
  }

  public reload() {
    this.load();
    this.notify();
  }

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  // Getters
  get courses() {
    return this.data.courses;
  }
  get applications() {
    return this.data.applications;
  }
  get invoices() {
    return this.data.invoices;
  }
  get tasks() {
    return this.data.tasks;
  }
  get attendance() {
    return this.data.attendance;
  }
  get leaves() {
    return this.data.leaves;
  }
  get users() {
    return this.data.users;
  }
  get workLogs() {
    return this.data.workLogs;
  }
  get currentPortal() {
    return this.data.currentPortal;
  }
  get currentLanguage() {
    return this.data.currentLanguage;
  }
  get landingSettings() {
    return this.data.landingSettings;
  }
  get notices() {
    return this.data.notices;
  }
  get certificates() {
    return this.data.certificates;
  }

  // Language management
  setLanguage(lang: "BN" | "EN") {
    this.data.currentLanguage = lang;
    this.save();
  }

  toggleLanguage() {
    this.data.currentLanguage = this.data.currentLanguage === "BN" ? "EN" : "BN";
    this.save();
  }

  // Portal Management
  setPortal(portal: "TAFE" | "FREELANCING") {
    this.data.currentPortal = portal;
    this.save();
  }

  // User Authentication
  setCurrentUser(user: User | null) {
    this._currentUser = user;
    if (typeof window !== "undefined") {
      try {
        if (user) {
          localStorage.setItem("bubt_tafe_crm_current_user", JSON.stringify(user));
        } else {
          localStorage.removeItem("bubt_tafe_crm_current_user");
        }
      } catch (e) {
        console.error("Failed to persist current user:", e);
      }
    }
    this.notify();
  }

  // Cloud Sync Handler
  private cloudSyncHandler: ((action: string, payload: any) => void) | null = null;
  public setCloudSyncHandler(handler: (action: string, payload: any) => void) {
    this.cloudSyncHandler = handler;
  }

  // Cloud Hydration Setters
  setApplicationsFromSync(apps: StudentApplication[]) {
    this.data.applications = apps;
    this.save();
  }

  setInvoicesFromSync(invoices: Invoice[]) {
    this.data.invoices = invoices;
    this.save();
  }

  setUsersFromSync(cloudUsers: User[]) {
    // Merge cloud users and local users, ensuring accounts are not wiped
    const merged: User[] = [...cloudUsers];
    for (const localUser of this.data.users) {
      const idx = merged.findIndex(
        (u) => u.id === localUser.id || u.email.toLowerCase() === localUser.email.toLowerCase()
      );
      if (idx === -1) {
        merged.push(localUser);
      } else {
        merged[idx] = {
          ...localUser,
          ...merged[idx],
          pin: merged[idx].pin || localUser.pin,
          internCertificateId: merged[idx].internCertificateId || localUser.internCertificateId,
          position: merged[idx].position || localUser.position,
          contribution: merged[idx].contribution || localUser.contribution,
          startingDate: merged[idx].startingDate || localUser.startingDate,
          endingDate: merged[idx].endingDate || localUser.endingDate,
        };
      }
    }

    this.data.users = merged.length > 0 ? merged : INITIAL_USERS;
    if (this.currentUser) {
      const updatedCurrent = this.data.users.find(
        (u) => u.id === this.currentUser?.id || u.email.toLowerCase() === this.currentUser?.email.toLowerCase()
      );
      if (updatedCurrent) {
        this.currentUser = {
          ...this.currentUser,
          ...updatedCurrent,
        };
      }
    }
    this.save();
  }

  setWorkLogsFromSync(cloudLogs: WorkLog[]) {
    const merged = [...cloudLogs];
    for (const localLog of this.data.workLogs) {
      const exists = merged.some(
        (m) => m.id === localLog.id || m.date === localLog.date && m.internId === localLog.internId
      );
      if (!exists) {
        merged.push(localLog);
      }
    }
    this.data.workLogs = merged;
    this.save();
  }

  setTasksFromSync(tasks: InternTask[]) {
    this.data.tasks = tasks;
    this.save();
  }

  setCoursesFromSync(courses: Course[]) {
    if (!courses || courses.length === 0) return;
    const validCloudCourses = courses.filter(
      (c) => c.code && !c.code.startsWith("TAFE-") && c.code !== "FSD-02" && c.code !== "UIUX-04" && c.code !== "GD-05" && c.code !== "TAFE-NEW-387"
    );
    if (validCloudCourses.length === 0) return;

    const merged: Course[] = validCloudCourses.map((cc) => {
      const local = INITIAL_COURSES.find((c) => c.code === cc.code) || this.data.courses.find((c) => c.code === cc.code);
      return {
        ...local,
        ...cc,
        description: cc.description || local?.description || "",
        syllabus: cc.syllabus && cc.syllabus.length > 0 ? cc.syllabus : (local?.syllabus || []),
        totalHours: cc.totalHours || local?.totalHours || "",
      };
    });

    this.data.courses = merged.length >= 13 ? merged : INITIAL_COURSES;
    this.save();
  }

  // Intern & Staff User Management
  addInternUser(intern: {
    name: string;
    email: string;
    phone: string;
    pin: string;
    department?: string;
    role?: "ADMIN" | "COUNSELOR" | "INTERN";
    internCertificateId?: string;
    position?: string;
    contribution?: string;
    startingDate?: string;
    endingDate?: string;
    issueCertificateNow?: boolean;
  }) {
    const certId = intern.internCertificateId?.trim() || this.getNextInternCertificateId();
    const newUser: User = {
      id: generateUUID(),
      name: intern.name,
      email: intern.email,
      role: intern.role || "INTERN",
      pin: intern.pin,
      phone: intern.phone,
      department: intern.department || "TAFE Operations",
      avatar: "/logo.png",
      joinedDate: new Date().toISOString().split("T")[0],
      isActive: true,
      internCertificateId: certId,
      position: intern.position || "Training & Operations Intern",
      contribution: intern.contribution,
      startingDate: intern.startingDate || "September 2025",
      endingDate: intern.endingDate || "February 2026",
    };
    this.data.users.push(newUser);

    // Auto-create or link corresponding certificate if issueCertificateNow is true (default true)
    if (intern.issueCertificateNow !== false) {
      const existingCertIndex = this.data.certificates.findIndex(
        (c) => c.certificateId.toUpperCase() === certId.toUpperCase()
      );
      const certData: Certificate = {
        id: generateUUID(),
        certificateId: certId,
        studentName: intern.name,
        studentEmail: intern.email,
        studentPhone: intern.phone,
        courseName: "BUBT TAFE Executive Internship & Professional Training Program",
        courseDuration: `${intern.startingDate || "September 2025"} - ${intern.endingDate || "February 2026"} (6 Months)`,
        startingDate: intern.startingDate || "September 2025",
        endingDate: intern.endingDate || "February 2026",
        venue: "BUBT Campus, Dhaka",
        issueDate: "21 April 2026",
        status: "VERIFIED",
        position: intern.position || "Training & Operations Intern",
        contribution: intern.contribution || `Active contributions to BUBT TAFE ${intern.department || "Operations"} wing.`,
        isIntern: true,
        department: intern.department || "TAFE Operations",
        issuedBy: "Executive Management & Academic Directorate, BUBT TAFE",
        createdAt: new Date().toISOString(),
      };

      if (existingCertIndex !== -1) {
        this.data.certificates[existingCertIndex] = {
          ...this.data.certificates[existingCertIndex],
          ...certData,
          id: this.data.certificates[existingCertIndex].id,
        };
      } else {
        this.data.certificates.unshift(certData);
      }
    }

    this.save();
    this.cloudSyncHandler?.("ADD_USER", newUser);
    if (newUser.internCertificateId) {
      const createdCert = this.data.certificates.find(
        (c) => c.certificateId.toUpperCase() === newUser.internCertificateId?.toUpperCase()
      );
      if (createdCert) {
        this.cloudSyncHandler?.("ADD_CERTIFICATE", createdCert);
      }
    }
    return newUser;
  }

  updateUser(updated: Partial<User> & { id: string }) {
    const index = this.data.users.findIndex((u) => u.id === updated.id);
    if (index !== -1) {
      this.data.users[index] = {
        ...this.data.users[index],
        ...updated,
      };
      if (this.currentUser && this.currentUser.id === updated.id) {
        this.currentUser = {
          ...this.currentUser,
          ...updated,
        };
      }
      this.save();
      this.cloudSyncHandler?.("UPDATE_USER", this.data.users[index]);
      return this.data.users[index];
    } else if (this.currentUser && (this.currentUser.id === updated.id || this.currentUser.email.toLowerCase() === (updated.email || "").toLowerCase())) {
      const newUser: User = {
        ...this.currentUser,
        ...updated,
      };
      this.data.users.push(newUser);
      this.currentUser = newUser;
      this.save();
      this.cloudSyncHandler?.("UPDATE_USER", newUser);
      return newUser;
    }
    return null;
  }

  deleteInternUser(userId: string, removeCertificate: boolean = false) {
    const userToDelete = this.data.users.find((u) => u.id === userId);
    if (removeCertificate && userToDelete?.internCertificateId) {
      const certId = userToDelete.internCertificateId;
      this.data.certificates = this.data.certificates.filter(
        (c) => c.certificateId.toUpperCase() !== certId.toUpperCase()
      );
      this.cloudSyncHandler?.("DELETE_CERTIFICATE", { id: certId });
    }
    this.data.users = this.data.users.filter((u) => u.id !== userId);
    this.save();
    this.cloudSyncHandler?.("DELETE_USER", { id: userId });
  }

  // Course Actions
  addCourse(course: Omit<Course, "id" | "enrolledCount">) {
    const newCourse: Course = {
      ...course,
      id: generateUUID(),
      enrolledCount: 0,
      isActive: course.isActive !== undefined ? course.isActive : true,
    };
    this.data.courses.push(newCourse);
    this.save();
    this.cloudSyncHandler?.("ADD_COURSE", newCourse);
    return newCourse;
  }

  updateCourse(id: string, updates: Partial<Course>) {
    this.data.courses = this.data.courses.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );
    this.save();
    const updated = this.data.courses.find((c) => c.id === id);
    if (updated) {
      this.cloudSyncHandler?.("UPDATE_COURSE", updated);
    }
  }

  deleteCourse(id: string) {
    this.data.courses = this.data.courses.filter((c) => c.id !== id);
    this.save();
    this.cloudSyncHandler?.("DELETE_COURSE", { id });
  }

  // Student Application Actions
  addApplication(
    app: Omit<StudentApplication, "id" | "applicationNo" | "status" | "appliedAt">
  ) {
    const now = new Date();
    const appNo = `TAFE-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApp: StudentApplication = {
      ...app,
      id: generateUUID(),
      applicationNo: appNo,
      status: "PENDING",
      appliedAt: now.toISOString(),
      nidOrBirthCert: app.nidOrBirthCert || "Submitted at Front Desk",
      gender: app.gender || "Male",
      address: app.address || (app.institute ? `Affiliated with ${app.institute}` : "Dhaka, Bangladesh"),
      preferredBatch: app.preferredBatch || "Regular Batch",
    };
    this.data.applications.unshift(newApp);
    this.save();
    this.cloudSyncHandler?.("ADD_APPLICATION", newApp);
    return newApp;
  }

  updateApplicationStatus(
    id: string,
    status: "PENDING" | "REVIEWED" | "ADMITTED" | "REJECTED"
  ) {
    this.data.applications = this.data.applications.map((a) =>
      a.id === id ? { ...a, status } : a
    );
    this.save();
    this.cloudSyncHandler?.("UPDATE_APPLICATION_STATUS", { id, status });
  }

  // Certificate Actions
  getNextCertificateId(): string {
    let maxNum = 333; // Default baseline per user requirement: new students start from 00334
    for (const cert of this.data.certificates) {
      const match = cert.certificateId.match(/TAFE-25-BUBT-(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    const nextNum = maxNum + 1;
    return `TAFE-25-BUBT-${String(nextNum).padStart(5, "0")}`;
  }

  getNextInternCertificateId(): string {
    // User requirement: new intern IDs start from TAFE-BUBT-CERT-2026-0013
    let maxNum = 12; // Start from 0013 if no new intern user created yet
    const regex = /TAFE-BUBT-CERT-(\d{4})-(\d{4})/i;

    // Check users with assigned internCertificateId
    for (const user of this.data.users) {
      if (user.internCertificateId) {
        const match = user.internCertificateId.match(regex);
        if (match) {
          const num = parseInt(match[2], 10);
          if (!isNaN(num) && num >= 13 && num > maxNum) {
            maxNum = num;
          }
        }
      }
    }

    // Check certificates with IDs above 13
    for (const cert of this.data.certificates) {
      const match = cert.certificateId.match(regex);
      if (match) {
        const num = parseInt(match[2], 10);
        if (!isNaN(num) && num > 13 && num > maxNum) {
          maxNum = num;
        }
      }
    }

    const nextNum = maxNum < 13 ? 13 : maxNum + 1;
    return `TAFE-BUBT-CERT-2026-${String(nextNum).padStart(4, "0")}`;
  }

  issueCertificate(
    cert: Omit<Certificate, "id" | "certificateId" | "createdAt"> & { certificateId?: string }
  ): Certificate {
    const certId = cert.certificateId || this.getNextCertificateId();
    const newCert: Certificate = {
      ...cert,
      id: generateUUID(),
      certificateId: certId,
      status: cert.status || "VERIFIED",
      venue: cert.venue || "BUBT Campus",
      issuedBy: cert.issuedBy || this.currentUser?.name || "BUBT TAFE Administration",
      createdAt: new Date().toISOString(),
    };
    this.data.certificates.unshift(newCert);
    this.save();
    this.cloudSyncHandler?.("ADD_CERTIFICATE", newCert);
    return newCert;
  }

  markStudentCompletedAndIssueCertificate(
    applicationId: string,
    details?: {
      duration?: string;
      venue?: string;
      position?: string;
      issueDate?: string;
      remarks?: string;
    }
  ) {
    const app = this.data.applications.find((a) => a.id === applicationId);
    if (!app) return null;

    app.status = "ADMITTED";

    const certId = this.getNextCertificateId();
    const course = this.data.courses.find((c) => c.id === app.courseId);

    const newCert: Certificate = {
      id: generateUUID(),
      certificateId: certId,
      studentName: app.fullName,
      studentEmail: app.email,
      studentPhone: app.phone,
      courseName: app.courseName || course?.title || "TAFE Professional Course",
      courseDuration: details?.duration || course?.totalHours || course?.duration || "36 Hours",
      venue: details?.venue || "BUBT Campus",
      issueDate:
        details?.issueDate ||
        new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
      status: "VERIFIED",
      position: details?.position || undefined,
      studentAppId: app.id,
      issuedBy: this.currentUser?.name || "BUBT TAFE Administration",
      remarks: details?.remarks,
      createdAt: new Date().toISOString(),
    };

    this.data.certificates.unshift(newCert);
    this.save();
    this.cloudSyncHandler?.("ADD_CERTIFICATE", newCert);
    return { application: app, certificate: newCert };
  }

  getCertificateById(searchQuery: string): Certificate | null {
    if (!searchQuery) return null;
    const clean = searchQuery.trim().toLowerCase();

    // 1. Exact match on certificateId or id
    let found = this.data.certificates.find(
      (c) =>
        c.certificateId.toLowerCase() === clean ||
        c.id.toLowerCase() === clean
    );
    if (found) return found;

    // 2. Try intern certificate format search
    if (clean.includes("cert") || clean.startsWith("tafe-bubt")) {
      found = this.data.certificates.find((c) =>
        c.certificateId.toLowerCase().includes(clean)
      );
      if (found) return found;
    }

    // 3. Numeric ID matching
    const numericPart = clean.replace(/[^0-9]/g, "");
    if (numericPart) {
      // Check intern certificate numeric match (e.g. searching "0001" or "0013" or "13")
      const internPadded = `tafe-bubt-cert-2026-${numericPart.padStart(4, "0")}`;
      found = this.data.certificates.find(
        (c) => c.certificateId.toLowerCase() === internPadded
      );
      if (found) return found;

      // Check student certificate numeric match (e.g. searching "00001" or "00334")
      const studentPadded = `tafe-25-bubt-${numericPart.padStart(5, "0")}`;
      found = this.data.certificates.find(
        (c) => c.certificateId.toLowerCase() === studentPadded
      );
      if (found) return found;
    }

    // 4. Name match (case-insensitive)
    if (clean.length >= 3) {
      found = this.data.certificates.find(
        (c) => c.studentName.toLowerCase().includes(clean)
      );
      if (found) return found;
    }

    return null;
  }

  updateCertificate(id: string, updates: Partial<Certificate>) {
    this.data.certificates = this.data.certificates.map((c) =>
      c.id === id || c.certificateId.toLowerCase() === id.toLowerCase()
        ? { ...c, ...updates }
        : c
    );
    this.save();
    const updated = this.data.certificates.find(
      (c) => c.id === id || c.certificateId.toLowerCase() === id.toLowerCase()
    );
    if (updated) {
      this.cloudSyncHandler?.("UPDATE_CERTIFICATE", updated);
    }
    return updated;
  }

  deleteCertificate(id: string) {
    this.data.certificates = this.data.certificates.filter(
      (c) => c.id !== id && c.certificateId.toLowerCase() !== id.toLowerCase()
    );
    this.save();
    this.cloudSyncHandler?.("DELETE_CERTIFICATE", { id });
  }

  setCertificatesFromSync(certificates: Certificate[]) {
    if (!certificates || certificates.length === 0) return;
    const certMap = new Map<string, Certificate>();
    for (const c of this.data.certificates) {
      certMap.set(c.certificateId.toUpperCase(), c);
    }
    for (const c of certificates) {
      certMap.set(c.certificateId.toUpperCase(), c);
    }
    this.data.certificates = Array.from(certMap.values());
    this.save();
  }

  // Invoice & Payment Actions
  createInvoice(
    invoice: Omit<Invoice, "id" | "invoiceNumber" | "issuedAt">
  ) {
    const now = new Date();
    const invNo = `BUBT-INV-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newInvoice: Invoice = {
      ...invoice,
      id: generateUUID(),
      invoiceNumber: invNo,
      issuedAt: now.toISOString(),
    };

    this.data.invoices.unshift(newInvoice);

    if (newInvoice.status === "PAID") {
      this.updateApplicationStatus(newInvoice.studentAppId, "ADMITTED");
      const course = this.data.courses.find((c) => c.id === newInvoice.courseId);
      if (course) {
        course.enrolledCount = (course.enrolledCount || 0) + 1;
      }
    }

    this.save();
    this.cloudSyncHandler?.("ADD_INVOICE", newInvoice);
    return newInvoice;
  }

  createInvoiceAndAdmit(
    applicationId: string,
    paymentDetails: {
      discount: number;
      paidAmount: number;
      paymentMethod: any;
      transactionId?: string;
      issuedBy?: string;
    }
  ) {
    const app = this.data.applications.find((a) => a.id === applicationId);
    if (!app) return null;

    const course = this.data.courses.find((c) => c.id === app.courseId);
    const netPayable = Math.max(0, app.courseFee - paymentDetails.discount);
    const dueAmount = Math.max(0, netPayable - paymentDetails.paidAmount);
    const status = dueAmount === 0 ? "PAID" : paymentDetails.paidAmount > 0 ? "PARTIAL" : "UNPAID";

    const inv = this.createInvoice({
      studentAppId: app.id,
      studentName: app.fullName,
      studentEmail: app.email,
      studentPhone: app.phone,
      bubtStudentId: app.bubtStudentId,
      courseId: app.courseId,
      courseName: app.courseName,
      courseCode: course?.code || "TAFE-101",
      courseFee: app.courseFee,
      discount: paymentDetails.discount,
      netPayable,
      paidAmount: paymentDetails.paidAmount,
      dueAmount,
      paymentMethod: paymentDetails.paymentMethod,
      transactionId: paymentDetails.transactionId,
      status,
      issuedBy: paymentDetails.issuedBy || "Masruf Rahman",
      receiptSentEmail: true,
    });

    app.invoiceId = inv.id;
    app.status = "ADMITTED";
    app.admittedAt = new Date().toISOString();
    this.save();
    this.cloudSyncHandler?.("UPDATE_APPLICATION_STATUS", { id: app.id, status: "ADMITTED" });
    return inv;
  }

  // Task Actions
  addTask(
    task: Omit<InternTask, "id" | "createdAt" | "status">
  ) {
    const newTask: InternTask = {
      ...task,
      id: generateUUID(),
      status: "TODO",
      createdAt: new Date().toISOString(),
    };
    this.data.tasks.unshift(newTask);
    this.save();
    this.cloudSyncHandler?.("ADD_TASK", newTask);
    return newTask;
  }

  updateTaskStatus(
    id: string,
    status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED",
    workNotes?: string
  ) {
    this.data.tasks = this.data.tasks.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          status,
          workNotes: workNotes !== undefined ? workNotes : t.workNotes,
          completedAt:
            status === "COMPLETED" ? new Date().toISOString() : t.completedAt,
        };
      }
      return t;
    });
    this.save();
    this.cloudSyncHandler?.("UPDATE_TASK_STATUS", { id, status });
  }

  deleteTask(id: string) {
    this.data.tasks = this.data.tasks.filter((t) => t.id !== id);
    this.save();
    this.cloudSyncHandler?.("DELETE_TASK", { id });
  }

  punchAttendance(internId: string, action: "CHECK_IN" | "CHECK_OUT", note?: string) {
    const today = new Date().toISOString().split("T")[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const user = this.data.users.find((u) => u.id === internId);
    const internName = user?.name || "Intern";

    if (action === "CHECK_IN") {
      let record = this.data.attendance.find((a) => a.internId === internId && a.date === today);
      if (!record) {
        record = {
          id: "att-" + Date.now(),
          internId,
          internName,
          date: today,
          checkInTime: timeStr,
          status: "PRESENT",
          note: note || "Saturday shift check-in",
        };
        this.data.attendance.unshift(record);
      } else {
        record.checkInTime = timeStr;
        record.status = "PRESENT";
      }
      this.save();
      this.cloudSyncHandler?.("ADD_ATTENDANCE", record);
      return record;
    } else {
      let record = this.data.attendance.find((a) => a.internId === internId && a.date === today);
      if (record) {
        record.checkOutTime = timeStr;
        record.workingHours = 7.5;
      } else {
        record = {
          id: "att-" + Date.now(),
          internId,
          internName,
          date: today,
          checkInTime: "09:00 AM",
          checkOutTime: timeStr,
          workingHours: 7.5,
          status: "PRESENT",
          note: note || "Saturday shift check-out",
        };
        this.data.attendance.unshift(record);
      }
      this.save();
      this.cloudSyncHandler?.("ADD_ATTENDANCE", record);
      return record;
    }
  }

  // Attendance Actions (Punch Clock)
  punchIn(internId: string, internName: string, note?: string) {
    const today = new Date().toISOString().split("T")[0];
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newRecord: AttendanceRecord = {
      id: "att-" + Date.now(),
      internId,
      internName,
      date: today,
      checkInTime: timeStr,
      status: "PRESENT",
      note: note || "Regular Saturday training center shift",
    };

    this.data.attendance.unshift(newRecord);
    this.save();
    this.cloudSyncHandler?.("ADD_ATTENDANCE", newRecord);
    return newRecord;
  }

  punchOut(recordId: string) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    this.data.attendance = this.data.attendance.map((a) => {
      if (a.id === recordId) {
        return {
          ...a,
          checkOutTime: timeStr,
          workingHours: 7.5,
        };
      }
      return a;
    });
    this.save();
    const updated = this.data.attendance.find((a) => a.id === recordId);
    if (updated) {
      this.cloudSyncHandler?.("ADD_ATTENDANCE", updated);
    }
  }

  // Leave Requests
  submitLeave(
    leave: Omit<LeaveRequest, "id" | "status" | "appliedDate">
  ) {
    const newLeave: LeaveRequest = {
      ...leave,
      id: "leave-" + Date.now(),
      status: "PENDING",
      appliedDate: new Date().toISOString(),
    };
    this.data.leaves.unshift(newLeave);
    this.save();
    this.cloudSyncHandler?.("ADD_LEAVE_REQUEST", newLeave);
    return newLeave;
  }

  updateLeaveStatus(id: string, status: "APPROVED" | "REJECTED", adminRemark?: string) {
    this.data.leaves = this.data.leaves.map((l) =>
      l.id === id ? { ...l, status, adminRemark } : l
    );
    this.save();
    const updatedLeave = this.data.leaves.find((l) => l.id === id);
    if (updatedLeave) {
      this.cloudSyncHandler?.("UPDATE_LEAVE_STATUS", updatedLeave);
    }
  }

  applyLeave(
    leave: Omit<LeaveRequest, "id" | "status" | "appliedDate">
  ) {
    return this.submitLeave(leave);
  }

  setAttendanceFromSync(records: AttendanceRecord[]) {
    if (!records || records.length === 0) return;
    const attMap = new Map<string, AttendanceRecord>();
    for (const a of this.data.attendance) {
      attMap.set(`${a.internId}_${a.date}`, a);
    }
    for (const a of records) {
      attMap.set(`${a.internId}_${a.date}`, a);
    }
    this.data.attendance = Array.from(attMap.values());
    this.save();
  }

  setLeavesFromSync(leaves: LeaveRequest[]) {
    if (!leaves || leaves.length === 0) return;
    const leaveMap = new Map<string, LeaveRequest>();
    for (const l of this.data.leaves) {
      leaveMap.set(l.id, l);
    }
    for (const l of leaves) {
      leaveMap.set(l.id, l);
    }
    this.data.leaves = Array.from(leaveMap.values());
    this.save();
  }

  // Daily Work Logs
  submitWorkLog(log: Omit<WorkLog, "id" | "submittedAt">) {
    const newLog: WorkLog = {
      ...log,
      id: "log-" + Date.now(),
      status: log.status || "PENDING_REVIEW",
      submittedAt: new Date().toISOString(),
    };
    this.data.workLogs.unshift(newLog);
    this.save();
    this.cloudSyncHandler?.("ADD_WORK_LOG", newLog);
    return newLog;
  }

  updateWorkLog(id: string, updates: Partial<WorkLog>) {
    this.data.workLogs = this.data.workLogs.map((log) =>
      log.id === id ? { ...log, ...updates } : log
    );
    this.save();
    const updated = this.data.workLogs.find((l) => l.id === id);
    if (updated) {
      this.cloudSyncHandler?.("UPDATE_WORK_LOG", updated);
    }
    return updated;
  }

  deleteWorkLog(id: string) {
    this.data.workLogs = this.data.workLogs.filter((l) => l.id !== id);
    this.save();
    this.cloudSyncHandler?.("DELETE_WORK_LOG", { id });
  }

  // Landing Page CMS Management
  updateLandingSettings(settings: Partial<LandingPageSettings>) {
    this.data.landingSettings = {
      ...this.data.landingSettings,
      ...settings,
      aboutTrainingCenter: settings.aboutTrainingCenter
        ? {
            ...this.data.landingSettings.aboutTrainingCenter,
            ...settings.aboutTrainingCenter,
          }
        : this.data.landingSettings.aboutTrainingCenter,
    };
    this.save();
    this.cloudSyncHandler?.("UPDATE_LANDING_SETTINGS", this.data.landingSettings);
  }

  resetLandingSettings() {
    this.data.landingSettings = INITIAL_LANDING_SETTINGS;
    this.save();
    this.cloudSyncHandler?.("UPDATE_LANDING_SETTINGS", this.data.landingSettings);
  }

  addNotice(notice: Omit<NoticeItem, "id">) {
    const newNotice: NoticeItem = {
      ...notice,
      id: generateUUID(),
    };
    this.data.notices.unshift(newNotice);
    this.save();
    this.cloudSyncHandler?.("ADD_NOTICE", newNotice);
    return newNotice;
  }

  updateNotice(id: string, updated: Partial<NoticeItem>) {
    this.data.notices = this.data.notices.map((n) =>
      n.id === id ? { ...n, ...updated } : n
    );
    this.save();
    const item = this.data.notices.find((n) => n.id === id);
    if (item) {
      this.cloudSyncHandler?.("UPDATE_NOTICE", item);
    }
  }

  deleteNotice(id: string) {
    this.data.notices = this.data.notices.filter((n) => n.id !== id);
    this.save();
    this.cloudSyncHandler?.("DELETE_NOTICE", { id });
  }

  toggleNoticeStatus(id: string) {
    this.data.notices = this.data.notices.map((n) =>
      n.id === id ? { ...n, isActive: !n.isActive } : n
    );
    this.save();
    const item = this.data.notices.find((n) => n.id === id);
    if (item) {
      this.cloudSyncHandler?.("UPDATE_NOTICE", item);
    }
  }

  toggleNoticePin(id: string) {
    this.data.notices = this.data.notices.map((n) =>
      n.id === id ? { ...n, isPinned: !n.isPinned } : n
    );
    this.save();
    const item = this.data.notices.find((n) => n.id === id);
    if (item) {
      this.cloudSyncHandler?.("UPDATE_NOTICE", item);
    }
  }

  setNoticesFromSync(notices: NoticeItem[]) {
    this.data.notices = notices;
    this.save();
  }

  // Reset
  resetDefaults() {
    this.data = {
      courses: INITIAL_COURSES,
      applications: INITIAL_APPLICATIONS,
      invoices: INITIAL_INVOICES,
      tasks: INITIAL_TASKS,
      attendance: INITIAL_ATTENDANCE,
      leaves: [],
      users: INITIAL_USERS,
      workLogs: INITIAL_WORK_LOGS,
      currentPortal: "TAFE",
      currentLanguage: "BN",
      landingSettings: INITIAL_LANDING_SETTINGS,
      notices: INITIAL_NOTICES,
      certificates: INITIAL_CERTIFICATES,
    };
    this.save();
  }
}

export const crmStore = new CRMStore();
