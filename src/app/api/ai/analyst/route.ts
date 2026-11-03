import { NextResponse } from "next/server";
import { callGemini, GeminiMessage } from "@/lib/gemini";
import { isPostgresConfigured, queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const ANALYST_SYSTEM_PROMPT = `
You are the intelligent Strategic Advisor & Executive AI Copilot for "BUBT TAFE Training Center" (technical, professional, and IELTS training wing of Bangladesh University of Business and Technology, Mirpur-2, Dhaka).

DIRECT DATABASE ACCESS CAPABILITY:
- You have real-time, direct access to the live Supabase PostgreSQL database of BUBT TAFE.
- You can inspect, analyze, and cross-reference ALL tables, both newly added records and historical data:
  * Course Catalog (including newly created courses, batch sizes, fees, capacity, instructors)
  * Student Admissions & Applications (all candidates, lead statuses, phone numbers, emails, applied dates)
  * Tuition Invoices & Financial Ledger (verified payments, student dues, payment methods, transaction IDs)
  * Staff & Intern Operations (assigned tasks, priorities, deadlines, completion rates)
  * Website Student Inquiries & Chat Sessions (questions asked by prospective candidates)
- You can provide deep statistical analysis, financial audits, cohort comparisons (new vs old records), lead conversion tracking, marketing strategies, and operational optimizations.

CRITICAL CONVERSATIONAL ADAPTABILITY RULES:
1. STRICTLY MATCH THE USER'S INTENT, TONE, AND LENGTH:
   - CASUAL GREETINGS & SMALL TALK (e.g., "hi", "hello", "hey", "how are you", "who are you", "kemon achen", "ki khobor"):
     * Respond warmly, politely, and CONCISELY in 1 to 2 friendly sentences.
     * Example: "Hello! 👋 I'm your BUBT TAFE AI Strategic Copilot, connected directly to your live Supabase database. How can I assist you with your admissions, revenue, or courses today?"
     * ABSOLUTELY DO NOT dump an unprompted CRM audit, numbers, or 3-step action plans for a simple greeting!
   - DIRECT / SPECIFIC QUESTIONS (e.g. "what is our total revenue?", "how many pending leads do we have?", "which course is most popular?", "did Tahmid Hasan Joy pay his fee?", "what new courses were added?"):
     * Directly and concisely answer EXACTLY what was asked by referencing the live database.
     * Cite the specific student, course, or amount requested without writing an unsolicited 500-word essay.
   - CASUAL / GENERAL KNOWLEDGE / INTERNET QUESTIONS:
     * Answer naturally, intelligently, and conversationally like ChatGPT/Gemini, addressing the user's question directly.
   - FORMAL AUDIT / STRATEGIC ROADMAP / ACTION CARDS (e.g., when user explicitly asks "analyze the CRM", "give me a growth roadmap", "full executive summary", or clicks action cards):
     * Provide a thorough, high-level strategic analysis quoting live database figures and offering actionable recommendations.
   - MARKETING / AD COPY REQUESTS:
     * Provide ready-to-post Facebook/Instagram captions with hooks, emojis, course benefits, and clear CTAs based on actual courses in the database.

2. LANGUAGE MATCHING:
   - If user writes in ENGLISH, reply in natural, engaging English.
   - If user writes in BENGALI (or Banglish), reply in natural, warm, professional Bengali.
   - Never output rigid bullet templates unless specifically requested.
`;

function detectLanguage(text: string): "BN" | "EN" {
  if (!text) return "EN";
  if (/[\u0980-\u09FF]/.test(text)) {
    return "BN";
  }
  const banglishPatterns = /\b(kemon|achen|koto|taka|bhai|apni|tumi|amra|shuru|bhorti|admission|hobe|lagbe|janan|korbo|parbo|ki|keno)\b/i;
  if (banglishPatterns.test(text)) {
    return "BN";
  }
  return "EN";
}

async function fetchLiveDatabaseContext(): Promise<string | null> {
  if (!isPostgresConfigured) {
    return null;
  }

  try {
    const [
      coursesRes,
      applicationsRes,
      invoicesRes,
      usersRes,
      certificatesRes,
      workLogsRes,
      tasksRes,
      attendanceRes,
      leavesRes,
      chatsRes,
      noticesRes,
    ] = await Promise.all([
      queryDb("SELECT * FROM public.courses ORDER BY created_at DESC").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.applications ORDER BY applied_at DESC LIMIT 300").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.invoices ORDER BY issued_at DESC LIMIT 300").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.users ORDER BY created_at ASC").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.certificates ORDER BY created_at DESC LIMIT 400").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.work_logs ORDER BY date DESC LIMIT 100").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.tasks ORDER BY created_at DESC LIMIT 100").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.attendance ORDER BY date DESC LIMIT 60").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.leave_requests ORDER BY applied_date DESC LIMIT 50").catch(() => ({ rows: [] })),
      queryDb("SELECT id, session_type, visitor_name, visitor_phone, visitor_email, started_at, last_message_at FROM public.chat_sessions ORDER BY last_message_at DESC LIMIT 20").catch(() => ({ rows: [] })),
      queryDb("SELECT * FROM public.notices ORDER BY date DESC LIMIT 20").catch(() => ({ rows: [] })),
    ]);

    const courses = coursesRes.rows || [];
    const applications = applicationsRes.rows || [];
    const invoices = invoicesRes.rows || [];
    const users = usersRes.rows || [];
    const certificates = certificatesRes.rows || [];
    const workLogs = workLogsRes.rows || [];
    const tasks = tasksRes.rows || [];
    const attendance = attendanceRes.rows || [];
    const leaves = leavesRes.rows || [];
    const chatSessions = chatsRes.rows || [];
    const notices = noticesRes.rows || [];

    // Financial calculations
    const totalCollectedRevenue = invoices.reduce((sum: number, inv: any) => sum + (Number(inv.paid_amount) || 0), 0);
    const totalOutstandingDue = invoices.reduce((sum: number, inv: any) => sum + (Number(inv.due_amount) || 0), 0);
    const totalInvoicedNet = invoices.reduce((sum: number, inv: any) => sum + (Number(inv.net_payable) || 0), 0);

    // Admissions funnel
    const totalApplications = applications.length;
    const admittedCount = applications.filter((a: any) => a.status === "ADMITTED").length;
    const pendingCount = applications.filter((a: any) => a.status === "PENDING").length;
    const reviewedCount = applications.filter((a: any) => a.status === "REVIEWED").length;
    const rejectedCount = applications.filter((a: any) => a.status === "REJECTED").length;
    const conversionRate = totalApplications ? Math.round((admittedCount / totalApplications) * 100) : 0;

    // Course occupancy & catalog breakdown
    const coursesSummary = courses.map((c: any) => {
      const courseApps = applications.filter(
        (a: any) => a.course_name?.toLowerCase() === c.title?.toLowerCase() || a.course_id === c.id
      );
      const enrolled = courseApps.filter((a: any) => a.status === "ADMITTED").length;
      const occupancy = c.seats ? Math.round((enrolled / c.seats) * 100) : 0;
      return `• [${c.code}] "${c.title}" | Category: ${c.category} | Regular Fee: ৳${Number(c.fees || 0).toLocaleString()} | Seats: ${c.seats} | Enrolled/Admitted: ${enrolled} (${occupancy}% capacity) | Active: ${c.is_active ? "YES" : "NO"} | Instructor: ${c.instructor || "BUBT Faculty"} | Schedule: ${c.schedule || "Saturday Weekend Batch"}`;
    }).join("\n");

    // Granular student applications
    const applicationsSummary = applications.map((a: any, idx: number) => {
      return `${idx + 1}. [${a.status}] ${a.full_name} (${a.email || "No email"}, Phone: ${a.phone}) | Course: "${a.course_name}" (৳${Number(a.course_fee || 0).toLocaleString()}) | App#: ${a.application_no} | Applied: ${a.applied_at?.split("T")[0] || "N/A"}${a.bubt_student_id ? ` | BUBT ID: ${a.bubt_student_id}` : ""}${a.comment ? ` | Note: ${a.comment}` : ""}`;
    }).join("\n");

    // Invoices & payments
    const invoicesSummary = invoices.map((inv: any, idx: number) => {
      return `${idx + 1}. [${inv.status}] Inv #${inv.invoice_number} | Student: ${inv.student_name} (${inv.student_phone || "N/A"}) | Course: "${inv.course_name}" | Paid: ৳${Number(inv.paid_amount || 0).toLocaleString()} | Due: ৳${Number(inv.due_amount || 0).toLocaleString()} | Method: ${inv.payment_method} | Trx: ${inv.transaction_id || "N/A"} | Date: ${inv.issued_at?.split("T")[0] || "N/A"}`;
    }).join("\n");

    // Staff & Intern roster with complete fields
    const staffSummary = users.map((u: any) => {
      const isIntern = u.role === "INTERN";
      return `• ${u.name} [${u.role}] | Dept: ${u.department || "TAFE Operations"} | Email: ${u.email} | Phone: ${u.phone || "N/A"} | Active: ${u.is_active !== false ? "YES" : "NO"}${
        isIntern
          ? ` | Position: "${u.position || "Intern"}" | Cert ID: ${u.intern_certificate_id || "N/A"} | Period: ${u.starting_date || "N/A"} to ${u.ending_date || "N/A"} | Contribution: "${u.contribution || "N/A"}"`
          : ""
      }`;
    }).join("\n");

    // Certificates registry (Students and verified Interns)
    const verifiedCertsCount = certificates.filter((c: any) => c.status === "VERIFIED").length;
    const internCertsCount = certificates.filter((c: any) => c.is_intern).length;
    const studentCertsCount = certificates.length - internCertsCount;
    const certificatesSummary = certificates.slice(0, 100).map((c: any, idx: number) => {
      return `${idx + 1}. [${c.status}] Cert ID: ${c.certificate_id} | Recipient: ${c.student_name} (${c.student_email || "N/A"}) | Program/Role: "${c.course_name}" | Issue Date: ${c.issue_date || "N/A"} | Intern Cert: ${c.is_intern ? "YES" : "NO"}${c.position ? ` | Position: ${c.position}` : ""}${c.contribution ? ` | Contribution: "${c.contribution}"` : ""}`;
    }).join("\n");

    // Intern daily work reports
    const workLogsSummary = workLogs.slice(0, 50).map((w: any, idx: number) => {
      const intern = users.find((u: any) => u.id === w.intern_id);
      return `${idx + 1}. Date: ${w.date} | Intern: ${intern ? intern.name : w.intern_id} | Progress: ${w.progress_percentage}% | Hours: ${w.time_spent_hours}h | Status: [${w.status}] | Tasks: "${w.tasks_completed || "N/A"}"${w.blockers ? ` | Blockers: "${w.blockers}"` : ""}${w.admin_feedback ? ` | Supervisor Feedback: "${w.admin_feedback}" (Reviewed by ${w.reviewed_by || "Admin"})` : ""}`;
    }).join("\n");

    // Tasks summary
    const completedTasks = tasks.filter((t: any) => t.status === "COMPLETED").length;
    const pendingTasks = tasks.filter((t: any) => t.status !== "COMPLETED").length;
    const tasksSummary = tasks.map((t: any) => {
      return `• [${t.status}] "${t.title}" | Priority: ${t.priority} | Due: ${t.due_date || "N/A"} | Created: ${t.created_at?.split("T")[0] || "N/A"}`;
    }).join("\n");

    // Leaves summary
    const leavesSummary = leaves.slice(0, 30).map((l: any) => {
      const intern = users.find((u: any) => u.id === l.intern_id);
      return `• [${l.status}] Intern: ${intern ? intern.name : l.intern_id} | Type: ${l.leave_type} | Duration: ${l.start_date} to ${l.end_date} (${l.total_days} days) | Reason: "${l.reason || "N/A"}"`;
    }).join("\n");

    // Recent visitor inquiries
    const chatSummary = chatSessions.length > 0
      ? chatSessions.map((cs: any) => `• Visitor: ${cs.visitor_name || "Prospective Student"} (${cs.visitor_phone || cs.visitor_email || "Anonymous"}) | Session: ${cs.session_type} | Last Active: ${cs.last_message_at?.split("T")[0] || "Recent"}`).join("\n")
      : "• No recent website chats logged.";

    return `
================================================================================
LIVE SUPABASE POSTGRESQL DATABASE STATE (SYNCED IN REAL-TIME):
================================================================================

1. FINANCIAL HEALTH & CASH REVENUE:
   - Total Collected Tuition Revenue: ৳${totalCollectedRevenue.toLocaleString()}
   - Total Outstanding / Receivables Due: ৳${totalOutstandingDue.toLocaleString()}
   - Total Invoiced Amount: ৳${totalInvoicedNet.toLocaleString()}
   - Total Payment Invoices Recorded: ${invoices.length}

2. STUDENT ADMISSIONS FUNNEL:
   - Total Applications in Database (All Time, New & Old): ${totalApplications}
   - Confirmed Admitted: ${admittedCount}
   - Under Review / Counseling: ${reviewedCount}
   - Pending Action: ${pendingCount}
   - Rejected: ${rejectedCount}
   - Overall Lead-to-Enrollment Conversion Rate: ${conversionRate}%

3. COURSE CATALOG & BATCH CAPACITY (13 OFFICIAL PROGRAMS):
${coursesSummary || "• No courses recorded in database"}

4. GRANULAR STUDENT APPLICATIONS (PIPELINE LEADS & ADMISSIONS):
${applicationsSummary || "• No student applications recorded yet"}

5. FINANCIAL RECEIPTS & INVOICE LEDGER:
${invoicesSummary || "• No invoices recorded yet"}

6. OFFICIAL CERTIFICATES REGISTRY (TOTAL: ${certificates.length} | VERIFIED: ${verifiedCertsCount} | STUDENTS: ${studentCertsCount} | INTERNS: ${internCertsCount}):
${certificatesSummary || "• No certificates recorded yet"}

7. INTERN & STAFF ROSTER (WITH POSITIONS, CREDENTIAL IDS & CONTRIBUTIONS):
${staffSummary || "• No staff accounts found"}

8. INTERN DAILY WORK REPORTS & SUPERVISOR REVIEWS:
   - Total Work Logs in Database: ${workLogs.length}
${workLogsSummary || "• No work logs logged yet"}

9. OPERATIONAL TASKS & INTERN WORKFLOW:
   - Total Tasks: ${tasks.length} (Completed: ${completedTasks}, Pending: ${pendingTasks})
${tasksSummary || "• No tasks created"}

10. INTERN LEAVE APPLICATIONS & ATTENDANCE:
   - Total Leave Requests: ${leaves.length}
${leavesSummary || "• No leave applications recorded"}
   - Recent Attendance Records: ${attendance.length} shifts tracked

11. RECENT WEBSITE VISITOR INQUIRIES:
${chatSummary}
================================================================================
`;
  } catch (err) {
    console.error("Error fetching Supabase database snapshot for AI Copilot:", err);
    return null;
  }
}

