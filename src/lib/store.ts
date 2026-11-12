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
  TeamMemberItem,
  ShowcaseSlideItem,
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

const COURSE_DEFAULT_HOURS_BY_CODE: Record<string, string> = {
  "EXCEL-PBI-01": "12 Hours",
  "COMP-AI-02": "8 Hours",
  "CAREER-03": "8 Hours",
  "CONTENT-04": "12 Hours",
  "ODOO-05": "10 Hours",
  "MIKROTIK-06": "36 Hours",
  "IELTS-07": "36 Hours",
  "CYBER-08": "40 Hours",
  "DIGITAL-09": "30 Hours",
  "PYTHON-10": "36 Hours",
  "ITEE-11": "48 Hours",
  "ARVR-12": "48 Hours",
  "AIML-13": "48 Hours",
};

export function normalizeCourseHours(
  duration?: string | null,
  totalHours?: string | null,
  code?: string | null
): string {
  const cleanCode = (code || "").trim().toUpperCase();
  const dur = (duration || "").trim();
  const tot = (totalHours || "").trim();

  const isLegacyNonHourText = (val: string) =>
    /short-term|mid-term|government-funded|month|week|series|training|certification/i.test(val);

  if (dur && !isLegacyNonHourText(dur)) {
    const m = dur.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h\b)/i) || dur.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
    if (m) return `${m[1]} Hours`;
  }

  if (tot && !isLegacyNonHourText(tot)) {
    const m = tot.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h\b)/i) || tot.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
    if (m) return `${m[1]} Hours`;
  }

  const embeddedHourMatch =
    dur.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/i) ||
    tot.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/i);
  if (embeddedHourMatch) {
    return `${embeddedHourMatch[1]} Hours`;
  }

  if (cleanCode && COURSE_DEFAULT_HOURS_BY_CODE[cleanCode]) {
    return COURSE_DEFAULT_HOURS_BY_CODE[cleanCode];
  }

  return "12 Hours";
}

