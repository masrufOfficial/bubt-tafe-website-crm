"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import { crmStore } from "../../lib/store";
import { Course, StudentApplication } from "../../lib/types";
import { formatBDT } from "../../lib/utils";
import {
  GraduationCap,
  ClipboardList,
  CheckCircle2,
  BookOpen,
  Clock,
  Calendar,
  Sparkles,
  PhoneCall,
  User,
  Mail,
  Building,
  ArrowRight,
  ShieldCheck,
  Share2,
  Copy,
  Check,
  MessageCircle,
  Briefcase,
  School,
  IdCard,
  MessageSquare,
  Search,
} from "lucide-react";

function ApplyFormContent() {
  const searchParams = useSearchParams();
  const initialCourseParam = searchParams.get("course");

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");

  // Requested Form Fields:
  // 1. Name
  // 2. Mobile (WhatsApp)
  // 3. Email
  // 4. Occupation [Student or other options]
  // 5. Institute
  // 6. BUBT ID [If any]
  // 7. Comment
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [occupation, setOccupation] = useState("Student");
  const [customOccupation, setCustomOccupation] = useState("");
  const [institute, setInstitute] = useState("");
  const [bubtStudentId, setBubtStudentId] = useState("");
  const [comment, setComment] = useState("");
  const [preferredBatch, setPreferredBatch] = useState("");

  // Submitted application result
  const [submittedApp, setSubmittedApp] = useState<StudentApplication | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCourses(crmStore.courses);
    if (crmStore.courses.length > 0) {
      if (initialCourseParam) {
        const found = crmStore.courses.find(
          (c) => c.id === initialCourseParam || c.code === initialCourseParam
        );
        if (found) {
          setSelectedCourseId(found.id);
          setPreferredBatch(found.schedule);
        } else {
          setSelectedCourseId(crmStore.courses[0].id);
          setPreferredBatch(crmStore.courses[0].schedule);
        }
      } else {
        setSelectedCourseId(crmStore.courses[0].id);
        setPreferredBatch(crmStore.courses[0].schedule);
      }
    }

    const unsub = crmStore.subscribe(() => {
      setCourses(crmStore.courses);
    });

    return () => {
      unsub();
    };
  }, [initialCourseParam]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const shareUrl = selectedCourse
        ? `${window.location.origin}/apply?course=${encodeURIComponent(selectedCourse.id)}`
        : window.location.href;

      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window !== "undefined" && selectedCourse) {
      const shareUrl = `${window.location.origin}/apply?course=${encodeURIComponent(selectedCourse.id)}`;
      const text = `BUBT TAFE-এর ${selectedCourse.title} কোর্সের অফিসিয়াল ভর্তি ফর্ম: ${shareUrl}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    setIsSubmitting(true);

    try {
      const finalOccupation = occupation === "Other" && customOccupation.trim() ? customOccupation.trim() : occupation;

      const newApp = crmStore.addApplication({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        occupation: finalOccupation,
        institute: institute.trim(),
        bubtStudentId: bubtStudentId.trim() || undefined,
        comment: comment.trim() || undefined,
        courseId: selectedCourse.id,
        courseName: selectedCourse.title,
        courseFee: selectedCourse.fees,
        preferredBatch: preferredBatch || selectedCourse.schedule,
        notes: comment.trim() ? comment.trim() : (bubtStudentId.trim() ? `BUBT ID: ${bubtStudentId.trim()}` : undefined),
      });

      setSubmittedApp(newApp);

      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {}
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedApp(null);
    setFullName("");
    setPhone("");
    setEmail("");
    setOccupation("Student");
    setCustomOccupation("");
    setInstitute("");
    setBubtStudentId("");
    setComment("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      {/* Header with official emblem */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3 group">
              <img
                src="/logo.png"
                alt="BUBT TAFE Logo"
                className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="font-black text-lg text-bubt-navy tracking-tight leading-none">
                  BUBT TAFE
                </span>
                <span className="text-[10px] text-slate-500 font-medium font-bangla">
                  টেকনিক্যাল অ্যান্ড ফার্দার এডুকেশন ট্রেনিং সেন্টার
                </span>
              </div>
            </Link>

            {/* Navigation & Share Tools */}
            <div className="flex items-center space-x-2">
              <Link
                href="/verify"
                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center gap-1.5 border border-emerald-200 font-bangla"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">সার্টিফিকেট ভেরিফাই</span>
                <span className="sm:hidden">ভেরিফাই</span>
              </Link>

              <button
                onClick={handleCopyLink}
                className="hidden md:flex px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors items-center gap-1.5 border border-slate-200 font-bangla"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                    <span>লিংক কপি</span>
                  </>
                )}
              </button>

              <button
                onClick={handleWhatsAppShare}
                className="hidden sm:flex px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors items-center gap-1.5 border border-emerald-200 font-bangla"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Form */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2 font-bangla">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-bubt-navy text-xs font-bold">
            <ClipboardList className="w-3.5 h-3.5 text-bubt-blue" />
            <span>সরাসরি কোর্স ভর্তি ফরম — BUBT TAFE</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            প্রফেশনাল কোর্স এডমিশন অ্যাপ্লিকেশন
          </h1>

          <p className="text-xs text-slate-600">
            আপনার সঠিক তথ্য দিয়ে ফরমটি পূরণ করুন। BUBT শিক্ষার্থীদের জন্য ১০% ফি ছাড় প্রযোজ্য।
          </p>
        </div>

        {/* Success View */}
        {submittedApp ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-emerald-500 shadow-xl max-w-2xl mx-auto text-center space-y-6 animate-in zoom-in-95 font-bangla">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                ভর্তির আবেদন সফলভাবে গ্রহণ করা হয়েছে
              </span>
              <h2 className="text-2xl font-black text-slate-900">অভিনন্দন! আবেদন সম্পন্ন হয়েছে</h2>
              <p className="text-xs text-slate-500">
                আপনার আবেদনটি BUBT TAFE এডমিশন ও একাউন্টস শাখায় সংরক্ষিত হয়েছে। দ্রুত আপনার সাথে যোগাযোগ করা হবে।
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-2.5 text-xs font-bangla">
              <div className="flex justify-between border-b border-slate-200 pb-2 font-bold">
                <span className="text-slate-500">আবেদন নম্বর:</span>
                <span className="font-mono text-bubt-navy text-sm font-sans font-black">{submittedApp.applicationNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">শিক্ষার্থীর নাম:</span>
                <span className="font-bold text-slate-900">{submittedApp.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">মোবাইল (WhatsApp):</span>
                <span className="font-bold text-emerald-700 font-sans">{submittedApp.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ইমেইল:</span>
                <span className="font-medium text-slate-800 font-sans">{submittedApp.email}</span>
              </div>
              {submittedApp.occupation && (
                <div className="flex justify-between">
                  <span className="text-slate-500">পেশা (Occupation):</span>
                  <span className="font-bold text-slate-800">{submittedApp.occupation}</span>
                </div>
              )}
              {submittedApp.institute && (
                <div className="flex justify-between">
                  <span className="text-slate-500">প্রতিষ্ঠান (Institute):</span>
                  <span className="font-bold text-slate-800">{submittedApp.institute}</span>
                </div>
              )}
              {submittedApp.bubtStudentId && (
                <div className="flex justify-between bg-blue-50/70 p-1.5 rounded-lg">
                  <span className="text-blue-800 font-bold">BUBT Student ID:</span>
                  <span className="font-mono font-bold text-bubt-navy font-sans">{submittedApp.bubtStudentId}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">নির্বাচিত কোর্স:</span>
                <span className="font-bold text-slate-900">{submittedApp.courseName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ক্লাসের সময়সূচি:</span>
                <span className="font-bold text-slate-900">{submittedApp.preferredBatch}</span>
              </div>
              {submittedApp.comment && (
                <div className="border-t border-slate-200 pt-2">
                  <span className="text-slate-500 block mb-0.5">মন্তব্য / নোট:</span>
                  <span className="text-slate-700 italic bg-white p-2 rounded-lg border border-slate-100 block">
                    {submittedApp.comment}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span className="text-slate-500">কোর্স ফি:</span>
                <span className="font-black text-bubt-navy text-sm font-sans">
                  {submittedApp.courseFee === 0 ? "বিনামূল্যে (Govt. Funded)" : formatBDT(submittedApp.courseFee)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 font-bangla">
              <button
                onClick={handleResetForm}
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
              >
                আরেকটি ফরম পূরণ করুন
              </button>

              <Link
                href="/verify"
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow"
              >
                সার্টিফিকেট ভেরিফিকেশন পোর্টাল
              </Link>

              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-2.5 bg-bubt-navy hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow"
              >
                হোম পেইজ
              </Link>
            </div>
          </div>
        ) : (
          /* Form & Course Details */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-bangla">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
            >
              {/* Course Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-bubt-blue" />
                  <span>কোর্স প্রোগ্রাম নির্বাচন করুন *</span>
                </label>
                <select
                  required
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    const sel = courses.find((c) => c.id === e.target.value);
                    if (sel) setPreferredBatch(sel.schedule);
                  }}
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      [{course.code}] {course.title} — {course.fees === 0 ? "ফ্রি / সরকারি অনুদান" : formatBDT(course.fees)}
                    </option>
                  ))}
                </select>
              </div>

              {/* 1. Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>১. শিক্ষার্থীর পূর্ণ নাম (Name) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="যেমন: মোঃ সামিউল করিম / Md. Samiul Karim"
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* 2. Mobile (WhatsApp) & 3. Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                    <span>২. মোবাইল (WhatsApp) *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-emerald-500 font-sans"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">WhatsApp যোগাযোগ নম্বর</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span>৩. ইমেইল (Email) *</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-sans"
                  />
                </div>
              </div>

              {/* 4. Occupation [Student or other options] */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  <span>৪. পেশা (Occupation) *</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "Student", label: "Student (শিক্ষার্থী)" },
                    { id: "Job Holder", label: "Job Holder / চাকুরীজীবী" },
                    { id: "Entrepreneur", label: "Business / উদ্যোক্তা" },
                    { id: "Freelancer", label: "Freelancer / ফ্রিল্যান্সার" },
                    { id: "Job Seeker", label: "Job Seeker (চাকরিপ্রার্থী)" },
                    { id: "Other", label: "অন্যান্য (Other)" },
                  ].map((occ) => (
                    <label
                      key={occ.id}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        occupation === occ.id
                          ? "border-bubt-navy bg-blue-50/60 font-bold text-bubt-navy"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="occupationRadio"
                        value={occ.id}
                        checked={occupation === occ.id}
                        onChange={() => setOccupation(occ.id)}
                        className="text-bubt-navy"
                      />
                      <span className="text-[11px]">{occ.label}</span>
                    </label>
                  ))}
                </div>

                {occupation === "Other" && (
                  <div className="pt-1">
                    <input
                      type="text"
                      value={customOccupation}
                      onChange={(e) => setCustomOccupation(e.target.value)}
                      placeholder="আপনার পেশা নির্দিষ্ট করে লিখুন (যেমন: Teacher, Designer...)"
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3 py-2 font-bangla"
                    />
                  </div>
                )}
              </div>

              {/* 5. Institute */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <School className="w-3.5 h-3.5 text-slate-500" />
                  <span>৫. শিক্ষা প্রতিষ্ঠান / কর্মস্থল (Institute) *</span>
                </label>
                <input
                  type="text"
                  required
                  value={institute}
                  onChange={(e) => setInstitute(e.target.value)}
                  placeholder="যেমন: BUBT, ঢাকা বিশ্ববিদ্যালয়, অথবা আপনার প্রতিষ্ঠান/কলেজের নাম"
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* 6. BUBT ID [If any] */}
              <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-1.5">
                <label className="block text-xs font-bold text-bubt-navy flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <IdCard className="w-3.5 h-3.5 text-bubt-blue" />
                    <span>৬. BUBT Student ID [যদি থাকে]</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    ১০% ফি ছাড়
                  </span>
                </label>
                <input
                  type="text"
                  value={bubtStudentId}
                  onChange={(e) => setBubtStudentId(e.target.value)}
                  placeholder="যদি BUBT-র শিক্ষার্থী হন, আইডি লিখুন (যেমন: 21225103045)"
                  className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-mono font-bold rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-bubt-blue font-sans"
                />
                <p className="text-[11px] text-slate-500">
                  * সাধারণ শিক্ষার্থী বা বাইরের শিক্ষার্থীদের জন্য এটি প্রযোজ্য নয় (ফাঁকা রাখুন)।
                </p>
              </div>

              {/* 7. Comment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                  <span>৭. মন্তব্য বা বিশেষ প্রশ্ন (Comment) [ঐচ্ছিক]</span>
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="কোর্সের সময়সূচি, স্কলারশিপ বা কোনো বিশেষ অনুরোধ থাকলে এখানে লিখুন..."
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-bubt-blue font-bangla"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2 font-bangla">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-2xl bg-bubt-navy hover:bg-blue-900 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>ভর্তির আবেদন নিশ্চিত করুন</span>
                </button>
              </div>
            </form>

            {/* Course Information Box */}
            {selectedCourse && (
              <div className="lg:col-span-5 space-y-4 font-bangla">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-sans">
                        {selectedCourse.code}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase bg-blue-50 text-bubt-blue px-2 py-0.5 rounded font-sans">
                        {selectedCourse.category}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {selectedCourse.title}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {selectedCourse.description}
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">সময়সূচি:</span>
                      <span className="font-bold text-slate-800">{selectedCourse.schedule}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">কোর্স ব্যাপ্তি:</span>
                      <span className="font-bold text-slate-800">
                        {selectedCourse.duration} ({selectedCourse.totalHours})
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-bubt-navy text-white rounded-2xl space-y-0.5">
                    <div className="text-[10px] uppercase font-bold text-blue-200">মোট কোর্স ফি</div>
                    <div className="text-2xl font-black text-amber-300 font-sans">
                      {selectedCourse.fees === 0 ? "ফ্রি (Govt. Funded)" : formatBDT(selectedCourse.fees)}
                    </div>
                  </div>

                  {selectedCourse.syllabus && selectedCourse.syllabus.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        সিলেবাসের মূল বিষয়সমূহ:
                      </h4>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {selectedCourse.syllabus.map((topic, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-bubt-blue font-bold">•</span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Verification Banner Link */}
                  <div className="pt-3 border-t border-slate-100">
                    <Link
                      href="/verify"
                      className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <div>
                          <div className="text-xs font-bold text-emerald-950">
                            সার্টিফিকেট যাচাইকরণ ব্যবস্থা
                          </div>
                          <div className="text-[10px] text-emerald-700">
                            অফিসিয়াল সার্টিফিকেট ভেরিফাই করুন
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 font-bangla">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
          <div>
            <strong>BUBT TAFE ট্রেনিং সেন্টার</strong> — মিরপুর-২, ঢাকা-১২১৬ | ফোন: +8801935734566
          </div>
          <div className="flex items-center gap-4">
            <Link href="/verify" className="text-emerald-700 hover:underline font-bold">
              সার্টিফিকেট ভেরিফিকেশন
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function StudentEnrollmentKioskPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bangla">BUBT TAFE ফরম লোড হচ্ছে...</div>}>
      <ApplyFormContent />
    </Suspense>
  );
}
