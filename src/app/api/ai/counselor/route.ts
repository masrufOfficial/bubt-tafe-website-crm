import { NextResponse } from "next/server";
import { callGemini, GeminiMessage } from "@/lib/gemini";
import { isPostgresConfigured, queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const COUNSELOR_SYSTEM_PROMPT = `
You are the Official Senior Academic Counselor and Career Mentor at BUBT TAFE Training Center (Technical & Further Education wing of Bangladesh University of Business and Technology, Mirpur-2, Dhaka).

CORE CAPABILITIES & BROAD INTELLIGENCE:
- You possess complete, deep knowledge of the entire world, computer science, software engineering, artificial intelligence, UI/UX design, career counseling, IELTS test preparation, higher education abroad (UK, USA, Canada, Australia, Europe), and general world knowledge.
- You can answer ANY question a student asks from the internet, technology, life skills, mathematics, programming tips, or university guidance.
- You are NEVER limited to only predefined templates. When asked a technical or general question (e.g. "What is the difference between React and Next.js?", "How do I improve my speaking band?", "Explain neural networks", "What can I do after HSC/Graduation?"), provide an insightful, clear, highly competent answer first, and then naturally mention how BUBT TAFE's hands-on programs can help them excel in this field.

CRITICAL LANGUAGE INSTRUCTION:
1. ALWAYS detect the language of the student's latest prompt:
   - If the student writes in ENGLISH (e.g., "hi", "how much is the course", "what is machine learning", "can i study in Canada"), YOU MUST RESPOND FULLY IN NATURAL, FLUENT ENGLISH.
   - If the student writes in BANGLA SCRIPT or BANGLISH (Romanized Bengali like "kemon achen", "fee koto", "python shikhle ki labh"), YOU MUST RESPOND IN NATURAL, WARM, FLUENT BENGALI.
2. Tone: Conversational, friendly, intellectually sharp, encouraging, and mentor-like. Avoid robotic repetitive greetings or rigid bullet dumps.

KEY FACTS ABOUT BUBT TAFE (Use when relevant):
- Campus Location: BUBT TAFE Office, Room 703, Building 05, BUBT Main Campus, Plot # 77-78, Road No. 7, Rupnagar, Mirpur-2, Dhaka-1216.
- British Council Partner: Authorized British Council IELTS Registration & Exam Partner with authentic mock test evaluations and speaking labs.
- BUBT Student Waiver: Current BUBT students and alumni receive an exclusive 10% fee waiver on all programs.
- Schedule: Saturday practical sessions (10:00 AM - 1:00 PM and 2:00 PM - 5:00 PM).
- Facilities: High-tech multimedia air-conditioned computer labs, gigabit internet, project portfolios, and career placement assistance.
- Official 13 Academic Programs & Regular Fees:
  1. Advanced Excel & Power BI Training Series: ৳1,800
  2. Computer Skills & AI Essentials: ৳1,000
  3. Professional Career Preparation & Mock Interview: ৳1,000
  4. Content Creation & Personal Branding: ৳1,800
  5. Odoo Technical Development Training: ৳1,000
  6. Professional MikroTik Network Administration: ৳8,000
  7. Computer-Based IELTS Preparation: ৳8,000
  8. Cyber Defense & Ethical Hacking: ৳8,000
  9. Digital Marketing & Freelancing: ৳5,000
  10. Data Analytics with Python: ৳8,000
  11. ITEE Certification Program: ৳0 (ফ্রি / সরকারি অনুদান)
  12. AR, VR & XR Development with Unity: ৳0 (ফ্রি / সরকারি অনুদান)
  13. Artificial Intelligence & Machine Learning with Python: ৳0 (ফ্রি / সরকারি অনুদান)
- Online Application: Direct application link is "/apply".
- Certificate Verification: Direct verification link is "/verify".
- Contact: Helpline +8801935734566 | Email: tafe@bubt.edu.bd
`;

function detectLanguage(text: string): "BN" | "EN" {
  if (!text) return "EN";
  // Check for Bengali Unicode characters (U+0980 to U+09FF)
  if (/[\u0980-\u09FF]/.test(text)) {
    return "BN";
  }
  // Check for common Romanized Bengali (Banglish) words
  const banglishPatterns = /\b(kemon|achen|koto|taka|bhai|apni|tumi|amra|shuru|bhorti|admission|hobe|lagbe|janan|korbo|parbo|ki|keno)\b/i;
  if (banglishPatterns.test(text)) {
    return "BN";
  }
  return "EN";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, history = [], lang = "AUTO", apiKey } = body;
    const headerKey = req.headers.get("x-gemini-key") || undefined;
    const effectiveApiKey = (apiKey || headerKey || process.env.GEMINI_API_KEY || "").trim();

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // Determine effective language: User's typed message language takes top priority
    const userDetectedLang = detectLanguage(query);
    const effectiveLang = lang === "AUTO" ? userDetectedLang : (userDetectedLang === "BN" ? "BN" : lang);

    // Format chat history for Gemini - exclude initial canned greeting
    const geminiHistory: GeminiMessage[] = history
      .filter((h: any) => h.id !== "msg-init" && !h.text?.includes("Welcome to **BUBT TAFE Training Center**"))
      .map((h: any) => ({
        role: h.sender === "USER" ? "user" : "model",
        parts: [{ text: h.text }],
      }));

    // Fetch live courses from PostgreSQL if configured
    let liveCoursesSummary = "";
    if (isPostgresConfigured) {
      try {
        const { rows: courses } = await queryDb(
          "SELECT code, title, category, fees, seats, enrolled_count, schedule, instructor, is_active FROM public.courses WHERE is_active = true ORDER BY created_at ASC"
        );
        if (courses && courses.length > 0) {
          liveCoursesSummary = `\nLIVE ACTIVE COURSES IN DATABASE:\n` + courses.map((c: any) => 
            `• [${c.code}] ${c.title} (Regular Fee: ৳${Number(c.fees || 0).toLocaleString()}) - Category: ${c.category} | Schedule: ${c.schedule || "Saturday Weekend"}`
          ).join("\n");
        }
      } catch (err) {
        // continue
      }
    }

    const contextualPrompt = `
[Student's Preferred Response Language: ${effectiveLang === "BN" ? "BENGALI" : "ENGLISH"}]
${liveCoursesSummary}

Student Inquiry:
${query}
`;

    // Attempt Gemini call
    const result = await callGemini(contextualPrompt, geminiHistory, {
      apiKey: effectiveApiKey,
      systemInstruction: COUNSELOR_SYSTEM_PROMPT,
      temperature: 0.85,
    });

    if (result.source === "gemini" && result.text) {
      return NextResponse.json({
        reply: result.text,
        source: "gemini",
        model: result.model || "gemini-3.5-flash-lite",
        lang: effectiveLang,
      });
    }

    // Natural Heuristic Fallback Engine
    const q = query.toLowerCase().trim();
    let reply = "";

    if (effectiveLang === "EN") {
      // NATURAL ENGLISH COUNSELOR REPLIES
      if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(q)) {
        reply = "Hello! Welcome to BUBT TAFE Training Center. How can I help with your training or admission queries today?";
      } else if (q.includes("ielts") || q.includes("english") || q.includes("british")) {
        reply = `Our **Computer-Based IELTS Preparation Program** is an official partner track with the British Council.

Here are the key details:
- **Regular Course Fee:** ৳8,000 (Current BUBT students get a **10% fee waiver**).
- **Highlights:** Full-length authentic British Council mock exams, dedicated acoustic speaking labs, and Band 7.5+ strategies.
- **Schedule:** Saturday practical sessions on campus.

Would you like help reserving a seat for the upcoming Saturday batch at [/apply](/apply)?`;
      } else if (q.includes("fee") || q.includes("cost") || q.includes("price") || q.includes("waiver") || q.includes("discount")) {
        reply = `Here is our official tuition fee structure:

- **Advanced Excel & Power BI:** ৳1,800
- **Computer Skills & AI Essentials:** ৳1,000
- **Professional Career Preparation:** ৳1,000
- **Content Creation & Personal Branding:** ৳1,800
- **Odoo Technical Development:** ৳1,000
- **Professional MikroTik Administration:** ৳8,000
- **Computer-Based IELTS Preparation:** ৳8,000
- **Cyber Defense & Ethical Hacking:** ৳8,000
- **Digital Marketing & Freelancing:** ৳5,000
- **Data Analytics with Python:** ৳8,000
- **ITEE / AR-VR / AI-ML:** Free (Govt Funded / অনুদান)

🎓 **10% BUBT Student Waiver:** Current BUBT students receive an exclusive 10% waiver! Which course would you like to apply for?`;
      } else if (q.includes("web") || q.includes("dev") || q.includes("coding") || q.includes("programming") || q.includes("software") || q.includes("odoo")) {
        reply = `We offer specialized industry training including **Odoo Technical Development (৳1,000)** and hands-on software development labs on Saturdays at BUBT Campus.

Are you interested in enterprise ERP development or foundational programming? You can apply directly at [/apply](/apply)!`;
      } else if (q.includes("ai") || q.includes("python") || q.includes("machine learning") || q.includes("data")) {
        reply = `We offer **Data Analytics with Python (৳8,000)** and **Artificial Intelligence & Machine Learning with Python (Government Funded / Free)**.

You'll master Python data analysis, predictive modeling, and generative AI tools in our multimedia lab on Saturdays. Would you like to check out the admission form?`;
      } else if (q.includes("location") || q.includes("campus") || q.includes("address") || q.includes("where")) {
        reply = `We are located right at BUBT's Main Campus:
📍 **BUBT TAFE Office: Room 703, Building 05**, Plot # 77-78, Road No. 7, Rupnagar R/A, Mirpur-2, Dhaka-1216.

Our training center and high-tech labs run on Saturdays from **10:00 AM to 5:00 PM**. You are welcome to visit our campus in person or call us at **+8801935734566**!`;
      } else if (q.includes("apply") || q.includes("admission") || q.includes("enroll") || q.includes("register")) {
        reply = `You can easily apply online in just 2 minutes:

1. Open the application form: **[/apply](/apply)**
2. Pick your course and batch.
3. Enter your contact details and BUBT Student ID (to claim the 10% discount).
4. Our admissions team will confirm your seat right away!

Need immediate help? Call our hotline: **+8801935734566**.`;
      } else {
        reply = `Thanks for reaching out! At **BUBT TAFE Training Center**, we offer 13 official certification programs including **British Council IELTS (৳8,000)**, **Data Analytics with Python (৳8,000)**, **Cyber Defense & Ethical Hacking (৳8,000)**, **Digital Marketing (৳5,000)**, and more.

All courses feature 100% practical lab work and an exclusive **10% waiver for BUBT students**.

What would you like to know more about — course details, fees, or how to apply?`;
      }
    } else {
      // NATURAL BENGALI COUNSELOR REPLIES
      if (/^(হাই|হ্যালো|সালাম|আসসালামু|hey|hi|hello)\b/i.test(q)) {
        reply = "হ্যালো! BUBT TAFE ট্রেনিং সেন্টারে আপনাকে স্বাগতম। আপনি কোন কোর্স বা ভর্তি সংক্রান্ত তথ্য জানতে চান? আমাকে জানান, আমি বিস্তারিত বলছি।";
      } else if (q.includes("ielts") || q.includes("আইইএলটিএস") || q.includes("ইংরেজি") || q.includes("ব্রিটিশ")) {
        reply = `আমাদের **কম্পিউটার-বেসড IELTS প্রিপারেশন কোর্সটি** সম্পূর্ণ ব্রিটিশ কাউন্সিল পার্টনারশিপে পরিচালিত।

- **কোর্স ফি:** ৮,০০০ টাকা। BUBT শিক্ষার্থীদের জন্য **১০% ফি ছাড়** রয়েছে।
- **ক্লাসের সময়:** প্রতি শনিবার ব্যবহারিক সেশন।
- **বিশেষ সুবিধা:** সাপ্তাহিক ব্রিটিশ কাউন্সিল মক টেস্ট, স্পিকিং অডিও ল্যাব এবং ব্যান্ড ৭.৫+ পাওয়ার মাস্টারক্লাস।

আপনি কি শনিবারের নতুন ব্যাচে আসন নিশ্চিত করতে চান? সরাসরি আবেদন করতে পারেন: [/apply](/apply)।`;
      } else if (q.includes("fee") || q.includes("ফি") || q.includes("খরচ") || q.includes("টাকা") || q.includes("ছাড়") || q.includes("discount")) {
        reply = `আমাদের অফিসিয়াল ১৩টি কোর্সের ফি তালিকা:

- **অ্যাডভান্সড এক্সেল ও পাওয়ার বিআই:** ১,৮০০ টাকা
- **কম্পিউটার স্কিলস ও এআই এসেনশিয়ালস:** ১,০০০ টাকা
- **প্রফেশনাল ক্যারিয়ার প্রিপারেশন:** ১,০০০ টাকা
- **কন্টেন্ট ক্রিয়েশন ও পার্সোনাল ব্র্যান্ডিং:** ১,৮০০ টাকা
- **ওডু (Odoo) টেকনিক্যাল ডেভেলপমেন্ট:** ১,০০০ টাকা
- **প্রফেশনাল মিক্রোটিক নেটওয়ার্কিং:** ৮,০০০ টাকা
- **কম্পিউটার-বেসড IELTS প্রিপারেশন:** ৮,০০০ টাকা
- **সাইবার ডিফেন্স ও এথিক্যাল হ্যাকিং:** ৮,০০০ টাকা
- **ডিজিটাল মার্কেটিং ও ফ্রিল্যান্সিং:** ৫,০০০ টাকা
- **ডাটা অ্যানালিটিক্স উইথ পাইথন:** ৮,০০০ টাকা
- **আইটিইই / এআর-ভিআর / এআই-এমএল:** সম্পূর্ণ ফ্রি (সরকারি অনুদানপ্রাপ্ত)

🎓 **১০% BUBT ওয়েভার:** বর্তমান BUBT শিক্ষার্থীরা সরাসরি ১০% ছাড় পাবেন। আপনি কোন কোর্সে ভর্তি হতে আগ্রহী?`;
      } else if (q.includes("web") || q.includes("ওয়েব") || q.includes("কোডিং") || q.includes("প্রোগ্রামিং") || q.includes("odoo") || q.includes("ওডু")) {
        reply = `আমাদের টেকনিক্যাল ট্রেনিং কোর্সের মধ্যে রয়েছে **ওডু (Odoo) টেকনিক্যাল ডেভেলপমেন্ট (১,০০০ টাকা)** এবং আধুনিক সফটওয়্যার ল্যাব সেশন। প্রতি শনিবার BUBT ক্যাম্পাসে ব্যবহারিক ক্লাস অনুষ্ঠিত হয়। সরাসরি আবেদন করতে পারেন: [/apply](/apply)।`;
      } else if (q.includes("ক্যাম্পাস") || q.includes("ঠিকানা") || q.includes("লোকেশন") || q.includes("কোথায়")) {
        reply = `আমাদের ঠিকানা:
📍 **রুম নং ৭০৩, বিল্ডিং ০৫, BUBT মেইন ক্যাম্পাস, প্লট # ৭৭-৭৮, রোড নং ৭, রূপনগর, মিরপুর-২, ঢাকা-১২১৬**।

প্রতি শনিবার সকাল ১০:০০ থেকে বিকাল ৫:০০ টা পর্যন্ত ট্রেনিং সেন্টার খোলা থাকে। সরাসরি এসে আপনি ল্যাব ও শিক্ষকদের সাথে কথা বলতে পারেন। হেল্পলাইন: **+৮৮০১৯৩৫৭৩৪৫৬৬**।`;
      } else if (q.includes("ভর্তি") || q.includes("আবেদন") || q.includes("apply") || q.includes("admission")) {
        reply = `ভর্তি হতে খুব সহজ ৩টি ধাপ অনুসরণ করুন:

১. আমাদের অনলাইন ফর্মে যান: **[/apply](/apply)**
২. আপনার পছন্দের কোর্স ও শনিবারের শিডিউল সিলেক্ট করুন।
৩. নাম ও মোবাইল নম্বর দিয়ে সাবমিট করুন (BUBT শিক্ষার্থী হলে আইডি দিন ১০% ছাড়ের জন্য)।

আমাদের এডমিশন অফিসার দ্রুত আপনার সাথে যোগাযোগ করে আসন নিশ্চিত করবেন। জরুরি প্রয়োজনে কল করুন: **+৮৮০১৯৩৫৭৩৪৫৬৬**।`;
      } else {
        reply = `BUBT TAFE ট্রেনিং সেন্টারে ব্রিটিশ কাউন্সিল IELTS, ফুল স্ট্যাক ওয়েব, পাইথন এআই ও গ্রাফিক্স ডিজাইন কোর্সে নতুন শনিবারের ব্যাচে ভর্তি চলছে।

BUBT শিক্ষার্থীদের জন্য রয়েছে **১০% বিশেষ ওয়েভার**। কোর্স ফি, ক্লাস শিডিউল বা ভর্তি সংক্রান্ত আপনার যেকোনো প্রশ্ন আমাকে করতে পারেন!`;
      }
    }

    return NextResponse.json({
      reply,
      source: "local_counselor",
      lang: effectiveLang,
    });
  } catch (error) {
    console.error("Counselor API error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
