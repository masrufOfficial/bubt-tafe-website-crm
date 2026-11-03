"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { StudentApplication, PaymentMethod, Invoice } from "../lib/types";
import { crmStore } from "../lib/store";
import { generateInvoicePDF } from "../lib/pdfGenerator";
import { formatBDT } from "../lib/utils";
import {
  X,
  CheckCircle2,
  FileDown,
  Mail,
  Receipt,
  CreditCard,
  Building,
  Banknote,
  DollarSign,
  AlertCircle,
} from "lucide-react";

interface InvoiceModalProps {
  application: StudentApplication | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (invoice: Invoice) => void;
}

export default function InvoiceModal({
  application,
  isOpen,
  onClose,
  onSuccess,
}: InvoiceModalProps) {
  const [discount, setDiscount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("BKASH");
  const [transactionId, setTransactionId] = useState<string>("");
  const [issuedBy, setIssuedBy] = useState<string>("BUBT TAFE Admissions & Accounts");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (application) {
      // If BUBT student, offer automatic 10% discount default
      const defaultDiscount = application.bubtStudentId ? Math.round(application.courseFee * 0.1) : 0;
      const initialNet = application.courseFee - defaultDiscount;
      setDiscount(defaultDiscount);
      setPaidAmount(initialNet); // Default full payment
      setTransactionId(paymentMethod === "BKASH" ? "BK" + Math.floor(100000000 + Math.random() * 900000000) : "");
      setError(null);
    }
  }, [application]);

  if (!isOpen || !application) return null;

  const totalFee = application.courseFee;
  const netPayable = Math.max(0, totalFee - discount);
  const dueAmount = Math.max(0, netPayable - paidAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paidAmount < 0) {
      setError("Paid amount cannot be negative");
      return;
    }
    if (paidAmount > netPayable) {
      setError("Paid amount cannot exceed net payable amount");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const invoice = crmStore.createInvoiceAndAdmit(application.id, {
        discount,
        paidAmount,
        paymentMethod,
        transactionId: transactionId.trim() || undefined,
        issuedBy,
      });

      if (invoice) {
        // Fire celebration confetti
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}

        // Trigger PDF Download
        generateInvoicePDF(invoice, application);

        onSuccess(invoice);
        onClose();
      } else {
        setError("Failed to create invoice. Please try again.");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-bubt-navy to-bubt-blue text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <Receipt className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">Confirm Admission & Generate Invoice</h3>
              <p className="text-xs text-blue-100 font-medium">BUBT TAFE Money Receipt Dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Student & Course Summary Card */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Candidate</span>
                <h4 className="font-extrabold text-sm text-slate-900">{application.fullName}</h4>
              </div>
              <div className="text-right">
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Application No</span>
                <div className="font-mono text-xs font-bold text-bubt-navy">{application.applicationNo}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-700">Course: </span>
                {application.courseName}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Batch Timing: </span>
                {application.preferredBatch}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Phone: </span>
                {application.phone}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Email: </span>
                {application.email}
              </div>
              {application.bubtStudentId && (
                <div className="col-span-full bg-blue-50 border border-blue-200 text-blue-800 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center justify-between">
                  <span>BUBT Student ID: {application.bubtStudentId}</span>
                  <span className="text-[11px] bg-blue-600 text-white px-2 py-0.5 rounded-full">10% Student Waiver Eligible</span>
                </div>
              )}
            </div>
          </div>

          {/* Financial Calculation Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Course Fee (BDT)</label>
              <div className="relative">
                <input
                  type="number"
                  value={totalFee}
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold rounded-xl px-3.5 py-2 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Discount / Waiver (BDT)
              </label>
              <input
                type="number"
                min="0"
                max={totalFee}
                value={discount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDiscount(val);
                  setPaidAmount(Math.max(0, totalFee - val));
                }}
                className="w-full bg-white border border-slate-300 text-slate-900 text-sm font-bold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue focus:border-bubt-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Net Payable Amount (BDT)
              </label>
              <input
                type="text"
                value={formatBDT(netPayable)}
                disabled
                className="w-full bg-blue-50/50 border border-blue-200 text-bubt-navy text-sm font-extrabold rounded-xl px-3.5 py-2 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Amount Received / Paid (BDT) *
              </label>
              <input
                type="number"
                min="0"
                max={netPayable}
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 text-emerald-600 text-sm font-bold rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Payment Method *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "BKASH", name: "bKash", icon: DollarSign, color: "hover:border-pink-500 peer-checked:border-pink-600 peer-checked:bg-pink-50" },
                { id: "NAGAD", name: "Nagad", icon: DollarSign, color: "hover:border-orange-500 peer-checked:border-orange-600 peer-checked:bg-orange-50" },
                { id: "BANK", name: "Bank Transfer", icon: Building, color: "hover:border-blue-500 peer-checked:border-blue-600 peer-checked:bg-blue-50" },
                { id: "CASH", name: "Cash Counter", icon: Banknote, color: "hover:border-emerald-500 peer-checked:border-emerald-600 peer-checked:bg-emerald-50" },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <label key={m.id} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id as PaymentMethod)}
                      className="peer sr-only"
                    />
                    <div
                      className={`p-3 rounded-xl border border-slate-200 text-center transition-all ${m.color}`}
                    >
                      <Icon className="w-4 h-4 mx-auto mb-1 text-slate-600" />
                      <span className="text-xs font-bold text-slate-800">{m.name}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* TrxID & Officer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Transaction ID / Ref (Optional for Cash)
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. BK892837492"
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs font-mono rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Officer / Counter</label>
              <input
                type="text"
                value={issuedBy}
                onChange={(e) => setIssuedBy(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-bubt-blue"
              />
            </div>
          </div>

          {/* Summary Alert */}
          <div className="p-3.5 bg-slate-100 rounded-xl flex items-center justify-between border border-slate-200">
            <div className="flex items-center gap-2 text-xs">
              <Mail className="w-4 h-4 text-bubt-blue" />
              <span className="text-slate-600">
                Official PDF Money Receipt will auto-download and email will be dispatched to <strong>{application.email}</strong>
              </span>
            </div>
            <div className="text-right pl-2">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Balance Due</div>
              <div className={`text-sm font-extrabold ${dueAmount > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                {formatBDT(dueAmount)}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-bubt-navy to-bubt-blue hover:from-blue-900 hover:to-blue-800 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Confirm Admission & Download PDF Invoice</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
