"use client";

import React, { useState, useEffect } from "react";
import { TaskPriority, User } from "../lib/types";
import { crmStore } from "../lib/store";
import { X, CheckSquare, CheckCircle2 } from "lucide-react";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultInternId?: string;
}

export default function TaskModal({ isOpen, onClose, defaultInternId }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [category, setCategory] = useState("IT & Lab Support");
  const [priority, setPriority] = useState<TaskPriority>("HIGH");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0]
  );

  const interns = crmStore.users.filter((u) => u.role === "INTERN");

  useEffect(() => {
    if (isOpen) {
      if (defaultInternId && interns.some((i) => i.id === defaultInternId)) {
        setAssignedToId(defaultInternId);
      } else if (interns.length > 0) {
        if (!assignedToId || !interns.some((i) => i.id === assignedToId)) {
          setAssignedToId(interns[0].id);
        }
      }
    }
  }, [isOpen, defaultInternId, interns]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetIntern = interns.find((u) => u.id === assignedToId) || interns[0];
    const effectiveAssignedId = targetIntern ? targetIntern.id : assignedToId;
    const effectiveAssignedName = targetIntern ? targetIntern.name : "Intern";

    crmStore.addTask({
      title,
      description,
      assignedToId: effectiveAssignedId,
      assignedToName: effectiveAssignedName,
      category,
      priority,
      dueDate,
    });

    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-bubt-navy to-bubt-blue text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <CheckSquare className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">Assign Task to Intern</h3>
              <p className="text-xs text-blue-100 font-medium">BUBT TAFE Operations Workflow</p>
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Task Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Test Audio Headsets in Lab 402 for IELTS Mock"
              className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Assign To Intern *</label>
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              >
                {interns.length === 0 ? (
                  <option value="">No registered interns found</option>
                ) : (
                  interns.map((intern) => (
                    <option key={intern.id} value={intern.id}>
                      {intern.name} ({intern.department || "General"})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              >
                <option value="IT & Lab Support">IT & Lab Support</option>
                <option value="Admissions & Front Desk">Admissions & Front Desk</option>
                <option value="Creative Design & Media">Creative Design & Media</option>
                <option value="Counseling & Call Follow-up">Counseling & Call Follow-up</option>
                <option value="Admin & Training Center Operations">Admin & Training Center Operations</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Priority *</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent (Immediate Action)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Due Deadline *</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Task Instructions & Details *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe steps, deliverables, or checklist items..."
              className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl p-3 focus:ring-2 focus:ring-bubt-blue"
            />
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
              <span>Assign Task</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
