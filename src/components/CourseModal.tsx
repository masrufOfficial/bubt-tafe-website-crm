"use client";

import React, { useState, useEffect } from "react";
import { Course, CourseCategory } from "../lib/types";
import { crmStore, normalizeCourseHours } from "../lib/store";
import { X, BookOpen, Plus, Trash2, CheckCircle2 } from "lucide-react";

interface CourseModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CourseModal({ course, isOpen, onClose }: CourseModalProps) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CourseCategory>("IT");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [totalHours, setTotalHours] = useState("");
  const [fees, setFees] = useState<number>(10000);
  const [discountFee, setDiscountFee] = useState<number>(9000);
  const [schedule, setSchedule] = useState("");
  const [seats, setSeats] = useState<number>(25);
  const [trainerName, setTrainerName] = useState("");
  const [syllabus, setSyllabus] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState("");

  useEffect(() => {
    if (course) {
      const pureHours = normalizeCourseHours(course.duration, course.totalHours, course.code);
      setCode(course.code);
      setTitle(course.title);
      setCategory(course.category);
      setDescription(course.description);
      setDuration(pureHours);
      setTotalHours(pureHours);
      setFees(course.fees);
      setDiscountFee(course.discountFee || course.fees);
      setSchedule(course.schedule);
      setSeats(course.seats);
      setTrainerName(course.trainerName || "");
      setSyllabus(course.syllabus || []);
    } else {
      setCode("COURSE-" + Math.floor(100 + Math.random() * 900));
      setTitle("");
      setCategory("IT");
      setDescription("");
      setDuration("12 Hours");
      setTotalHours("12 Hours");
      setFees(10000);
      setDiscountFee(9000);
      setSchedule("Saturday (10:00 AM - 1:00 PM)");
      setSeats(25);
      setTrainerName("");
      setSyllabus(["Module 1: Fundamentals", "Module 2: Applied Skills", "Module 3: Final Project"]);
    }
  }, [course, isOpen]);

  if (!isOpen) return null;

  const handleAddTopic = () => {
    if (newTopic.trim()) {
      setSyllabus([...syllabus, newTopic.trim()]);
      setNewTopic("");
    }
  };

  const handleRemoveTopic = (index: number) => {
    setSyllabus(syllabus.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pureHours = normalizeCourseHours(duration, totalHours, code);

    if (course) {
      crmStore.updateCourse(course.id, {
        code,
        title,
        category,
        description,
        duration: pureHours,
        totalHours: pureHours,
        fees,
        discountFee,
        schedule,
        seats,
        trainerName,
        syllabus,
      });
    } else {
      crmStore.addCourse({
        code,
        title,
        category,
        description,
        duration: pureHours,
        totalHours: pureHours,
        fees,
        discountFee,
        schedule,
        seats,
        isActive: true,
        trainerName,
        syllabus,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-bubt-navy to-bubt-blue text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <BookOpen className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">
                {course ? "Edit Course Details" : "Create New Vocational Course"}
              </h3>
              <p className="text-xs text-blue-100 font-medium">BUBT TAFE Academic Curriculum Hub</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-mono font-bold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. IELTS Speaking & Preparation"
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CourseCategory)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              >
                <option value="IT">IT & Software Engineering</option>
                <option value="IELTS">IELTS & Language Training Center</option>
                <option value="CREATIVE">Creative Graphic & UI/UX</option>
                <option value="AI_DATA">AI & Data Science</option>
                <option value="GOVT">Govt / Freelancing Program</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Lead Instructor / Trainer</label>
              <input
                type="text"
                value={trainerName}
                onChange={(e) => setTrainerName(e.target.value)}
                placeholder="e.g. Dr. Rafiqul Islam"
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description & Target Outcomes *</label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a comprehensive summary of the course..."
              className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl p-3 focus:ring-2 focus:ring-bubt-blue"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Standard Fee (BDT) *</label>
              <input
                type="number"
                required
                min="0"
                value={fees}
                onChange={(e) => setFees(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Offer Fee (BDT)</label>
              <input
                type="number"
                min="0"
                value={discountFee}
                onChange={(e) => setDiscountFee(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 text-emerald-600 text-xs font-bold rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration (Hours)</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setTotalHours(e.target.value);
                }}
                placeholder="e.g. 12 Hours"
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Batch Seats</label>
              <input
                type="number"
                min="5"
                max="100"
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Class Schedule & Timings *</label>
            <input
              type="text"
              required
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g. Saturday (10:00 AM - 1:00 PM)"
              className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2"
            />
          </div>

          {/* Syllabus Topics */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Syllabus Highlights</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTopic();
                  }
                }}
                placeholder="Add module or topic..."
                className="flex-1 bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3 py-1.5"
              />
              <button
                type="button"
                onClick={handleAddTopic}
                className="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {syllabus.map((topic, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <span className="text-slate-700 font-medium">
                    {i + 1}. {topic}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTopic(i)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold shadow transition-all flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{course ? "Save Changes" : "Create Course"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