const INITIAL_COURSES: Course[] = [
  {
    id: "course-excel-pbi",
    code: "EXCEL-PBI-01",
    title: "Advanced Excel & Power BI Training Series",
    category: "IT",
    description:
      "Master high-impact data analysis, functions & formulas, pivot tables, dashboard design, Power Query, and Power BI interactive reporting.",
    duration: "12 Hours",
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
    duration: "8 Hours",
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
    duration: "8 Hours",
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
    duration: "12 Hours",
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
    duration: "10 Hours",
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
    duration: "36 Hours",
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
    duration: "36 Hours",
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
    duration: "40 Hours",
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
    duration: "30 Hours",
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
    duration: "36 Hours",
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
    duration: "48 Hours",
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
    duration: "48 Hours",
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
    duration: "48 Hours",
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
  coverImage: "/hero-student.jpg",
  coverImageCaption: "BUBT TAFE ট্রেনিং সেন্টারের শিক্ষার্থী ও প্র্যাকটিক্যাল ক্যারিয়ার সেশন",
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
  noticeTickerEnabled: false,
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
  team: {
    badge: "আমাদের দক্ষ নেতৃত্ব, ইন্টার্ন ও ট্রেইনার টিম",
    badge_en: "Meet Our Officials, Interns & Certified Trainers",
    title: "দক্ষ মানবসম্পদ ও পেশাদার প্রশিক্ষক দল",
    title_en: "Empowering Careers with Expert Leadership & Mentorship",
    subtitle: "BUBT TAFE Leadership, Operations & Mentorship Wing",
    subtitle_en: "Dedicated leadership, dynamic interns, and industry-certified trainers committed to practical career excellence.",
    members: [
      // Officials (from https://www.bubt.edu.bd/offices/bubt-tafe)
      {
        id: "team-off-1",
        name: "Sudipto Chaki",
        name_bn: "সুদীপ্ত চাকি",
        role: "Director (Acting) & Assistant Professor (CSE)",
        role_bn: "ভারপ্রাপ্ত পরিচালক ও সহকারী অধ্যাপক (সিএসই)",
        category: "OFFICIAL",
        department: "BUBT TAFE & Dept. of CSE",
        department_bn: "বিইউবিটি তাফে ও সিএসই বিভাগ",
        image: "https://www.bubt.edu.bd/storage/office_staff_image/sudipto-chaki_19020332033_ff8bd686-bd3f-42c9-9919-9b85c9182fb5.jpg",
        email: "sudipto@bubt.edu.bd",
        profileUrl: "https://www.bubt.edu.bd/offices/bubt-tafe/staff/profile/20078",
        bio: "Leading academic programs, faculty development, modern skill curricula, and administrative excellence at BUBT TAFE.",
        bio_bn: "বিইউবিটি তাফে-র অ্যাকাডেমিক কারিকুলাম, পেশাগত প্রশিক্ষণ ও সার্বিক প্রশাসনিক কর্মসূচির সফল নেতৃত্ব দিচ্ছেন।",
        order: 1,
      },
      {
        id: "team-off-2",
        name: "Md. Masruf Rahman",
        name_bn: "মোঃ মাসরুফ রহমান",
        role: "Office Assistant & Operations Coordinator",
        role_bn: "অফিস সহকারী ও অপারেশন্স কোঅর্ডিনেটর",
        category: "OFFICIAL",
        department: "BUBT TAFE",
        department_bn: "বিইউবিটি তাফে",
        image: "https://www.bubt.edu.bd/storage/office_staff_image/md-masruf-rahman_26320112001_2e66c931-a21b-474d-868f-96304c2f9dcf.jpg",
        email: "mmhridoy99@gmail.com",
        profileUrl: "https://www.bubt.edu.bd/offices/bubt-tafe/staff/profile/20079",
        bio: "Managing daily administrative coordination, candidate counseling, certificate issuance, and CRM systems.",
        bio_bn: "দৈনন্দিন প্রশাসনিক কার্যক্রম, শিক্ষার্থী ভর্তি পরামর্শ, সনদ যাচাইকরণ ও সিআরএম সিস্টেম তদারকি করছেন।",
        order: 2,
      },
      // Interns (from BUBT TAFE Internship Announcement: https://www.facebook.com/share/p/1ExvVm5YtR/)
      {
        id: "team-int-1",
        name: "Nila Akter",
        name_bn: "নিলা আক্তার",
        role: "Marketing Executive",
        role_bn: "মার্কেটিং এক্সিকিউটিভ",
        category: "INTERN",
        department: "Marketing & Communications",
        department_bn: "মার্কেটিং অ্যান্ড কমিউনিকেশনস",
        image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Spearheaded BUBT TAFE promotional campaigns, student counseling, and brand awareness outreach drives.",
        bio_bn: "ক্যাম্পাস প্রচার কর্মসূচি, শিক্ষার্থী কাউন্সেলিং এবং সোশ্যাল মিডিয়া ব্রান্ডিং কার্যক্রমে সক্রিয় অবদান রাখছেন।",
        order: 3,
      },
      {
        id: "team-int-2",
        name: "MD. Lotifur Rahman (Arnob)",
        name_bn: "মো. লতিফুর রহমান (অর্ণব)",
        role: "Marketing Executive",
        role_bn: "মার্কেটিং এক্সিকিউটিভ",
        category: "INTERN",
        department: "Marketing & Communications",
        department_bn: "মার্কেটিং অ্যান্ড কমিউনিকেশনস",
        image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Managed strategic digital marketing, social media student engagement, and cross-departmental coordination.",
        bio_bn: "ডিজিটাল প্রচারণা, সোশ্যাল মিডিয়া এনগেজমেন্ট এবং বিভিন্ন ডিপার্টমেন্টাল সেশন সমন্বয় করছেন।",
        order: 4,
      },
      {
        id: "team-int-3",
        name: "Sayed Shamsul Haque",
        name_bn: "সৈয়দ শামসুল হক",
        role: "Videographer & Media Producer",
        role_bn: "ভিডিওগ্রাফার ও মিডিয়া প্রোডিউসার",
        category: "INTERN",
        department: "Media & Video Production",
        department_bn: "মিডিয়া অ্যান্ড ভিডিও প্রোডাকশন",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Directed and filmed promotional video content, training documentaries, and student spotlights.",
        bio_bn: "প্রমোশনাল ভিডিও কনটেন্ট, প্রশিক্ষণ প্রামাণ্যচিত্র ও ইন্টারভিউ ফিল্মিং পরিচালনা করছেন।",
        order: 5,
      },
      {
        id: "team-int-4",
        name: "Rakibul Islam Asif",
        name_bn: "রাকিবুল ইসলাম আসিফ",
        role: "Network Associate & Training Intern",
        role_bn: "নেটওয়ার্ক অ্যাসোসিয়েট ও ল্যাব সাপোর্ট",
        category: "INTERN",
        department: "IT & Lab Operations",
        department_bn: "আইটি ও ল্যাব অপারেশন্স",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Maintained computer lab networking, workstation configurations, and student technical troubleshooting.",
        bio_bn: "কম্পিউটার ল্যাব নেটওয়ার্কিং, ওয়ার্কস্টেশন প্রস্তুতকরণ ও শিক্ষার্থীদের প্রযুক্তিগত সহায়তা প্রদান করছেন।",
        order: 6,
      },
      {
        id: "team-int-5",
        name: "Resalat",
        name_bn: "রেসালাত",
        role: "Media Presenter & Host",
        role_bn: "মিডিয়া প্রেজেন্টার ও হোস্ট",
        category: "INTERN",
        department: "Media & Public Communications",
        department_bn: "মিডিয়া অ্যান্ড পাবলিক কমিউনিকেশনস",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Served as program anchor and media host, presenting training webinars and orientation sessions.",
        bio_bn: "অরিয়েন্টেশন প্রোগ্রাম ও প্রশিক্ষণ সেমিনারে প্রাতিষ্ঠানিক উপস্থাপক হিসেবে দায়িত্ব পালন করছেন।",
        order: 7,
      },
      {
        id: "team-int-6",
        name: "Chayan Devnath Mishu",
        name_bn: "চয়ন দেবনাথ মিশু",
        role: "Sales & Admissions Counselor",
        role_bn: "সেলস ও অ্যাডমিশন কাউন্সেলর",
        category: "INTERN",
        department: "Admissions & Course Sales",
        department_bn: "ভর্তি ও কোর্স কাউন্সেলিং",
        image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Delivered exemplary student enrollment counseling, telephone consultations, and student satisfaction.",
        bio_bn: "কোর্স ভর্তি কাউন্সেলিং, সরাসরি তথ্য সহায়তা ও শিক্ষার্থীবান্ধব সেবা নিশ্চিত করছেন।",
        order: 8,
      },
      {
        id: "team-int-7",
        name: "Ahnaf Sharia",
        name_bn: "আহনাফ শারিয়া",
        role: "Marketing & Media Executive",
        role_bn: "মার্কেটিং ও মিডিয়া এক্সিকিউটিভ",
        category: "INTERN",
        department: "Marketing & Creative Media",
        department_bn: "মার্কেটিং ও ক্রিয়েটিভ মিডিয়া",
        image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Formulated integrated social media campaigns and expanded student outreach across university departments.",
        bio_bn: "ডিজিটাল প্রচারণা পরিকল্পনা এবং শিক্ষার্থীদের মাঝে টেকনিক্যাল কোর্সের সচেতনতা বৃদ্ধি করছেন।",
        order: 9,
      },
      {
        id: "team-int-8",
        name: "Md. Al-Amin Rifat",
        name_bn: "মোঃ আল-আমিন রিফাত",
        role: "Marketing & Media Executive",
        role_bn: "মার্কেটিং ও মিডিয়া এক্সিকিউটিভ",
        category: "INTERN",
        department: "Marketing & Creative Media",
        department_bn: "মার্কেটিং ও ক্রিয়েটিভ মিডিয়া",
        image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Coordinated digital promotions, on-campus events, and registration helpdesks.",
        bio_bn: "অন-ক্যাম্পাস ইভেন্ট ও রেজিস্ট্রেশন সহায়তা বুথ পরিচালনা ও প্রচারণায় নিয়োজিত।",
        order: 10,
      },
      {
        id: "team-int-9",
        name: "Zinnath Zafor Hiya",
        name_bn: "জিনাত জাফর হিয়া",
        role: "Media Presenter",
        role_bn: "মিডিয়া প্রেজেন্টার",
        category: "INTERN",
        department: "Media & Public Communications",
        department_bn: "মিডিয়া অ্যান্ড পাবলিক কমিউনিকেশনস",
        image: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Anchored TAFE video showcases, represented the team in academic forums, and communicated opportunities.",
        bio_bn: "বিইউবিটি তাফে-র ভিডিও শোকেস ও অ্যাকাডেমিক ফোরামে উপস্থাপনা করছেন।",
        order: 11,
      },
      {
        id: "team-int-10",
        name: "Sadia Tahsin",
        name_bn: "সাদিয়া তাহসিন",
        role: "Marketing & Media Executive",
        role_bn: "মার্কেটিং ও মিডিয়া এক্সিকিউটিভ",
        category: "INTERN",
        department: "Marketing & Creative Media",
        department_bn: "মার্কেটিং ও ক্রিয়েটিভ মিডিয়া",
        image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Managed creative campaign ideation, student relations management, and digital brand presence.",
        bio_bn: "ডিজিটাল ক্রিয়েটিভ কনটেন্ট প্ল্যানিং ও শিক্ষার্থী যোগাযোগ রক্ষা করছেন।",
        order: 12,
      },
      {
        id: "team-int-11",
        name: "Soraiya Islam",
        name_bn: "সোরাইয়া ইসলাম",
        role: "Sales Executive",
        role_bn: "সেলস ও কাউন্সেলিং এক্সিকিউটিভ",
        category: "INTERN",
        department: "Admissions & Course Sales",
        department_bn: "ভর্তি ও কোর্স সেলস",
        image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Spearheaded candidate onboarding, course consultation desks, and targeted admissions engagement.",
        bio_bn: "ভর্তিচ্ছু শিক্ষার্থীদের অনবোর্ডিং ও কোর্স পরামর্শ সেবায় নিবেদিত।",
        order: 13,
      },
      {
        id: "team-int-12",
        name: "Shovon Saha",
        name_bn: "শোভন সাহা",
        role: "Public Relations Executive",
        role_bn: "পাবলিক রিলেশন্স এক্সিকিউটিভ",
        category: "INTERN",
        department: "Public Relations & Liaison",
        department_bn: "জনসংযোগ ও লিয়াজোঁ",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Strengthened institutional public relations, campus liaison, stakeholder communications, and executive coordination.",
        bio_bn: "ক্যাম্পাস জনসংযোগ, বিভিন্ন ক্লাব ও শিক্ষার্থীদের সাথে লিয়াজোঁ রক্ষা করছেন।",
        order: 14,
      },
      {
        id: "team-int-13",
        name: "Arpita Das Richi",
        name_bn: "অর্পিতা দাস রিচি",
        role: "Public Relations Executive",
        role_bn: "পাবলিক রিলেশন্স এক্সিকিউটিভ",
        category: "INTERN",
        department: "Public Relations & Liaison",
        department_bn: "জনসংযোগ ও লিয়াজোঁ",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
        profileUrl: "https://www.facebook.com/share/p/1ExvVm5YtR/",
        bio: "Coordinated public relations outreach, student community engagement, and academic collaboration programs.",
        bio_bn: "কমিউনিটি যোগাযোগ, পাবলিক রিলেশন্স ক্যাম্পেইন ও শিক্ষার্থী সমন্বয় করছেন।",
        order: 15,
      },
      // Trainers (Expert Trainers)
      {
        id: "team-trn-1",
        name: "Engr. Farhan Tanvir",
        name_bn: "প্রকৌশলী ফারহান তানভীর",
        role: "Senior Full-Stack & Cloud Architect",
        role_bn: "সিনিয়র ফুল-স্ট্যাক ও ক্লাউড ট্রেইনার",
        category: "TRAINER",
        department: "Software & Web Engineering Wing",
        department_bn: "সফটওয়্যার ও ওয়েব ইঞ্জিনিয়ারিং বিভাগ",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        email: "trainer.software@bubt.edu.bd",
        bio: "Full-Stack architect instructing Next.js, Node.js, TypeScript, PostgreSQL, and scalable Docker architectures.",
        bio_bn: "নেক্সট জেএস, টাইপস্ক্রিপ্ট, পোস্টগ্রিসকিউএল ও ক্লাউড আর্কিটেকচারের সিনিয়র ট্রেইনার।",
        order: 16,
      },
      {
        id: "team-trn-2",
        name: "Sharmin Sultana",
        name_bn: "শারমিন সুলতানা",
        role: "Certified British Council IELTS Master Trainer",
        role_bn: "ব্রিটিশ কাউন্সিল সার্টিফাইড আইইএলটিএস মাস্টার ট্রেইনার",
        category: "TRAINER",
        department: "Language & IELTS Wing",
        department_bn: "ল্যাঙ্গুয়েজ ও আইইএলটিএস উইং",
        image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
        email: "trainer.ielts@bubt.edu.bd",
        bio: "Experienced Cambridge examiner guidance with structured Band 7.5+ methodologies in Speaking and Writing.",
        bio_bn: "স্পিকিং অ্যাকসেন্ট নিউট্রালাইজেশন ও ব্যান্ড ৭.৫+ অর্জনের বিশেষায়িত কৌশল প্রশিক্ষক।",
        order: 17,
      },
      {
        id: "team-trn-3",
        name: "Tanvir Hasan",
        name_bn: "তানভীর হাসান",
        role: "Data Analytics & Power BI Specialist",
        role_bn: "ডেটা অ্যানালিটিক্স ও পাওয়ার বিআই স্পেশালিস্ট",
        category: "TRAINER",
        department: "Business Intelligence & Data Wing",
        department_bn: "বিজনেস ইন্টেলিজেন্স ও ডেটা উইং",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
        email: "trainer.data@bubt.edu.bd",
        bio: "Specialist trainer in Advanced Excel, Power BI interactive dashboard design, and business data modeling.",
        bio_bn: "অ্যাডভান্সড এক্সেল, পাওয়ার কোয়েরি এবং পাওয়ার বিআই ব্যবসায়িক ড্যাশবোর্ড ট্রেইনার।",
        order: 18,
      },
      {
        id: "team-trn-4",
        name: "Arafat Hossain",
        name_bn: "আরাফাত হোসেন",
        role: "Lead UI/UX & Digital Product Designer",
        role_bn: "লিড ইউআই/ইউএক্স ও প্রোডাক্ট ডিজাইনার",
        category: "TRAINER",
        department: "Creative Media & Design Dept.",
        department_bn: "ক্রিয়েটিভ মিডিয়া ও ডিজাইন বিভাগ",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
        email: "trainer.design@bubt.edu.bd",
        bio: "Over 8 years mentoring Figma design systems, usability research, mobile app UI, and interactive prototypes.",
        bio_bn: "ফিগমা, আধুনিক ইউজার ইন্টারফেস ডিজাইন সিস্টেম ও মোবাইল অ্যাপ ইউএক্স মেন্টর।",
        order: 19,
      },
      {
        id: "team-trn-5",
        name: "Kazi Nabil",
        name_bn: "কাজী নাবিল",
        role: "Cybersecurity & Network Systems Mentor",
        role_bn: "সাইবার সিকিউরিটি ও নেটওয়ার্ক মেন্টর",
        category: "TRAINER",
        department: "Cyber Defense & Networking Wing",
        department_bn: "সাইবার ডিফেন্স ও নেটওয়ার্কিং উইং",
        image: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
        email: "trainer.cyber@bubt.edu.bd",
        bio: "Certified ethical hacker and enterprise network engineer training students in penetration testing & defense.",
        bio_bn: "এন্টারপ্রাইজ নেটওয়ার্কিং, লিনাক্স সার্ভার সিকিউরিটি ও এথিক্যাল হ্যাকিং প্রশিক্ষক।",
        order: 20,
      },
    ],
  },
  showcase: {
    badge: "আমাদের আধুনিক ক্যাম্পাস ও হ্যান্ডস-অন ল্যাব শোকেস",
    badge_en: "State-of-the-Art Labs & Dynamic Campus Showcase",
    title: "বাস্তবমুখী প্রশিক্ষণ ল্যাব ও প্রাণবন্ত ক্যাম্পাস লাইফ",
    title_en: "Experience Our World-Class Labs, Campus & Highlights",
    subtitle: "High-Tech Facilities & Practical Student Training Highlights",
    subtitle_en: "Explore our dedicated computer facilities, authorized British Council exam rooms, and vibrant vocational bootcamp moments.",
    slides: [
      {
        id: "slide-lab-1",
        title: "অত্যাধুনিক মাল্টিমিডিয়া হাই-টেক কম্পিউটার ল্যাব",
        title_en: "High-Performance Multimedia & Computer Lab",
        category: "LAB",
        badge: "Core-i7 Gigabit Stations",
        badge_en: "Core-i7 Gigabit Stations",
        image: "/students-real.jpg",
        description: "বিইউবিটি তাফে-র সেন্ট্রাল ল্যাবে রয়েছে উচ্চক্ষমতাসম্পন্ন কোর-আই৭ পিসি, দ্রুতগতির ফাইবার ব্রডব্যান্ড এবং আন্তর্জাতিক সফটওয়্যার টুলস।",
        description_en: "Equipped with high-performance workstations, dual monitors, gigabit broadband, and industry-standard creative and software engineering suites.",
        order: 1,
      },
      {
        id: "slide-lab-2",
        title: "ব্রিটিশ কাউন্সিল অনুমোদিত IELTS কম্পিউটার ও স্পিকিং পড",
        title_en: "British Council Authorized IELTS Mock Lab (Room 703)",
        category: "LAB",
        badge: "Room 703 Speaking Pods",
        badge_en: "Room 703 Speaking Pods",
        image: "/hero-library.jpg",
        description: "বিল্ডিং ০৫, রুম ৭০৩-এ অবস্থিত বিশেষায়িত অ্যাকোস্টিক স্পিকিং বুথ ও ক্যামব্রিজ কম্পিউটার-ডেলিভারড আইইএলটিএস মক টেস্ট সিমুলেটর।",
        description_en: "Acoustic speaking evaluation pods, Cambridge 10-21 CD-IELTS terminals, and certified trainer TRF verification desks in Room 703, Building 05.",
        order: 2,
      },
      {
        id: "slide-campus-1",
        title: "বিইউবিটি স্থায়ী ক্যাম্পাস ও গ্রিন প্লাজা",
        title_en: "BUBT Permanent Campus & Academic Plaza",
        category: "CAMPUS",
        badge: "Mirpur-2, Dhaka",
        badge_en: "Mirpur-2, Dhaka",
        image: "/bubt-ranking-accreditation.jpg",
        description: "মিরপুর-২ এ অবস্থিত দৃষ্টিনন্দন বহুতল অ্যাকাডেমিক ভবন, আধুনিক সেমিনার হল ও সুবিশাল কেন্দ্রীয় অডিটোরিয়াম।",
        description_en: "Sprawling multi-acre permanent campus with multi-level academic facilities, green gardens, high-tech lecture theaters, and cafeteria.",
        order: 3,
      },
      {
        id: "slide-training-1",
        title: "হ্যান্ডস-অন প্র্যাকটিক্যাল প্রজেক্ট ও কোডিং বুটক্যাম্প",
        title_en: "Hands-on Practical Training & Software Bootcamps",
        category: "TRAINING",
        badge: "100% Practical Delivery",
        badge_en: "100% Practical Delivery",
        image: "/students-3d.jpg",
        description: "শুধু থিওরি নয়—বাস্তব ইন্ডাস্ট্রি প্রজেক্ট সমাধান, লাইভ কোড রিভিউ এবং প্রফেশনাল পোর্টফোলিও তৈরির নিবিড় কর্মশালা।",
        description_en: "Beyond lectures, trainees build production-ready projects, solve client challenges, and collaborate under direct mentor guidance.",
        order: 4,
      },
      {
        id: "slide-event-1",
        title: "ইন্টার্নশিপ সনদ ও গ্র্যাজুয়েশন কনভোকেশন",
        title_en: "Internship Certification & Convocation Highlights",
        category: "EVENT",
        badge: "Verified Certificate Awards",
        badge_en: "Verified Certificate Awards",
        image: "/masruf.png",
        description: "কোর্স ও ইন্টার্নশিপ সমাপ্তিতে সফল শিক্ষার্থীদের হাতে অফিসিয়াল কিউআর-ভেরিফাইড সার্টিফিকেট ও অ্যাওয়ার্ড হস্তান্তর।",
        description_en: "Celebrating student milestones with verifiable cryptographic credentials, corporate internship placements, and career achievements.",
        order: 5,
      },
    ],
  },
  ieltsPopup: {
    enabled: true,
    badge: "Official Cambridge Simulation",
    title: "আইইএলটিএস মক টেস্ট দিন বিইউবিটি টেইফ ল্যাবে",
    title_en: "Take British Council CD-IELTS Mock Test at BUBT TAFE",
    description: "আসল পরীক্ষার মতো স্প্লিট-স্ক্রিন, হেডফোনে লিসেনিং, অটোমেটেড স্কোরিং ও এক্সামিনার স্পিকিং ইভালুয়েশন।",
    description_en: "Experience authentic computer-delivered IELTS with real-time listening sync, text highlighter, dynamic writing charts & faculty speaking evaluation.",
    ctaText: "রেজিস্ট্রেশন ও মক টেস্ট শুরু করুন →",
    ctaUrl: "/ielts-portal",
    image: "/ielts-mock-hero.jpg",
  },
};

const STORAGE_KEY = "bubt_tafe_crm_data_v5";
const CMS_SETTINGS_KEY = "bubt_tafe_cms_settings_v6";
const COURSES_STORAGE_KEY = "bubt_tafe_courses_v6";
const NOTICES_STORAGE_KEY = "bubt_tafe_notices_v6";
const CRM_SYSTEM_SETTINGS_KEY = "bubt_tafe_crm_system_settings_v1";
const LANG_SESSION_KEY = "bubt_tafe_lang_session";

export interface CRMSystemSettings {
  crmCenterName: string;
  crmHotline: string;
  crmEmail: string;
  crmAddress: string;
  crmStudentDiscount: number;
  crmBkashNumber: string;
  crmAiModel: string;
  crmSessionYear: string;
  crmTheme: "LIGHT" | "DARK" | "SYSTEM";
  crmDensity: "COMFORTABLE" | "COMPACT";
  crmTimezone: string;
  crmDateFormat: string;
  crmNotifyEmail: boolean;
  crmNotifySms: boolean;
  crmNotifyDailyDigest: boolean;
  crmSessionTimeout: string;
  crm2FaEnabled: boolean;
  crmMaintenanceMode: boolean;
  crmAutoBackup: boolean;
  crmAdminPin: string;
}

export const INITIAL_CRM_SYSTEM_SETTINGS: CRMSystemSettings = {
  crmCenterName: "BUBT TAFE Training Center",
  crmHotline: "+880 1935-734566",
  crmEmail: "tafe@bubt.edu.bd",
  crmAddress: "Room 703, Building 05, BUBT, Rupnagar, Mirpur-2, Dhaka-1216",
  crmStudentDiscount: 10,
  crmBkashNumber: "01935734566 (Merchant)",
  crmAiModel: "gemini-2.5-flash",
  crmSessionYear: "2026-2027 Academic Session",
  crmTheme: "LIGHT",
  crmDensity: "COMFORTABLE",
  crmTimezone: "Asia/Dhaka (GMT+06:00)",
  crmDateFormat: "DD MMM YYYY",
  crmNotifyEmail: true,
  crmNotifySms: true,
  crmNotifyDailyDigest: false,
  crmSessionTimeout: "24 Hours",
  crm2FaEnabled: true,
  crmMaintenanceMode: false,
  crmAutoBackup: true,
  crmAdminPin: "2026",
};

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
  crmSystemSettings: CRMSystemSettings;
  notices: NoticeItem[];
  certificates: Certificate[];
}

