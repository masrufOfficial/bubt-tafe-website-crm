-- ==============================================================================
-- BUBT TAFE CRM & ACADEMIC PLATFORM - COMPLETE MASTER DATABASE SETUP
-- Project URL: https://ujqsmtrrifvlbfnlztns.supabase.co
-- Dashboard SQL Editor: https://supabase.com/dashboard/project/ujqsmtrrifvlbfnlztns/sql/new
-- Covers ALL 13 Tables, Intern Operations, Admissions, Finances, Certificates & Sync
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. CREATE ALL 13 CORE TABLES (If they do not exist)
-- ==============================================================================

-- Table 1: USERS & STAFF ACCOUNTS (Admin, Counselors, Interns)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'COUNSELOR', 'INTERN')),
  department TEXT NOT NULL,
  phone TEXT,
  pin TEXT NOT NULL DEFAULT '1111',
  avatar TEXT DEFAULT '/logo.png',
  is_active BOOLEAN DEFAULT true,
  position TEXT,
  intern_certificate_id TEXT,
  contribution TEXT,
  starting_date TEXT,
  ending_date TEXT,
  joined_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Table 2: COURSES & BATCH CAPACITIES
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  duration TEXT NOT NULL,
  total_hours TEXT,
  fees NUMERIC NOT NULL,
  discount_fee NUMERIC,
  seats INT DEFAULT 25,
  enrolled_count INT DEFAULT 0,
  schedule TEXT,
  instructor TEXT,
  syllabus JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS total_hours TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS discount_fee NUMERIC;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS syllabus JSONB;

-- Table 3: STUDENT ADMISSIONS & LEADS
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_no TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  alt_phone TEXT,
  bubt_student_id TEXT,
  occupation TEXT DEFAULT 'Student',
  institute TEXT,
  comment TEXT,
  nid_or_birth_cert TEXT,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  address TEXT,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  course_name TEXT NOT NULL,
  course_fee NUMERIC NOT NULL,
  preferred_batch TEXT,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'ADMITTED', 'REJECTED')),
  notes TEXT,
  applied_at TIMESTAMPTZ DEFAULT now(),
  admitted_at TIMESTAMPTZ
);

-- Table 4: TUITION INVOICES & PAYMENTS
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number TEXT UNIQUE NOT NULL,
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  bubt_student_id TEXT,
  course_name TEXT NOT NULL,
  course_fee NUMERIC NOT NULL,
  discount NUMERIC DEFAULT 0,
  net_payable NUMERIC NOT NULL,
  paid_amount NUMERIC DEFAULT 0,
  due_amount NUMERIC DEFAULT 0,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('BKASH', 'NAGAD', 'BANK', 'CASH')),
  transaction_id TEXT,
  status TEXT DEFAULT 'UNPAID' CHECK (status IN ('PAID', 'PARTIAL', 'UNPAID')),
  issued_by TEXT DEFAULT 'Admissions & Accounts',
  issued_at TIMESTAMPTZ DEFAULT now()
);

-- Table 5: CHAT SESSIONS
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_type TEXT NOT NULL CHECK (session_type IN ('COUNSELOR', 'ANALYST', 'INTERNAL')),
  visitor_name TEXT DEFAULT 'Prospective Student',
  visitor_phone TEXT,
  visitor_email TEXT,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ DEFAULT now(),
  last_message_at TIMESTAMPTZ DEFAULT now()
);

-- Table 6: CHAT MESSAGES
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('USER', 'AI', 'STAFF')),
  message_text TEXT NOT NULL,
  language TEXT DEFAULT 'EN',
  source TEXT DEFAULT 'gemini',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Table 7: INTERN TASKS
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES public.users(id) ON DELETE CASCADE,
  priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status TEXT DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED')),
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Table 8: STAFF & INTERN ATTENDANCE
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  intern_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in_time TEXT NOT NULL,
  check_out_time TEXT,
  working_hours NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'PRESENT' CHECK (status IN ('PRESENT', 'LATE', 'ABSENT', 'HALF_DAY')),
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(intern_id, date)
);

-- Table 9: LEAVE REQUESTS
CREATE TABLE IF NOT EXISTS public.leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  intern_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('SICK', 'CASUAL', 'ACADEMIC')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days INT NOT NULL DEFAULT 1,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  admin_remark TEXT,
  applied_date TIMESTAMPTZ DEFAULT now()
);

-- Table 10: DAILY WORK LOGS & REPORTS
CREATE TABLE IF NOT EXISTS public.work_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  intern_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  tasks_completed TEXT NOT NULL,
  progress_percentage INT DEFAULT 100,
  blockers TEXT,
  time_spent_hours NUMERIC DEFAULT 7.5,
  status TEXT DEFAULT 'PENDING_REVIEW' CHECK (status IN ('PENDING_REVIEW', 'REVIEWED', 'ACKNOWLEDGED')),
  admin_feedback TEXT,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ DEFAULT now()
);

