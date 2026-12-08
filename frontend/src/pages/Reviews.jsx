import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import reviewService from "../services/reviewService";
import ReviewForm from "../components/reviews/ReviewForm";
import ReviewCard from "../components/reviews/ReviewCard";

export default function Reviews() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId");

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      try {
        setLoading(true);
        setError("");

        let data;

        if (userId) {
          data = await reviewService.getUserReviews(userId);
        } else {
          data = await reviewService.getMyReceivedReviews();
        }

        if (!cancelled) {
          setReviews(data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load reviews. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReviews();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function handleSubmit(reviewData) {
    if (!userId || submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const newReview = await reviewService.createReview(
        userId,
        reviewData
      );

      setReviews((previous) => [newReview, ...previous]);
      setSuccess("Your review was submitted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your review. Please try again."
      );

      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overflow-hidden text-slate-700">
      <style>{`
        @keyframes reviewsFadeUp {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .reviews-fade-up {
          animation: reviewsFadeUp .45s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .reviews-fade-up {
            animation: none;
          }
        }
      `}</style>

      <main className="relative mx-auto max-w-7xl px-2 py-4 sm:px-4 sm:py-6">
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#DBEAFE]/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-72 h-72 w-72 rounded-full bg-[#FFF2BF]/50 blur-3xl"
        />

        {/* Page heading */}
        <section className="relative mb-8 reviews-fade-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-white px-4 py-2 text-sm font-medium text-[#2563EB] shadow-sm">
            <StarIcon className="h-4 w-4 text-[#EAB308]" />
            Trust, kindness and community
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl lg:text-5xl">
            {userId ? (
              <>
                Companion <span className="text-[#2563EB]">Reviews</span>
              </>
            ) : (
              <>
                My <span className="text-[#2563EB]">Reviews</span>
              </>
            )}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            {userId
              ? "Discover experiences shared by other companions and share your own feedback."
              : "See what your matched companions have shared about their experiences with you."}
          </p>
        </section>

        {/* Review summary cards */}
        <section className="relative mb-8 grid gap-4 sm:grid-cols-2 reviews-fade-up">
          <div className="flex items-center gap-4 rounded-2xl border border-[#DCE8FC] bg-white p-5 shadow-[0_8px_25px_rgba(37,99,235,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(37,99,235,0.09)]">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F0FF] text-[#2563EB]">
              <ReviewIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                {userId ? "Community feedback" : "Your feedback"}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-800">
                {loading ? "—" : reviews.length}
              </p>
              <p className="text-xs text-slate-400">
                {reviews.length === 1 ? "review" : "reviews"} available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#F4E5AE] bg-[#FFFCF1] p-5 shadow-[0_8px_25px_rgba(234,179,8,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(234,179,8,0.09)]">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0B3] text-amber-700">
              <ShieldIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Community values</p>
              <p className="mt-1 text-lg font-extrabold text-slate-800">
                Trust & respect
              </p>
              <p className="text-xs text-slate-500">
                Honest, considerate feedback
              </p>
            </div>
          </div>
        </section>

        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="relative mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
              !
            </span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="relative mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <span className="font-bold">✓</span>
            <span>{success}</span>
          </div>
        )}

        {/* Write a review */}
        {userId && (
          <section className="relative mb-8 reviews-fade-up">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-slate-800">
                Share your experience
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your thoughtful feedback helps build a more trusted community.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFE9FA] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.06)] sm:p-7">
              <ReviewForm
                onSubmit={handleSubmit}
                submitting={submitting}
              />
            </div>
          </section>
        )}

        {/* Reviews list */}
        <section className="relative rounded-3xl border border-[#DFE9FA] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.06)] reviews-fade-up sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">
                {userId ? "What people are saying" : "Reviews about you"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Feedback from your companion community
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-[#EEF4FF] px-3.5 py-2 text-sm font-bold text-[#2563EB]">
              <StarIcon className="h-4 w-4 text-[#EAB308]" />
              {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </span>
          </div>

          <div className="mb-6 h-px bg-[#E7EDF8]" />

          {loading ? (
            <div className="flex flex-col items-center py-14 text-center">
              <span className="h-9 w-9 animate-spin rounded-full border-4 border-[#DBEAFE] border-t-[#2563EB]" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading reviews...
              </p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8E3F5] bg-[#FAFCFF] px-5 py-12 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF4C7] text-amber-600">
                <StarIcon className="h-8 w-8" />
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-slate-800">
                No reviews yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {userId
                  ? "There are no reviews to display yet. If you have shared an experience with this companion, you can be the first to leave feedback."
                  : "Reviews from your accepted companions will appear here when they share their experiences."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </section>

        {/* Trust score note */}
        <section className="relative mt-6 rounded-2xl border border-[#DCE8FC] bg-[#EEF4FF] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-sm">
              <ShieldIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">
                About trust scores
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                SocioConnect combines star ratings, review sentiment, and
                review history to calculate a trust score. This score is
                intended only as a supporting indicator and does not guarantee
                personal safety. Always use your own judgment when meeting
                someone.
              </p>
            </div>
          </div>
        </section>

        <p className="relative mt-7 text-center text-xs text-slate-400">
          A welcoming community starts with honesty and respect.
        </p>
      </main>
    </div>
  );
}

function StarIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}

function ReviewIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
      <path d="M8 10h8M8 14h5" />
    </svg>
  );
}

function ShieldIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}