const LEGACY_DEMO_CODES = ["FSD-02", "UIUX-04", "GD-05", "TAFE-NEW-387", "IELTS-01", "AI-03"];

function isLegacyDemoCourseCode(code?: string | null): boolean {
  if (!code) return true;
  const clean = code.trim().toUpperCase();
  return clean.startsWith("TAFE-") || LEGACY_DEMO_CODES.includes(clean);
}

function normalizeCourseList(rawCourses?: Course[] | null): Course[] {
  if (!Array.isArray(rawCourses) || rawCourses.length === 0) {
    return INITIAL_COURSES;
  }
  const valid = rawCourses.filter((c) => c && c.code && !isLegacyDemoCourseCode(c.code));
  if (valid.length === 0) return INITIAL_COURSES;

  const byCode = new Map<string, Course>();
  for (const base of INITIAL_COURSES) {
    byCode.set(base.code.toUpperCase(), { ...base });
  }

  for (const c of valid) {
    const codeKey = c.code.trim().toUpperCase();
    const base = byCode.get(codeKey);
    const pureHours = normalizeCourseHours(c.duration, c.totalHours, codeKey);
    const merged: Course = {
      ...(base || {}),
      ...c,
      id: base?.id || c.id || generateUUID(),
      code: codeKey,
      title: c.title || base?.title || "",
      category: (c.category || base?.category || "IT") as any,
      description: c.description || base?.description || "",
      duration: pureHours,
      totalHours: pureHours,
      fees: c.fees !== undefined && c.fees !== null ? Number(c.fees) : (base?.fees ?? 0),
      discountFee:
        c.discountFee !== undefined && c.discountFee !== null
          ? Number(c.discountFee)
          : (base?.discountFee ?? Number(c.fees ?? base?.fees ?? 0) * 0.9),
      schedule: c.schedule || base?.schedule || "",
      seats: Number(c.seats || base?.seats || 25),
      enrolledCount: Number(c.enrolledCount ?? base?.enrolledCount ?? 0),
      isActive: c.isActive !== undefined ? Boolean(c.isActive) : (base?.isActive ?? true),
      trainerName: c.trainerName || base?.trainerName || "",
      syllabus:
        Array.isArray(c.syllabus) && c.syllabus.length > 0
          ? c.syllabus
          : (base?.syllabus || []),
    };
    byCode.set(codeKey, merged);
  }

  return Array.from(byCode.values());
}