-- Table 11: CMS NOTICES
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  content TEXT,
  category TEXT DEFAULT 'GENERAL' CHECK (category IN ('ADMISSION', 'EXAM', 'GENERAL', 'EVENT')),
  date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT true,
  is_pinned BOOLEAN DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Table 12: CMS DYNAMIC LANDING PAGE SETTINGS
CREATE TABLE IF NOT EXISTS public.landing_settings (
  id TEXT PRIMARY KEY DEFAULT 'global_settings',
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Table 13: CERTIFICATES & VERIFICATION REPOSITORY
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_id TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT,
  student_phone TEXT,
  course_name TEXT NOT NULL,
  course_duration TEXT,
  starting_date TEXT,
  ending_date TEXT,
  venue TEXT DEFAULT 'BUBT Campus',
  issue_date TEXT NOT NULL,
  status TEXT DEFAULT 'VERIFIED' CHECK (status IN ('VERIFIED', 'COMPLETED', 'REVOKED')),
  position TEXT,
  contribution TEXT,
  is_intern BOOLEAN DEFAULT false,
  department TEXT,
  student_app_id UUID,
  issued_by TEXT DEFAULT 'BUBT TAFE Administration',
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for instant lookup speed
CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.certificates(certificate_id);
CREATE INDEX IF NOT EXISTS idx_certificates_name ON public.certificates(student_name);
CREATE INDEX IF NOT EXISTS idx_applications_no ON public.applications(application_no);
CREATE INDEX IF NOT EXISTS idx_invoices_no ON public.invoices(invoice_number);

-- ==============================================================================
-- 3. ENSURE ALL RECENT COLUMNS EXIST (For existing databases)
-- ==============================================================================

-- Enhance public.users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS position TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS intern_certificate_id TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS contribution TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS starting_date TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS ending_date TEXT;

-- Enhance public.applications
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS occupation TEXT DEFAULT 'Student';
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS institute TEXT;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS comment TEXT;

-- Enhance public.work_logs
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'PENDING_REVIEW';
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS admin_feedback TEXT;
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
ALTER TABLE public.work_logs ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES FOR ALL 13 TABLES
-- ==============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landing_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Allow public all users" ON public.users;
  DROP POLICY IF EXISTS "Allow public all courses" ON public.courses;
  DROP POLICY IF EXISTS "Allow public all applications" ON public.applications;
  DROP POLICY IF EXISTS "Allow public all invoices" ON public.invoices;
  DROP POLICY IF EXISTS "Allow public all chat_sessions" ON public.chat_sessions;
  DROP POLICY IF EXISTS "Allow public all chat_messages" ON public.chat_messages;
  DROP POLICY IF EXISTS "Allow public all tasks" ON public.tasks;
  DROP POLICY IF EXISTS "Allow public all attendance" ON public.attendance;
  DROP POLICY IF EXISTS "Allow public all leave_requests" ON public.leave_requests;
  DROP POLICY IF EXISTS "Allow public all work_logs" ON public.work_logs;
  DROP POLICY IF EXISTS "Allow public all notices" ON public.notices;
  DROP POLICY IF EXISTS "Allow public all landing_settings" ON public.landing_settings;
  DROP POLICY IF EXISTS "Allow public all certificates" ON public.certificates;
END $$;

CREATE POLICY "Allow public all users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all courses" ON public.courses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all applications" ON public.applications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all invoices" ON public.invoices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all chat_sessions" ON public.chat_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all chat_messages" ON public.chat_messages FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all tasks" ON public.tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all attendance" ON public.attendance FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all leave_requests" ON public.leave_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all work_logs" ON public.work_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all notices" ON public.notices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all landing_settings" ON public.landing_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all certificates" ON public.certificates FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- 5. REALTIME PUBLICATION SETUP FOR ALL 13 TABLES
-- ==============================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

DO $$
BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.users; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.courses; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.applications; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_sessions; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.leave_requests; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.work_logs; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.notices; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.landing_settings; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.certificates; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;

-- ==============================================================================
-- 6. SEED CORE ACCOUNTS & INITIAL DATA (NON-DESTRUCTIVE ON RE-DEPLOY)
-- ==============================================================================

-- Seed Admin Staff Account only if not already present (preserves Admin profile/PIN edits across deploys)
INSERT INTO public.users (id, name, email, role, department, phone, pin, position, intern_certificate_id, contribution, starting_date, ending_date)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Masruf Rahman', 'admin@bubt.edu.bd', 'ADMIN', 'Executive Management', '+8801935734566', '2026', 'Chief Executive & System Architect', NULL, 'Executive oversight, platform architecture, and institutional academic partnerships.', '2024-01-01', NULL)
ON CONFLICT (id) DO NOTHING;

-- Remove Obsolete Legacy Courses only
DELETE FROM public.courses WHERE code LIKE 'TAFE-%' OR code IN ('GD-05', 'FSD-02', 'IELTS-01', 'AI-03', 'UIUX-04', 'TAFE-NEW-387');

-- Seed Official 13 Academic Programs & Certifications ONLY when missing (preserves Admin price & course edits across deploys)
INSERT INTO public.courses (code, title, category, duration, total_hours, fees, seats, enrolled_count, schedule, instructor, is_active)
VALUES
  ('EXCEL-PBI-01', 'Advanced Excel & Power BI Training Series', 'IT', '12 Hours', '12 Hours', 1800, 30, 14, 'Saturday (10:00 AM - 1:00 PM)', 'Corporate Data Analytics Specialist', true),
  ('COMP-AI-02', 'Computer Skills & AI Essentials', 'IT', '8 Hours', '8 Hours', 1000, 30, 18, 'Saturday (2:00 PM - 5:00 PM)', 'Digital Productivity & AI Trainer', true),
  ('CAREER-03', 'Professional Career Preparation & Mock Interview', 'IT', '8 Hours', '8 Hours', 1000, 30, 16, 'Friday (3:00 PM - 6:00 PM)', 'Senior HR & Talent Acquisition Lead', true),
  ('CONTENT-04', 'Content Creation & Personal Branding', 'CREATIVE', '12 Hours', '12 Hours', 1800, 25, 12, 'Friday (10:00 AM - 1:00 PM)', 'Creative Media & Brand Strategist', true),
  ('ODOO-05', 'Odoo Technical Development Training', 'IT', '10 Hours', '10 Hours', 1000, 25, 11, 'Saturday (6:00 PM - 8:30 PM)', 'Certified Odoo ERP Specialist', true),
  ('MIKROTIK-06', 'Professional MikroTik Network Administration', 'IT', '36 Hours', '36 Hours', 8000, 25, 15, 'Saturday (10:00 AM - 1:00 PM)', 'MTCNA & MTCRE Certified Engineer', true),
  ('IELTS-07', 'Computer-Based IELTS Preparation', 'IELTS', '36 Hours', '36 Hours', 8000, 25, 21, 'Saturday (2:00 PM - 5:00 PM)', 'British Council Certified IELTS Expert', true),
  ('CYBER-08', 'Cyber Defense & Ethical Hacking', 'IT', '40 Hours', '40 Hours', 8000, 20, 17, 'Friday (3:00 PM - 6:00 PM)', 'Offensive Security Certified Lead', true),
  ('DIGITAL-09', 'Digital Marketing & Freelancing', 'CREATIVE', '30 Hours', '30 Hours', 5000, 25, 19, 'Saturday (10:00 AM - 1:00 PM)', 'Digital Growth & Marketplace Strategist', true),
  ('PYTHON-10', 'Data Analytics with Python', 'AI_DATA', '36 Hours', '36 Hours', 8000, 20, 14, 'Saturday (2:00 PM - 5:00 PM)', 'Lead Python & Data Scientist', true),
  ('ITEE-11', 'ITEE Certification Program (Government Funded)', 'GOVT', '48 Hours', '48 Hours', 0, 25, 24, 'Saturday & Sunday (Batch Scheduled)', 'ITEE Level-2 Certified Academic Fellow', true),
  ('ARVR-12', 'AR, VR & XR Development with Unity (Government Funded)', 'GOVT', '48 Hours', '48 Hours', 0, 20, 18, 'Saturday & Sunday (Batch Scheduled)', 'Senior Unity & XR Experience Architect', true),
  ('AIML-13', 'Artificial Intelligence & Machine Learning with Python (Government Funded)', 'GOVT', '48 Hours', '48 Hours', 0, 20, 20, 'Saturday & Sunday (Batch Scheduled)', 'AI Research Scientist & Machine Learning Lead', true)
ON CONFLICT (code) DO NOTHING;

-- Normalize any legacy non-hour duration labels to pure hours (without touching fees or titles)
UPDATE public.courses SET duration = '12 Hours', total_hours = '12 Hours' WHERE code IN ('EXCEL-PBI-01', 'CONTENT-04') AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '8 Hours', total_hours = '8 Hours' WHERE code IN ('COMP-AI-02', 'CAREER-03') AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '10 Hours', total_hours = '10 Hours' WHERE code = 'ODOO-05' AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '36 Hours', total_hours = '36 Hours' WHERE code IN ('MIKROTIK-06', 'IELTS-07', 'PYTHON-10') AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '40 Hours', total_hours = '40 Hours' WHERE code = 'CYBER-08' AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '30 Hours', total_hours = '30 Hours' WHERE code = 'DIGITAL-09' AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');
UPDATE public.courses SET duration = '48 Hours', total_hours = '48 Hours' WHERE code IN ('ITEE-11', 'ARVR-12', 'AIML-13') AND (duration LIKE '%Short-Term%' OR duration LIKE '%Mid-Term%' OR duration LIKE '%Government-Funded%');

-- Seed Initial Notices
INSERT INTO public.notices (id, title, description, content, category, is_active, is_pinned)
VALUES
  ('11111111-aaaa-1111-aaaa-111111111111', 'ভর্তি চলছে: শনিবারের নতুন ব্যাচ সমূহে আসন সীমিত', 'BUBT TAFE ট্রেনিং সেন্টারে IELTS ও প্রফেশনাল কোর্সে ভর্তি চলছে।', 'BUBT TAFE ট্রেনিং সেন্টারে IELTS, Full Stack Web Development ও Python AI কোর্সের নতুন ব্যাচে দ্রুত ভর্তি সম্পন্ন করুন। বিইউবিটি শিক্ষার্থীদের জন্য রয়েছে বিশেষ ১০% ফি ছাড়।', 'ADMISSION', true, true),
  ('22222222-bbbb-2222-bbbb-222222222222', 'ব্রিটিশ কাউন্সিল অফিসিয়াল IELTS মক টেস্ট সেশন', 'ফুল-লেংথ মক টেস্ট ও স্পিকিং অ্যাসেসমেন্ট শনিবার অনুষ্ঠিত হবে।', 'বিইউবিটি তাফে ট্রেনিং সেন্টারে আগামী শনিবার ব্রিটিশ কাউন্সিল অনুমোদিত ফুল-লেংথ মক টেস্ট ও স্পিকিং অ্যাসেসমেন্ট অনুষ্ঠিত হবে।', 'EXAM', true, true)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 7. BATCH INSERT ALL 345 VERIFIED CERTIFICATES (332 Students + 13 Interns)
-- ==============================================================================

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00001', 'Shaikat Hasan Shizan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00002', 'Raisha Zaman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00003', 'Tahmid Kader Tamim', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00004', 'Amit Debnath', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00005', 'Mushfiqur Rahman Pulok', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00006', 'Md Aminul Islam Bhuiyan Amin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00007', 'S.M. Shahjaman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00008', 'Chayon Kumar Datta', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00009', 'Omar Faruk Jihad', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00010', 'Abira Akter Nishi', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00011', 'Emamul Islam Buyan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00012', 'Fatema Tuz Zohra Jase', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00013', 'Mohammad Mahmudur Rahman Khan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00014', 'Abdullah Kaisar Fardin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00015', 'Arman Ahmed Taief', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00016', 'Tasnin Adiba Orny', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00017', 'Md Mehedi Hasan Shaheb', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00018', 'Md.Arafat Shadman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00019', 'Rupa Akter Rahema', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00020', 'Md Rifat Hossen', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00021', 'Aktaruzzaman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00022', 'S.M. Atiqul Alam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00023', 'Kaspia Alam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00024', 'Sabiha Muntaha Jame', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00025', 'Md Shahata Zarab Efti', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00026', 'Romela Alif', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00027', 'Md Rayhan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00028', 'Moriom Khan Mokka', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00029', 'Nur-A-kamrul islam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00030', 'Nahida Sultana Nila', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00031', 'Md. Rahatun Alam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00032', 'Rihan Al Zahin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00033', 'Rohan Rashid', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00034', 'Istiak Ahmed Arnob', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00035', 'Sakib Tanvir Sium', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00036', 'Asif Raihan Rafi', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00037', 'Faiza hassan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00038', 'Provakar Mondal', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00039', 'Md. Sultan Mahmud', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00040', 'Md. Abrarul Islam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00041', 'Md.Sadakatul Bari', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00042', 'Rabeya Boshri Rima', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00043', 'Medha chaki', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00044', 'Nahidul Arafat', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00045', 'Md. Mahmudul Hassan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00046', 'Zayeda Akter Zeenia', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00047', 'Nishat Anjum', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00048', 'Md.Minhazul Aziz Alif', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00049', 'Shanzida Hassan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00050', 'Tahmina Akhter', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00051', 'Mahmuda Jahan Papia', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00052', 'Tahmina Akter', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00053', 'Md. Mahmudul Hassan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', '01 September 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00054', 'Md. Saimuzzaman Samit', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00055', 'MD. Mushfikur Rahaman Chowdhury', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00056', 'SHARIKA KAMAL APORNA', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00057', 'Md Zahid Hasan', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '1st', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00058', 'Nahiyan Bin Hasan', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00059', 'Asia Siddika', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '3rd', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00060', 'Rudro David Gomes', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '3rd', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00061', 'Sadia Islam', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00062', 'Israt jahan Chowdhury samia', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00063', 'Wahida Rahman', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00064', 'Nurunnahar faria', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00065', 'Sumaiya Yasmine', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00066', 'Juairiya Bintay Zafor Urbi', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00067', 'MD.Lotifur Rahman (Arnob)', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '2nd', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00068', 'Indrani sing joti', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00069', 'Ashfia haque', NULL, NULL, 'Digital Marketing', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00070', 'Indraneel Dutta', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '2nd', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00071', 'Bakhtiar Hossain Fahim', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00072', 'Adiba Akter Sara', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00073', 'Safrin Ahmed', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00074', 'Tasin Alam', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00075', 'Al Nahiyan Nahin', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00076', 'Robiul Hasan Sunjid', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00077', 'Mariam Akter Munny', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00078', 'Nazifa Mahamud', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00079', 'Hafsa Begum', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '1st', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00080', 'Jannatul Ferdous', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00081', 'Ariful Islam', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00082', 'Samia Alam Nowshin', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00083', 'Tasmira Akter Liza', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00084', 'Sanjida Ahmed', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00085', 'Akhtaruzzaman', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00086', 'Md. Ibrahim Khalil', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00087', 'Md Yusuf Islam', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00088', 'Ayesha Chowdhury Sroty', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', '3rd', NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00089', 'Jannatul Ferdus', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00090', 'Atif Hasan', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00091', 'Redoy kumar saha', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00092', 'MEHEDI HASAN SHOVON', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'October 20, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00093', 'SAJID RAHMAN ANOY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00094', 'TAHMIDA AKTER ROZA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00095', 'SADIA ISLAM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00096', 'LAILA FARHANA HAQUE', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00097', 'MD. NAZMUL HASAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00098', 'NAUSHEEN SHARMIN RUPALY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00099', 'FAHMIDA NUR FARIHA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00100', 'MUNIA HOSSAIN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00101', 'SIZANUL ISLAM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00102', 'SIMEEN NAWAR', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00103', 'LAISA AKTER ODHORA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00104', 'MD ATIKUR RAHMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00105', 'SABIKUN NAHAR SPONDITA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00106', 'SYEDA SAMIHA HAIDER MIM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00107', 'ARPITA DAS', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00108', 'SM SAJJAD ALAM SHAD [1]', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00109', 'LAMIA AKTER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00110', 'MAIMUNA MAISHA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00111', 'ISRAT ALAM PATA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00112', 'ISRAT JAHAN MIM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00113', 'NOWSHIN TABASSOM SHUCHITA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00114', 'HAFIZA KHATUN ALIF', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00115', 'MD.SHAKIL ALAM SUNY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00116', 'LUBNA JAHAN ANANNA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00117', 'MD ARFAN HOSSEN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00118', 'JUYANA AFRIN TINNI', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00119', 'MD TANBIR AHMED TONOY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00120', 'MEHEDI HASAN AKASH', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00121', 'ISRAT JAHAN FIHA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00122', 'MST. SANZIDA AKTER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00123', 'MD. NAFIS SADIK', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00124', 'ABRAR FAHIM ALVI', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00125', 'MOHAMMAD RIFAT RAHMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00126', 'MD ADIL AHMED', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00127', 'MD JAHID HASAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00128', 'JENIFA FAROQUE MUNIA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00129', 'MST. HIMA KHATUN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00130', 'ANTOR SAHA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00131', 'AISHA AKTER TAMANNA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00132', 'TASFIYA NASRIN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00133', 'MD. SHAKIL AHMED', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00134', 'KHANDAKER MAHMUDUL ISLAM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00135', 'MAHI IBNE HABIB', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00136', 'MD.TAUHIDUL ISLAM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00137', 'NADIA RAHMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00138', 'MD. SALMAN SHEIK', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00139', 'MD. SHAFIN ANAEID MASUM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00140', 'ANIKA NAWAR', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00141', 'SOURAV BISWAS', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00142', 'MD.GOLAM RABBY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00143', 'TAHIRA FERDOUSI PRIANKA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00144', 'NAJIRUL ALAM NASIM', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00145', 'MD.JOHERUL ISLAM JAHID', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00146', 'MST. OSSAIA HOSSAIN AKHI', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00147', 'RUBAIYA BINTE RAFIQUE', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00148', 'FAHMIDA FAHRA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00149', 'MD.AHASANUZAMAN SHUVO', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00150', 'MD.TOUHID ISLAM TUHIN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00151', 'ASHIQUR RAHMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00152', 'NUSRAT JAHAN NAZNEEN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00153', 'TANJILA JAHAN RIKA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00154', 'MD. ISTIAQUE HOSSAIN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00155', 'RAZIA KHAN NABILA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00156', 'FARJANA AKTHER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00157', 'TONNI JANNATUL MOTAHER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00158', 'MOSTOFA MUJED SAZZAD', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00159', 'MD ABU ZUBAER ANSARI', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00160', 'MD. OLIULLAH JAMADER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00161', 'SOURAV DAS', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00162', 'MD. UDAY HOSSAIN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00163', 'ZOAIRIA TASNEEN NOOR TANISHA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00164', 'DIBA AHMED', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00165', 'MAHIN MORSHED', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00166', 'TAKIA MYMUNA SOHANA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00167', 'UMAIA SULTANA', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00168', 'ISRAT JAHAN LILY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00169', 'MOHAMMAD IMTIAZ ZAMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00170', 'MOHAMMAD TANVIR', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00171', 'SADIYA MEHZABEEN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00172', 'NUSRAT JAHAN MOU', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00173', 'MD. TAIJUL ISLAM BAPARY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00174', 'MST. LUBAN MEHEDI BRISTY', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00175', 'SAIMA AKTER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00176', 'PUJA GOLDER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00177', 'Sazid Azad', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00178', 'MD Fazle Tousif Evan', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00179', 'NILA AKTER', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00180', 'MISKATUR RAHMAN', NULL, NULL, 'Excel Workshop', '06 Hours', NULL, NULL, 'BUBT Campus', 'November 18, 2025', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00181', 'MD SHAFIN ANAEID MASUM', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00182', 'ABRAR FAHIM ALVI', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00183', 'Md.Shakhawat Hossen', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00184', 'Syed Mushfiqur Rahman', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00185', 'MD NAYON', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00187', 'SAIMUN ISLAM SIAM', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00188', 'MD. EMON', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00189', 'MD IMRAN HOSEN', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00190', 'SABABA TASNIA ODRI', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00191', 'DEEP GHOSH', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00192', 'MD Prince Mia', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00193', 'HAMIMA RAHMAN TAYEBA', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00194', 'FATEMA-TUZ-JAHURA', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00195', 'THAMEDA AKTER ADIBA', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00196', 'RABBI HOSSAIN SEMANTO', NULL, NULL, 'Advanced Excel for Dashboard Automation', '05 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00197', 'NABILUR RAHAMAN', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00198', 'HIMIKA RAHMAN', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00199', 'TASMIA TAHRIN', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00200', 'Surya Parvin Aohana', NULL, NULL, 'Business Intelligence (Advance Excel & Power-BI)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 10, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00201', 'Mohosinul Islam Anondo', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00202', 'Ibrahim Hossain', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00203', 'Md Azmatul Haque', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00204', 'SHAHARIA MAHAJABIN', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00205', 'Zannatul Ferdus', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00206', 'Eerin Fariha Nova', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00207', 'Jannatul Ferdousi', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00208', 'Sarika Subah Risa', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00209', 'Afra Anika Onkita', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00210', 'Kamrul Hasan Chakib', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00211', 'Pranto Karmoker Ankan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00212', 'Afia Saiara Shoumee', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00213', 'Md. Akhtaruzzaman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00214', 'Mst.Sabikunnaher Roshni', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00215', 'Faria Akther Bristy', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00216', 'Mohammad Saifuddin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00217', 'Shanto Sarker', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00218', 'Kazi Asadullah Roman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00219', 'MD Ratul Hasan Rimon', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00220', 'A. S. M. Mahmudul Hasan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00221', 'Nadim Mahamud Rabbi', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00222', 'Shamsul Arefin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00223', 'MD ASHRAFUL ISLAM POLASH', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00225', 'Jawate Afnan Payel', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00226', 'Halim Akter Sadia', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00227', 'Fayad Abdullah Azad', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00228', 'Md Nayemur Rahman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00229', 'Rabeya Ahmed Mahi', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00230', 'Rokayya Akter Lopa', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00231', 'Azizul Hakim Shufall', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00232', 'Sumaiya Akter Shimu', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00233', 'Susmita Roy Tumpa', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00234', 'Arif Billah', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00235', 'Md Ashikquer Rahman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00236', 'MD Zahid Hasan', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00237', 'Rayain At Tahave', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00238', 'Md.Sabirul Islam', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00239', 'Tanima Zaman Adri', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00240', 'Abdullah Abu Jaid', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00241', 'MD Azijur Rahman', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00242', 'Sabbir Ahamad', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00243', 'Konok Reza', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00186', 'MD.RAHATUN ALAM', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00244', 'Tania Yesmin', NULL, NULL, 'Data Analytics (Python)', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00245', 'Afia Saiara Shoumee', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00246', 'Mst. Khadeza Rahoman Oishi', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00247', 'Niamul Hossain Sarthok', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00248', 'Samia Rahman', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00249', 'Tasmiah Binte Azad', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00250', 'Asif Ruhani', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00251', 'Afrin Akter Shishir', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00252', 'S. M. Shahjaman', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00253', 'Rayhana Akter Hena', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00254', 'Mustafizur Rahman', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00255', 'Md Nurul Azim', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00256', 'Nusrat Jahan', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00257', 'Abu Tauhid Md. Mobin Shuvro', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00258', 'Sayma Binty Hussain', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00259', 'Sadia Afrin', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00260', 'Md Rifat Rahman', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00261', 'Chayon Kumar Datta', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00262', 'Md. Al Ahsan Mominul', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00263', 'Md. Ashikur Rahman', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00264', 'MD Tamzid Omor Bhuiyan', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00265', 'Nafis Aziz', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00266', 'Tasnin Adiba Orny', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00267', 'Anita Binte Azad', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00268', 'MD SAJEEB ISLAM', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00269', 'Refia Mosharraf Dina', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00270', 'Nahidul Arafat', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00271', 'Nur-A-kamrul islam', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00272', 'Md Jakaria Hossain Razin', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00273', 'Naziya Alam', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00274', 'Arifin Alam Setu', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00275', 'Priya rani Chowdhury', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00276', 'Mirza Niaz Morshed', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00277', 'Joydeb Barman Joyonto', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00278', 'Arian Shaqib', NULL, NULL, 'Research Foundations to Quality Publication', '36 Hours', NULL, NULL, 'BUBT Campus', 'April 15, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00279', 'Mehedi Hasan', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00280', 'MD.TAZ RIAN', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00281', 'MD Mahfuz Islam Shafin', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00282', 'Sadia Afrin', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00283', 'Al-Mostakim Ahmed', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00284', 'Md Samiul Islam', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00285', 'Nafisa Sultana', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00286', 'Emu Akter', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00287', 'Samia Rahman', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00288', 'Indraneel Dutta', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00289', 'Fahmida Akter', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00290', 'Atiqa Islam Suhi', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00291', 'Rokibul Hasan Alve', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00292', 'Kamrul Hasan', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00293', 'Shariar Hasan', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00294', 'Mst.Ayesha Siddika Snigdha', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00295', 'Maria akter monika', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00296', 'Abtahi Alam Anonto', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00297', 'MD. Emon', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00298', 'MD Prince Mia', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00299', 'Hasna Akther', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00300', 'Ms Lamyea Akter Tisa', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00301', 'Samia Hossain', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

INSERT INTO public.certificates (
  certificate_id,
  student_name,
  student_email,
  student_phone,
  course_name,
  course_duration,
  starting_date,
  ending_date,
  venue,
  issue_date,
  status,
  position,
  contribution,
  is_intern,
  department,
  issued_by
)
VALUES
  ('TAFE-25-BUBT-00302', 'Selina Asmin Shathi', NULL, NULL, 'Advanced Excel for Business & Data Management', '10 Hours', NULL, NULL, 'BUBT Campus', 'June 12, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00303', 'MD.TAZ RIAN', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00304', 'Al-Mostakim Ahmed', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00305', 'Zawhar Mahmood', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00306', 'Md Samiul Islam', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00307', 'Nafisa Sultana', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00308', 'Safa Marowa Ema', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00309', 'Emu Akter', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00310', 'Atiqa Islam Suhi', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00311', 'Rokibul Hasan Alve', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00312', 'Shariar Hasan', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00313', 'Mst.Ayesha Siddika Snigdha', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00314', 'Maria akter monika', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00315', 'Abtahi Alam Anonto', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00316', 'Ms Lamyea Akter Tisa', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00317', 'Samia Hossain', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00318', 'Shafaet Shahriar Shawon', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00319', 'Nazifa Tasnim', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00320', 'Francis Xavier Bhabuk', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00321', 'MD Imam Hasan Nahid', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00322', 'Tonu Roy', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00323', 'Istiak Hossain Efty', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00324', 'Pauri Chakma', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00325', 'Musfiqur Rahman', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00326', 'Hanin Hanif', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00327', 'MD. Kaif Chowdhury', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00328', 'Zohana Saklain Khadija', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00329', 'MD. Asaduzzaman Ahad', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00330', 'Tahsina Tabassum Mayesha', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00331', 'Indraneel Dutta', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00332', 'Samia Rahman', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-25-BUBT-00333', 'Rakibul Islam Asif', NULL, NULL, 'Advance Excel for Data Analysis & Professional Reporting', '10 Hours', NULL, NULL, 'BUBT Campus', 'July 23, 2026', 'VERIFIED', NULL, NULL, false, NULL, 'BUBT TAFE Administration'),
  ('TAFE-BUBT-CERT-2026-0001', 'Nila Akter', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Marketing Executive', 'Spearheaded BUBT TAFE campaign promotions, student counseling, admission outreach drives, and brand awareness across campus channels.', true, 'Marketing & Communications', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0002', 'MD.Lotifur Rahman (Arnob)', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Marketing Executive', 'Managed strategic digital marketing, social media student engagement, and cross-departmental campaign coordination for technical training programs.', true, 'Marketing & Communications', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0003', 'Sayed Shamsul Haque', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Videographer', 'Directed and filmed high-quality promotional video content, seminar documentaries, audiovisual assets, and student spotlight interviews for BUBT TAFE.', true, 'Media & Video Production', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0004', 'Rakibul Islam Asif', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Network Associate & Training Intern', 'Maintained computer lab networking infrastructure, supported specialized IT training sessions, and provided dedicated technical troubleshooting for students.', true, 'IT & Lab Operations', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0005', 'Resalat', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Media Presenter', 'Served as official program anchor and media host, presenting training webinars, course orientation sessions, and public communications.', true, 'Media & Public Communications', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0006', 'Chayan Devnath Mishu', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Sales Executive', 'Delivered exemplary student enrollment conversions, batch admissions counseling, tele-counseling support, and student satisfaction follow-ups.', true, 'Admissions & Course Sales', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0007', 'Ahnaf Sharia', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Marketing & Media Executive', 'Formulated integrated marketing and social media campaigns, designed visual digital collateral, and expanded student outreach across university faculties.', true, 'Marketing & Creative Media', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0008', 'Md. Al-Amin Rifat', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Marketing & Media Executive', 'Coordinated digital media operations, student counseling drives, and multi-channel promotional publications for specialized career courses.', true, 'Marketing & Creative Media', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0009', 'Zinnath Zafor Hiya', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Media Presenter', 'Anchored TAFE promotional video showcases, hosted orientation ceremonies, and articulated academic offerings to prospective students.', true, 'Media & Public Communications', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0010', 'Sadia Tahsin', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Marketing & Media Executive', 'Managed creative campaign ideation, student relations management, and digital brand presence for BUBT TAFE professional batches.', true, 'Marketing & Creative Media', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0011', 'Soraiya Islam', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Sales Executive', 'Spearheaded candidate onboarding, course consultation desks, and targeted admissions engagement with commendable performance.', true, 'Admissions & Course Sales', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0012', 'Shovon Saha', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Public Relations Executive', 'Strengthened institutional public relations, campus liaison, stakeholder communications, and executive coordination for BUBT TAFE.', true, 'Public Relations & Liaison', 'Executive Management & Academic Directorate, BUBT TAFE'),
  ('TAFE-BUBT-CERT-2026-0013', 'Arpita Das Richi', NULL, NULL, 'BUBT TAFE Executive Internship & Professional Training Program', 'September 2025 - February 2026 (6 Months)', 'September 2025', 'February 2026', 'BUBT Campus, Dhaka', '21 April 2026', 'VERIFIED', 'Public Relations Executive', 'Coordinated public relations outreach, student community engagement, press announcements, and academic collaboration programs.', true, 'Public Relations & Liaison', 'Executive Management & Academic Directorate, BUBT TAFE')
ON CONFLICT (certificate_id) DO UPDATE SET
  student_name = EXCLUDED.student_name,
  course_name = EXCLUDED.course_name,
  course_duration = EXCLUDED.course_duration,
  issue_date = EXCLUDED.issue_date,
  status = EXCLUDED.status,
  position = EXCLUDED.position,
  contribution = EXCLUDED.contribution,
  is_intern = EXCLUDED.is_intern,
  department = EXCLUDED.department,
  starting_date = EXCLUDED.starting_date,
  ending_date = EXCLUDED.ending_date;

-- ==============================================================================
-- 7. CD-IELTS MOCK TEST PORTAL TABLES (CANDIDATES & ATTEMPTS)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.ielts_candidates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  university TEXT NOT NULL DEFAULT 'BUBT',
  address TEXT,
  target_band NUMERIC(3,1) DEFAULT 7.5,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.ielts_attempts (
  id TEXT PRIMARY KEY,
  candidate_id TEXT NOT NULL,
  test_id TEXT NOT NULL,
  test_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  overall_band_score NUMERIC(3,1) DEFAULT 0.0,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  data JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ielts_attempts_candidate_id ON public.ielts_attempts(candidate_id);

-- ==============================================================================
-- 8. WEBSITE VISITOR ANALYTICS TABLE
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.site_visits (
  id BIGSERIAL PRIMARY KEY,
  path TEXT NOT NULL,
  session_id TEXT NOT NULL,
  is_ielts BOOLEAN NOT NULL DEFAULT FALSE,
  referrer TEXT,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_visits_visited_at ON public.site_visits (visited_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_visits_session_path ON public.site_visits (session_id, path, visited_at DESC);
