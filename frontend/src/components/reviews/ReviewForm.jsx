import { useState } from "react";
import StarRating from "./StarRating";

export default function ReviewForm({
  onSubmit,
  submitting = false,
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (rating < 1 || rating > 5) {
      setError("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      setError("Please write a short review.");
      return;
    }

    if (comment.trim().length > 1000) {
      setError(
        "Review cannot contain more than 1000 characters."
      );
      return;
    }

    try {
      await onSubmit({
        rating,
        comment: comment.trim(),
      });

      setRating(0);
      setComment("");
    } catch {
      // The parent component handles API errors.
    }
  }

  const ratingLabels = {
    1: "Very poor",
    2: "Poor",
    3: "Good",
    4: "Very good",
    5: "Excellent",
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white shadow-[0_12px_35px_rgba(37,99,235,0.07)]"
    >
      {/* Header */}
      <div className="border-b border-[#e8effc] bg-gradient-to-r from-[#eff6ff] via-white to-[#f8faff] px-6 py-6 sm:px-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#dbe6fb] bg-white text-2xl shadow-sm">
            ⭐
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
              Write a Review
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Share your experience with this companion. Be
              honest, helpful, and respectful.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {/* Validation error */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
              !
            </span>
            <p>{error}</p>
          </div>
        )}

        {/* Rating */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Your rating
          </label>

          <div className="rounded-2xl border border-[#dbe6fb] bg-[#f8faff] p-4 sm:p-5">
            <StarRating
              value={rating}
              onChange={setRating}
            />

            <div className="mt-3 min-h-5">
              {rating > 0 ? (
                <p className="text-sm font-semibold text-[#2563eb]">
                  {ratingLabels[rating]}
                </p>
              ) : (
                <p className="text-sm text-slate-400">
                  Select a star to rate your experience.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Review comment */}
        <div className="mt-6">
          <label
            htmlFor="review-comment"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Your experience
          </label>

          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              if (error) setError("");
            }}
            maxLength={1000}
            rows={5}
            disabled={submitting}
            required
            placeholder="For example: They were friendly, respectful, punctual, and easy to communicate with..."
            className="w-full resize-none rounded-2xl border border-[#dbe6fb] bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#60a5fa] focus:ring-4 focus:ring-[#eff6ff] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60"
          />

          <div className="mt-2 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Your review may be analysed for sentiment.
            </span>

            <span
              className={
                comment.length >= 900
                  ? "font-semibold text-[#2563eb]"
                  : ""
              }
            >
              {comment.length}/1000 characters
            </span>
          </div>
        </div>

        {/* Review guidelines */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#f5d56b] bg-[#fff9df] p-4">
          <span className="mt-0.5 text-lg" aria-hidden="true">
            💡
          </span>

          <div>
            <p className="text-sm font-bold text-slate-800">
              Keep your review genuine
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              Only accepted companions can review each other.
              You can review the same companion only once.
              Please base your feedback on your actual interaction.
            </p>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={
            submitting ||
            rating === 0 ||
            !comment.trim()
          }
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-6 py-3.5 font-semibold text-white shadow-md shadow-blue-200/60 transition duration-200 hover:bg-[#1d4ed8] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#bfdbfe] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Submitting Review...
            </>
          ) : (
            <>
              <SendIcon />
              Submit Review
            </>
          )}
        </button>

        <p className="mt-4 text-center text-xs leading-5 text-slate-400">
          Your feedback helps build a safer, more trusted
          SocioConnect community.
        </p>
      </div>
    </form>
  );
}

function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}