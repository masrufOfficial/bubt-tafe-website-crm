"use client";

import React, { useState } from "react";
import { LeaveRequest, LeaveType } from "../lib/types";
import { crmStore } from "../lib/store";
import { X, Calendar, CheckCircle2, XCircle } from "lucide-react";

interface LeaveModalProps {
  mode: "APPLY" | "REVIEW";
  leaveRequest?: LeaveRequest | null;
  internId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeaveModal({
  mode,
  leaveRequest,
  internId,
  isOpen,
  onClose,
}: LeaveModalProps) {
  const [leaveType, setLeaveType] = useState<LeaveType>("ACADEMIC");
  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0]
  );
  const [reason, setReason] = useState("");
  const [adminRemark, setAdminRemark] = useState("");

  if (!isOpen) return null;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const intern = crmStore.users.find((u) => u.id === (internId || "intern-1"));
    if (!intern) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    crmStore.applyLeave({
      internId: intern.id,
      internName: intern.name,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
    });

    onClose();
  };

  const handleAdminDecision = (status: "APPROVED" | "REJECTED") => {
    if (leaveRequest) {
      crmStore.updateLeaveStatus(leaveRequest.id, status, adminRemark || (status === "APPROVED" ? "Approved by Admin" : "Declined due to center operational requirements."));
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-bubt-navy to-bubt-blue text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <Calendar className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">
                {mode === "APPLY" ? "Apply for Leave" : "Review Leave Request"}
              </h3>
              <p className="text-xs text-blue-100 font-medium">BUBT TAFE Staff & Intern Records</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === "APPLY" ? (
          <form onSubmit={handleApply} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Leave Type *</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-semibold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              >
                <option value="ACADEMIC">Academic / Exam / University Classes</option>
                <option value="SICK">Medical / Sick Leave</option>
                <option value="CASUAL">Personal / Casual Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">From Date *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">To Date *</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason & Handover Plan *</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain reason and mention who is covering tasks during your absence..."
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl p-3 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-bubt-navy hover:bg-blue-900 text-white text-xs font-bold shadow flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Submit Leave Application</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-4">
            {leaveRequest && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>Applicant: {leaveRequest.internName}</span>
                  <span className="text-bubt-blue">{leaveRequest.leaveType} LEAVE</span>
                </div>
                <div className="text-slate-600">
                  <strong>Dates: </strong> {leaveRequest.startDate} to {leaveRequest.endDate} ({leaveRequest.totalDays} Days)
                </div>
                <div className="text-slate-600">
                  <strong>Reason: </strong> {leaveRequest.reason}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admin Remark / Feedback</label>
              <input
                type="text"
                value={adminRemark}
                onChange={(e) => setAdminRemark(e.target.value)}
                placeholder="e.g. Approved. Please ensure IT lab handover to Nusrat."
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleAdminDecision("REJECTED")}
                className="px-4 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-xs font-bold flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>Decline Request</span>
              </button>

              <button
                type="button"
                onClick={() => handleAdminDecision("APPROVED")}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Leave</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
