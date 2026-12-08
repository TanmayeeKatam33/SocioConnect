import { useState } from "react";
import { CheckCircle2, Star, X, AlertCircle } from "lucide-react";
import meetupService from "../../services/meetupService";

const UNSUCCESSFUL_REASONS = [
  "The other person did not arrive",
  "The other person cancelled",
  "The location was unsuitable",
  "I felt uncomfortable or unsafe",
  "Other",
];

export default function MeetupFeedbackModal({ meetup, onSubmitted, onClose }) {
  const [step, setStep] = useState("choice"); // "choice" | "success" | "failure"
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [failureReason, setFailureReason] = useState("");
  const [explanation, setExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    if (step === "success" && (rating < 1 || rating > 5)) {
      setError("Please select a star rating between 1 and 5.");
      return;
    }
    if (step === "failure" && !failureReason) {
      setError("Please select why the meetup was unsuccessful.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await meetupService.submitFeedback(meetup.id, {
        wasSuccessful: step === "success",
        rating: step === "success" ? rating : null,
        comment: step === "success" ? comment.trim() : null,
        failureReason: step === "failure" ? failureReason : null,
        explanation: step === "failure" ? explanation.trim() : null,
      });
      onSubmitted?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit meetup feedback.");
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
        aria-label="Meetup feedback"
        className="w-full max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              How was your meetup?
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {meetup.location} · with {meetup.companion?.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {step === "choice" && (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("success");
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-left transition hover:bg-emerald-100/70"
            >
              <CheckCircle2 size={22} className="shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold text-slate-800">Yes, it was successful</p>
                <p className="text-xs text-slate-500">
                  Rate {meetup.companion?.fullName} and leave an optional review.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("failure");
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left transition hover:bg-amber-100/70"
            >
              <AlertCircle size={22} className="shrink-0 text-amber-600" />
              <div>
                <p className="font-bold text-slate-800">No, it was not successful</p>
                <p className="text-xs text-slate-500">
                  Tell us privately what went wrong.
                </p>
              </div>
            </button>
          </div>
        )}

        {step === "success" && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Rate {meetup.companion?.fullName}
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="rounded-xl p-1.5 transition hover:scale-110"
                    aria-label={`${star} stars`}
                  >
                    <Star
                      size={28}
                      className={
                        star <= rating
                          ? "fill-[#ffb800] text-[#ffb800]"
                          : "text-slate-300"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Review comment (optional)
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the meetup went..."
                className="w-full resize-none rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep("choice")}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-[#2563eb] py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}

        {step === "failure" && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Why was the meetup unsuccessful? <span className="text-red-500">*</span>
              </label>
              <select
                value={failureReason}
                onChange={(e) => {
                  setFailureReason(e.target.value);
                  setError("");
                }}
                className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb]"
              >
                <option value="">Select a reason</option>
                {UNSUCCESSFUL_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Additional explanation (optional)
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Share any details you want recorded..."
                className="w-full resize-none rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep("choice")}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