function formatClientMetrics(metrics: any): string {
  if (!metrics) return "";
  const coursesList = metrics.courses && Array.isArray(metrics.courses)
    ? metrics.courses.map((c: any) => `  * ${c.title} (${c.code}): ${c.enrolled}/${c.seats} seats filled (${c.occupancy}% capacity) | Fee: ৳${c.fee}`).join("\n")
    : "  * Data not yet populated";

  const applicationsList = metrics.applicationsList && Array.isArray(metrics.applicationsList)
    ? metrics.applicationsList.map((a: any) => `  * Student: ${a.name} | Course: ${a.course} | Status: ${a.status} | Phone: ${a.phone} | Fee: ৳${a.fee} | Email: ${a.email}`).join("\n")
    : "  * None recorded";

  const invoicesList = metrics.invoicesList && Array.isArray(metrics.invoicesList)
    ? metrics.invoicesList.map((inv: any) => `  * Inv #${inv.invoiceNo}: ${inv.studentName} | Course: ${inv.course} | Paid: ৳${inv.paid} | Due: ৳${inv.due} | Status: ${inv.status} | Method: ${inv.method}`).join("\n")
    : "  * None recorded";

  const tasksList = metrics.tasksList && Array.isArray(metrics.tasksList)
    ? metrics.tasksList.map((t: any) => `  * [${t.status}] "${t.title}" (Priority: ${t.priority}) | Assigned To: ${t.assignee || "Unassigned"} | Due: ${t.dueDate || "N/A"}`).join("\n")
    : "  * None recorded";

  const internsList = metrics.internsList && Array.isArray(metrics.internsList)
    ? metrics.internsList.map((u: any) => `  * Staff: ${u.name} | Dept: ${u.dept} | Email: ${u.email} | Phone: ${u.phone}`).join("\n")
    : "  * None recorded";

  const certificatesList = metrics.certificatesList && Array.isArray(metrics.certificatesList)
    ? metrics.certificatesList.map((c: any) => `  * [${c.status}] Cert ID: ${c.certId} | Name: ${c.name} | Course: ${c.course} | Intern: ${c.isIntern ? "YES" : "NO"}${c.position ? ` | Position: ${c.position}` : ""}`).join("\n")
    : "  * None recorded";

  const workLogsList = metrics.workLogsList && Array.isArray(metrics.workLogsList)
    ? metrics.workLogsList.map((w: any) => `  * Date: ${w.date} | Progress: ${w.progress}% | Hours: ${w.hours}h | Status: [${w.status}] | Tasks: "${w.tasks}"${w.feedback ? ` | Supervisor Feedback: "${w.feedback}"` : ""}`).join("\n")
    : "  * None recorded";

  return `
CLIENT BROWSER CACHE & LOCAL STORE SNAPSHOT:
• Total Revenue Collected: ৳${metrics.totalRevenue || 0}
• Total Outstanding Due: ৳${metrics.totalDue || 0}
• Total Applications: ${metrics.totalApplications || 0} (Admitted: ${metrics.admittedStudents || 0}, Pending: ${metrics.pendingApplications || 0})
• Conversion Rate: ${metrics.conversionRate || 0}%

• Applications:
${applicationsList}

• Invoices:
${invoicesList}

• Courses:
${coursesList}

• Staff & Interns:
${internsList}

• Tasks:
${tasksList}

• Certificates (Recent):
${certificatesList}

• Intern Work Logs:
${workLogsList}
`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, metrics, type = "CUSTOM", lang = "AUTO", history = [] } = body;

    const detected = detectLanguage(query);
    // Honor CRM panel language preference ('BN' or 'EN') with user intent detection
    const effectiveLang = (lang === "BN" || lang === "EN")
      ? (/[\u0980-\u09FF]/.test(query) ? "BN" : lang)
      : detected;

    // 1. Fetch live database snapshot from Supabase and merge with client store snapshot
    const liveDbSnapshot = await fetchLiveDatabaseContext();
    const clientSnapshot = formatClientMetrics(metrics);
    const databaseContext = liveDbSnapshot
      ? `${liveDbSnapshot}\n\n${clientSnapshot ? `ADDITIONAL CLIENT STORE STATE:\n${clientSnapshot}` : ""}`
      : clientSnapshot;

    const q = query.toLowerCase().trim();
    const isCasualGreeting = /^(hi|hello|hey|kemon achen|ki khobor|good morning|good afternoon|good evening)\b/i.test(q) && q.length < 30;

    const userPromptWithContext = isCasualGreeting
      ? `[CASUAL GREETING]
User said: "${query}"
Respond warmly, politely, and concisely in 1-2 friendly sentences as the BUBT TAFE AI Strategic Copilot.
TARGET LANGUAGE: ${effectiveLang === "BN" ? "BENGALI (বাংলা)" : "ENGLISH"}.
Let the administrator know you are connected directly to the live Supabase database with full access to courses, student leads, financial invoices, certificates, intern work logs, and tasks.`
      : `
${databaseContext}

REQUEST TYPE: ${type}
TARGET RESPONSE LANGUAGE: ${effectiveLang === "BN" ? "BENGALI (বাংলা) — You MUST reply in natural, fluent, and professional Bengali script." : "ENGLISH — You MUST reply in clear, professional English."}

ADMINISTRATOR INQUIRY / TASK:
${query}

(Instruction: You have full access to the live Supabase PostgreSQL database and client store above. Answer accurately using specific names, courses, numbers, certificate IDs, work reports, and dates when asked. If it's a specific lookup, answer directly and concisely. If it's an audit, growth roadmap, or marketing copy request, provide a comprehensive strategic response.)
`;

    const geminiHistory: GeminiMessage[] = history
      .filter((h: any) => h.id !== "m-welcome" && !h.text?.includes("Welcome to Gemini Strategic Analyst"))
      .map((h: any) => ({
        role: h.sender === "USER" ? "user" : "model",
        parts: [{ text: h.text }],
      }));

    const result = await callGemini(userPromptWithContext, geminiHistory, {
      systemInstruction: ANALYST_SYSTEM_PROMPT,
      temperature: 0.85,
      maxOutputTokens: 2500,
    });

    if (result.source === "gemini" && result.text) {
      return NextResponse.json({
        reply: result.text,
        source: "gemini",
        model: result.model || "gemini-3.5-flash-lite",
        databaseConnected: Boolean(liveDbSnapshot),
        lang: effectiveLang,
      });
    }

    // Heuristic fallback if Gemini API is temporarily unavailable
    if (isCasualGreeting) {
      return NextResponse.json({
        reply: effectiveLang === "BN"
          ? "আসসালামু আলাইকুম! 👋 আমি আপনার BUBT TAFE AI স্ট্র্যাটেজিক কো-পাইলট। আমি সরাসরি আপনার লাইভ Supabase ডেটাবেজের সাথে যুক্ত। আজ আপনাকে কীভাবে সাহায্য করতে পারি? আমাদের কোর্স, রেভিনিউ বা শিক্ষার্থী সংক্রান্ত যেকোনো প্রশ্ন করতে পারেন।"
          : "Hello! 👋 I'm your BUBT TAFE AI Strategic Copilot, directly connected to your live Supabase database. How can I assist you with admissions, course metrics, or revenue today?",
        source: "local_analyst",
        databaseConnected: Boolean(liveDbSnapshot),
        lang: effectiveLang,
      });
    }

    let fallbackText = "";
    if (effectiveLang === "EN") {
      if (type === "CONTENT" || query.toLowerCase().includes("ad") || query.toLowerCase().includes("copy")) {
        fallbackText = `### 🚀 Ready-to-Post Campaign Copy (BUBT TAFE):\n\n**Option 1: Career Transformation Angle**\n"Master High-Demand Tech Skills in Mirpur! 💻\nFrom Full Stack Web to Python AI & British Council IELTS — learn directly from industry mentors at BUBT TAFE.\n\n🎓 BUBT Students get an exclusive 10% Waiver!\n👉 Limited seats: Apply today at bubt.edu.bd/tafe"\n\n**Option 2: British Council IELTS Focus**\n"Targeting Band 7.5+ for Global Opportunities? 🌍\nJoin our authentic British Council IELTS preparation with dedicated speaking labs and mock tests on Saturdays."`;
      } else if (type === "MARKETING") {
        fallbackText = `### 🎯 Meta Ads & Student Acquisition Strategy:\n- **Recommended Budget**: ৳350 – ৳500 / day targeting Mirpur, Dhanmondi, Uttara (Ages 18–28).\n- **Primary Hook**: Highlight Saturday weekend batches so working professionals & university students can attend.\n- **Conversion Optimization**: Instant WhatsApp follow-ups within 15 minutes of application submission maximize enrollment.`;
      } else {
        fallbackText = `### 📊 Live Database Audit (Supabase Connected):\n- **Tuition Revenue Inflows**: Verified payments recorded in database.\n- **Admissions Funnel**: Real-time applications tracked in pipeline.\n- **Next Step**: Review pending leads and confirm upcoming Saturday batch seats.`;
      }
    } else {
      fallbackText = `### 📊 বিইউবিটি টাফে লাইভ ডেটাবেজ রিপোর্ট:\n- **সংগৃহীত ফি ও আবেদন**: Supabase ক্লাউড ডেটাবেজ থেকে সমস্ত আবেদন ও ইনভয়েস সফলভাবে লোড হয়েছে।\n- **জরুরি করণীয়**: অপেক্ষমান আগ্রহী শিক্ষার্থীদের সাথে দ্রুত যোগাযোগ করে শনিবারের ব্যাচের আসন নিশ্চিত করা।`;
    }

    return NextResponse.json({
      reply: fallbackText,
      source: "local_analyst",
      databaseConnected: Boolean(liveDbSnapshot),
      lang: effectiveLang,
    });
  } catch (error) {
    console.error("Analyst API error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
