import { useState } from "react";
import { Flag, X, CheckCircle2 } from "lucide-react";
import safetyService from "../../services/safetyService";

const CATEGORIES = [
  { value: "HARASSMENT", label: "Harassment" },
  { value: "INAPPROPRIATE_BEHAVIOR", label: "Inappropriate behavior" },
  { value: "IMPERSONATION", label: "Impersonation / fake profile" },
  { value: "SPAM", label: "Spam or scam" },
  { value: "THREATS", label: "Threats or unsafe conduct" },
  { value: "OTHER", label: "Other" },
];

export default function ReportUserModal({ companion, onClose }) {
  const [category, setCategory] = useState("");
  const [explanation, setExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!category) {
      setError("Please select a reason for reporting.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      const res = await safetyService.reportUser(companion.userId, {
        category,
        explanation,
      });
      setSubmittedMsg(res.message || "Report submitted privately.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Report ${companion.fullName}`}
        className="w-full max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Flag size={18} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Report {companion.fullName}
              </h2>
              <p className="text-xs text-slate-500">
                Reports are private and never reveal your identity to the reported user.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {submittedMsg ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>{submittedMsg}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#2563eb] py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Reason <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setError("");
                }}
                className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
              >
                <option value="">Select a reason</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Additional details (optional)
              </label>
              <textarea
                rows={4}
                maxLength={1000}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Share any context that helps our safety team review this report..."
                className="w-full resize-none rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