function normalizeNotices(rawNotices?: any[] | null): NoticeItem[] {
  if (!Array.isArray(rawNotices) || rawNotices.length === 0) return INITIAL_NOTICES;
  return rawNotices.map((n: any) => ({
    id: String(n.id || generateUUID()),
    title: n.title || "",
    content: n.content || n.description || "",
    date: n.date ? String(n.date).split("T")[0] : new Date().toISOString().split("T")[0],
    category: (["ADMISSION", "EXAM", "GENERAL", "EVENT"].includes(n.category) ? n.category : "GENERAL") as any,
    isActive: n.is_active !== undefined ? Boolean(n.is_active) : n.isActive !== false,
    isPinned: n.is_pinned !== undefined ? Boolean(n.is_pinned) : Boolean(n.isPinned),
    link: n.link || undefined,
  }));
}

function mergeLandingSettings(stored?: Partial<LandingPageSettings> | null): LandingPageSettings {
  if (!stored) return INITIAL_LANDING_SETTINGS;
  const coverImage =
    !stored.coverImage || stored.coverImage === "/students-real.jpg"
      ? "/hero-student.jpg"
      : stored.coverImage;
  return {
    ...INITIAL_LANDING_SETTINGS,
    ...stored,
    coverImage,
    aboutTrainingCenter: {
      ...INITIAL_LANDING_SETTINGS.aboutTrainingCenter,
      ...(stored.aboutTrainingCenter || {}),
      facilities: Array.isArray(stored.aboutTrainingCenter?.facilities) && stored.aboutTrainingCenter!.facilities.length > 0
        ? stored.aboutTrainingCenter!.facilities
        : INITIAL_LANDING_SETTINGS.aboutTrainingCenter.facilities,
      stats: Array.isArray(stored.aboutTrainingCenter?.stats) && stored.aboutTrainingCenter!.stats.length > 0
        ? stored.aboutTrainingCenter!.stats
        : INITIAL_LANDING_SETTINGS.aboutTrainingCenter.stats,
    },
    team: {
      ...INITIAL_LANDING_SETTINGS.team!,
      ...(stored.team || {}),
      members: Array.isArray(stored.team?.members) && stored.team!.members.length > 0
        ? stored.team!.members
        : INITIAL_LANDING_SETTINGS.team!.members,
    },
    showcase: {
      ...INITIAL_LANDING_SETTINGS.showcase!,
      ...(stored.showcase || {}),
      slides: Array.isArray(stored.showcase?.slides) && stored.showcase!.slides.length > 0
        ? stored.showcase!.slides.map((s) => ({
            ...s,
            title_en: s.title_en?.replace(/Room 307/g, "Room 703"),
            badge: s.badge?.replace(/Room 307/g, "Room 703"),
            badge_en: s.badge_en?.replace(/Room 307/g, "Room 703"),
            description: s.description
              ?.replace(/রুম ৩০৭-এ অবস্থিত/g, "বিল্ডিং ০৫, রুম ৭০৩-এ অবস্থিত")
              .replace(/রুম ৩০৭/g, "বিল্ডিং ০৫, রুম ৭০৩")
              .replace(/Room 307/g, "Room 703"),
            description_en: s.description_en
              ?.replace(/Room 307/g, "Room 703")
              .replace(/Building 01/g, "Building 05"),
          }))
        : INITIAL_LANDING_SETTINGS.showcase!.slides,
    },
    ieltsPopup: stored.ieltsPopup
      ? { ...INITIAL_LANDING_SETTINGS.ieltsPopup!, ...stored.ieltsPopup }
      : INITIAL_LANDING_SETTINGS.ieltsPopup,
  };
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
    crmSystemSettings: INITIAL_CRM_SYSTEM_SETTINGS,
    notices: INITIAL_NOTICES,
    certificates: INITIAL_CERTIFICATES,
  };

  private listeners: Array<() => void> = [];
  private _currentUser: User | null = null;
  private lastCourseMutationAt: number = 0;
  private lastLandingMutationAt: number = 0;
  private lastUserMutationAt: number = 0;
  private lastCrmSettingsMutationAt: number = 0;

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
      const sessionLang =
        typeof sessionStorage !== "undefined"
          ? sessionStorage.getItem(LANG_SESSION_KEY)
          : null;
      const activeLang: "BN" | "EN" = sessionLang === "BN" ? "BN" : "EN";

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const hasOutdatedCourses =
          !Array.isArray(parsed.courses) ||
          parsed.courses.length < 13 ||
          parsed.courses.some((c: any) => isLegacyDemoCourseCode(c?.code));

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
          courses: hasOutdatedCourses ? INITIAL_COURSES : normalizeCourseList(parsed.courses),
          users: parsed.users?.length ? parsed.users : INITIAL_USERS,
          applications: hasTestApplications ? [] : (parsed.applications || []),
          invoices: hasTestInvoices ? [] : (parsed.invoices || []),
          workLogs: parsed.workLogs?.length ? parsed.workLogs : INITIAL_WORK_LOGS,
          currentLanguage: activeLang,
          landingSettings: mergeLandingSettings(parsed.landingSettings),
          crmSystemSettings: {
            ...INITIAL_CRM_SYSTEM_SETTINGS,
            ...(parsed.crmSystemSettings || {}),
          },
          notices: normalizeNotices(parsed.notices),
          certificates: parsed.certificates?.length ? parsed.certificates : INITIAL_CERTIFICATES,
        };
      } else {
        // Migration support from v4 or v3
        const oldRaw = localStorage.getItem("bubt_tafe_crm_data_v4") || localStorage.getItem("bubt_tafe_crm_data_v3");
        if (oldRaw) {
          const parsedOld = JSON.parse(oldRaw);
          this.data = {
            ...this.data,
            ...parsedOld,
            courses: INITIAL_COURSES,
            currentLanguage: activeLang,
            workLogs: parsedOld.workLogs?.length ? parsedOld.workLogs : INITIAL_WORK_LOGS,
            landingSettings: mergeLandingSettings(parsedOld.landingSettings),
            crmSystemSettings: INITIAL_CRM_SYSTEM_SETTINGS,
            notices: normalizeNotices(parsedOld.notices),
            certificates: parsedOld.certificates?.length ? parsedOld.certificates : INITIAL_CERTIFICATES,
          };
        }
      }

      // Overlay dedicated CMS / Courses / Notices / CRM System Settings keys if available
      try {
        const cmsRaw = localStorage.getItem(CMS_SETTINGS_KEY);
        if (cmsRaw) {
          this.data.landingSettings = mergeLandingSettings(JSON.parse(cmsRaw));
        }
        const coursesRaw = localStorage.getItem(COURSES_STORAGE_KEY);
        if (coursesRaw) {
          const parsedCourses = JSON.parse(coursesRaw);
          if (Array.isArray(parsedCourses) && parsedCourses.length >= 13) {
            this.data.courses = normalizeCourseList(parsedCourses);
          }
        }
        const noticesRaw = localStorage.getItem(NOTICES_STORAGE_KEY);
        if (noticesRaw) {
          const parsedNotices = JSON.parse(noticesRaw);
          if (Array.isArray(parsedNotices) && parsedNotices.length > 0) {
            this.data.notices = normalizeNotices(parsedNotices);
          }
        }
        const crmSysRaw = localStorage.getItem(CRM_SYSTEM_SETTINGS_KEY);
        if (crmSysRaw) {
          this.data.crmSystemSettings = {
            ...INITIAL_CRM_SYSTEM_SETTINGS,
            ...JSON.parse(crmSysRaw),
          };
        }
      } catch {
        // ignore dedicated key parse errors
      }

      // Guarantee courses exist, obsolete demo courses are removed, and durations are pure hours
      this.data.courses = normalizeCourseList(this.data.courses);

      // Remove legacy test applications & invoices
      if (this.data.applications && this.data.applications.some((a) =>
        ["TAFE-2026-8812", "TAFE-2026-8813", "TAFE-2026-8814", "TAFE-2026-5802", "TAFE-2026-3356", "TAFE-2026-6557"].includes(a.applicationNo) ||
        ["arpita", "SCK", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(a.fullName)
      )) {
        this.data.applications = [];
      }

      if (this.data.invoices && this.data.invoices.some((inv) =>
        ["BUBT-INV-2026-91623", "BUBT-INV-2026-75803", "BUBT-INV-2026-37632", "BUBT-INV-2026-0043", "BUBT-INV-2026-0042"].includes(inv.invoiceNumber) ||
        ["arpita", "Masruf Rahman", "Tahmid Hasan Joy", "Farhana Yasmin", "Md. Samiul Karim"].includes(inv.studentName)
      )) {
        this.data.invoices = [];
      }

      // Ensure admin user exists
      if (this.data.users) {
        const hasAdmin = this.data.users.some((u) => u.role === "ADMIN");
        if (!hasAdmin) {
          this.data.users.unshift(INITIAL_USERS[0]);
        }
      }

      // Sync currentUser with users list if logged in
      if (this._currentUser && this.data.users) {
        const match = this.data.users.find(
          (u) =>
            u.id === this._currentUser?.id ||
            (this._currentUser?.role === "ADMIN" && u.role === "ADMIN") ||
            u.email.toLowerCase() === (this._currentUser?.email || "").toLowerCase()
        );
        if (match) {
          this._currentUser = {
            ...this._currentUser,
            ...match,
            pin: match.pin || this._currentUser.pin,
          };
        }
      }

      // Ensure all initial certificates (332 student + 13 intern) are present in memory
      if (this.data.certificates) {
        const certMap = new Map<string, Certificate>();
        for (const c of INITIAL_CERTIFICATES) {
          certMap.set(c.certificateId.toUpperCase(), c);
        }
        for (const ic of INITIAL_INTERN_CERTIFICATES) {
          certMap.set(ic.certificateId.toUpperCase(), ic);
        }
        for (const c of this.data.certificates) {
          certMap.set(c.certificateId.toUpperCase(), c);
        }
        this.data.certificates = Array.from(certMap.values());
      }
    } catch (e) {
      console.error("Error loading CRM state:", e);
    }
  }

  private save() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CMS_SETTINGS_KEY, JSON.stringify(this.data.landingSettings));
      } catch {
        // ignore quota on large images
      }
      try {
        localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(this.data.courses));
        localStorage.setItem(NOTICES_STORAGE_KEY, JSON.stringify(this.data.notices));
        localStorage.setItem(CRM_SYSTEM_SETTINGS_KEY, JSON.stringify(this.data.crmSystemSettings));
      } catch {
        // ignore
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch {
        // If STORAGE_KEY exceeds 5MB quota due to 345 static certificates + base64 images,
        // only persist custom/modified certificates in localStorage while keeping all in memory
        try {
          const initialCertIds = new Set(INITIAL_CERTIFICATES.map((c) => c.certificateId.toUpperCase()));
          const compactData = {
            ...this.data,
            certificates: this.data.certificates.filter((c) => !initialCertIds.has(c.certificateId.toUpperCase())),
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(compactData));
        } catch (e2) {
          console.warn("Storage quota reached, keeping state in memory & cloud:", e2);
        }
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
  get crmSystemSettings() {
    return this.data.crmSystemSettings;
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
    if (typeof window !== "undefined" && typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem(LANG_SESSION_KEY, lang);
      } catch {}
    }
    this.save();
  }

  toggleLanguage() {
    const nextLang = this.data.currentLanguage === "BN" ? "EN" : "BN";
    this.setLanguage(nextLang);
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
    if (Date.now() - this.lastUserMutationAt < 8000) return;
    // Merge cloud users and local users, ensuring accounts are not wiped
    const merged: User[] = [...cloudUsers];
    for (const localUser of this.data.users) {
      const idx = merged.findIndex(
        (u) =>
          u.id === localUser.id ||
          (localUser.role === "ADMIN" && u.role === "ADMIN") ||
          u.email.toLowerCase() === localUser.email.toLowerCase()
      );
      if (idx === -1) {
        merged.push(localUser);
      } else {
        merged[idx] = {
          ...localUser,
          ...merged[idx],
          pin: merged[idx].pin && merged[idx].pin !== "••••" ? merged[idx].pin : localUser.pin,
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
        (u) =>
          u.id === this.currentUser?.id ||
          (this.currentUser?.role === "ADMIN" && u.role === "ADMIN") ||
          u.email.toLowerCase() === this.currentUser?.email.toLowerCase()
      );
      if (updatedCurrent) {
        this.currentUser = {
          ...this.currentUser,
          ...updatedCurrent,
          pin: updatedCurrent.pin || this.currentUser.pin,
        };
      }
    }
    this.save();
  }

  setWorkLogsFromSync(cloudLogs: WorkLog[]) {
    const merged = [...cloudLogs];
    for (const localLog of this.data.workLogs) {
      const exists = merged.some(
        (m) => m.id === localLog.id || (m.date === localLog.date && m.internId === localLog.internId)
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
    if (Date.now() - this.lastCourseMutationAt < 8000) return;
    const validCloudCourses = courses.filter(
      (c) => c && c.code && !isLegacyDemoCourseCode(c.code)
    );
    if (validCloudCourses.length === 0) return;

    this.data.courses = normalizeCourseList(validCloudCourses);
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
    this.lastUserMutationAt = Date.now();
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
    this.lastUserMutationAt = Date.now();
    let index = this.data.users.findIndex((u) => u.id === updated.id);
    if (index === -1 && updated.role === "ADMIN") {
      index = this.data.users.findIndex((u) => u.role === "ADMIN");
    }
    if (index === -1 && updated.email) {
      index = this.data.users.findIndex(
        (u) => u.email.toLowerCase() === updated.email!.toLowerCase()
      );
    }

    if (index !== -1) {
      const existing = this.data.users[index];
      const mergedUser: User = {
        ...existing,
        ...updated,
        id: existing.id,
        pin: updated.pin && updated.pin !== "••••" ? updated.pin : existing.pin,
      };
      this.data.users[index] = mergedUser;
      if (
        this.currentUser &&
        (this.currentUser.id === updated.id ||
          this.currentUser.id === existing.id ||
          (this.currentUser.role === "ADMIN" && mergedUser.role === "ADMIN"))
      ) {
        this.currentUser = {
          ...this.currentUser,
          ...mergedUser,
        };
      }
      this.save();
      this.cloudSyncHandler?.("UPDATE_USER", mergedUser);
      return mergedUser;
    } else if (this.currentUser) {
      const newUser: User = {
        ...this.currentUser,
        ...updated,
        id: this.currentUser.id || updated.id || "11111111-1111-1111-1111-111111111111",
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
    this.lastUserMutationAt = Date.now();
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
    this.lastCourseMutationAt = Date.now();
    const pureHours = normalizeCourseHours(course.duration, course.totalHours, course.code);
    const newCourse: Course = {
      ...course,
      id: generateUUID(),
      duration: pureHours,
      totalHours: pureHours,
      enrolledCount: 0,
      isActive: course.isActive !== undefined ? course.isActive : true,
    };
    this.data.courses.push(newCourse);
    this.save();
    this.cloudSyncHandler?.("ADD_COURSE", newCourse);
    return newCourse;
  }

  updateCourse(id: string, updates: Partial<Course>) {
    this.lastCourseMutationAt = Date.now();
    this.data.courses = this.data.courses.map((c) => {
      if (c.id === id || (updates.code && c.code === updates.code)) {
        const nextCode = updates.code || c.code;
        const pureHours = normalizeCourseHours(
          updates.duration !== undefined ? updates.duration : c.duration,
          updates.totalHours !== undefined ? updates.totalHours : c.totalHours,
          nextCode
        );
        return {
          ...c,
          ...updates,
          duration: pureHours,
          totalHours: pureHours,
        };
      }
      return c;
    });
    this.save();
    const updated = this.data.courses.find(
      (c) => c.id === id || (updates.code && c.code === updates.code)
    );
    if (updated) {
      this.cloudSyncHandler?.("UPDATE_COURSE", updated);
    }
  }

  deleteCourse(id: string) {
    this.lastCourseMutationAt = Date.now();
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
    const year = now.getFullYear();
    const existingNos = new Set(this.data.invoices.map((i) => i.invoiceNumber.toUpperCase()));
    let invNo = "";
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = `BUBT-INV-${year}-${Math.floor(10000 + Math.random() * 90000)}`;
      if (!existingNos.has(candidate.toUpperCase())) {
        invNo = candidate;
        break;
      }
    }
    if (!invNo) {
      invNo = `BUBT-INV-${year}-${String(Date.now()).slice(-6)}`;
    }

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

  // Hydrate landing settings from Cloud/Broadcast without triggering a write-back loop
  setLandingSettingsFromSync(settings: Partial<LandingPageSettings> | null) {
    if (!settings) return;
    if (Date.now() - this.lastLandingMutationAt < 8000) return;
    this.data.landingSettings = mergeLandingSettings({
      ...this.data.landingSettings,
      ...settings,
    });
    this.save();
  }

  // Landing Page CMS Management (Admin explicit save)
  updateLandingSettings(settings: Partial<LandingPageSettings>) {
    this.lastLandingMutationAt = Date.now();
    this.data.landingSettings = {
      ...this.data.landingSettings,
      ...settings,
      aboutTrainingCenter: settings.aboutTrainingCenter
        ? {
            ...this.data.landingSettings.aboutTrainingCenter,
            ...settings.aboutTrainingCenter,
          }
        : this.data.landingSettings.aboutTrainingCenter,
      team: settings.team
        ? {
            ...(this.data.landingSettings.team || INITIAL_LANDING_SETTINGS.team!),
            ...settings.team,
          }
        : this.data.landingSettings.team,
      showcase: settings.showcase
        ? {
            ...(this.data.landingSettings.showcase || INITIAL_LANDING_SETTINGS.showcase!),
            ...settings.showcase,
          }
        : this.data.landingSettings.showcase,
    };
    this.save();
    this.cloudSyncHandler?.("UPDATE_LANDING_SETTINGS", this.data.landingSettings);
  }

  resetLandingSettings() {
    this.lastLandingMutationAt = Date.now();
    this.data.landingSettings = INITIAL_LANDING_SETTINGS;
    this.save();
    this.cloudSyncHandler?.("UPDATE_LANDING_SETTINGS", this.data.landingSettings);
  }

  // CRM System Settings Management (Admin Panel -> Settings Tab)
  setCrmSystemSettingsFromSync(settings: Partial<CRMSystemSettings> | null) {
    if (!settings) return;
    if (Date.now() - this.lastCrmSettingsMutationAt < 8000) return;
    this.data.crmSystemSettings = {
      ...INITIAL_CRM_SYSTEM_SETTINGS,
      ...this.data.crmSystemSettings,
      ...settings,
    };
    this.save();
  }

  updateCrmSystemSettings(settings: Partial<CRMSystemSettings>) {
    this.lastCrmSettingsMutationAt = Date.now();
    this.data.crmSystemSettings = {
      ...INITIAL_CRM_SYSTEM_SETTINGS,
      ...this.data.crmSystemSettings,
      ...settings,
    };
    this.save();
    this.cloudSyncHandler?.("UPDATE_CRM_SETTINGS", this.data.crmSystemSettings);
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

  setNoticesFromSync(notices: any[]) {
    if (!notices || notices.length === 0) return;
    this.data.notices = normalizeNotices(notices);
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
      currentLanguage: "EN",
      landingSettings: INITIAL_LANDING_SETTINGS,
      crmSystemSettings: INITIAL_CRM_SYSTEM_SETTINGS,
      notices: INITIAL_NOTICES,
      certificates: INITIAL_CERTIFICATES,
    };
    this.save();
  }
}

export const crmStore = new CRMStore();
