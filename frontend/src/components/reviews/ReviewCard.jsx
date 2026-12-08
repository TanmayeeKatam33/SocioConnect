import StarRating from "./StarRating";

export default function ReviewCard({ review }) {
  function formatDate(date) {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function getSentimentStyle(sentiment) {
    switch (sentiment?.toUpperCase()) {
      case "POSITIVE":
        return "border border-green-200 bg-green-50 text-green-700";

      case "NEGATIVE":
        return "border border-red-200 bg-red-50 text-red-700";

      default:
        return "border border-[#dbe6fb] bg-[#eff6ff] text-[#2563eb]";
    }
  }

  function getSentimentIcon(sentiment) {
    switch (sentiment?.toUpperCase()) {
      case "POSITIVE":
        return "😊";

      case "NEGATIVE":
        return "😕";

      default:
        return "😐";
    }
  }

  function getSentimentLabel(sentiment) {
    switch (sentiment?.toUpperCase()) {
      case "POSITIVE":
        return "Positive";

      case "NEGATIVE":
        return "Negative";

      default:
        return "Neutral";
    }
  }

  const reviewerName = review.reviewerName || "SocioConnect User";
  const reviewerInitial = reviewerName.charAt(0).toUpperCase();

  return (
    <article className="rounded-2xl border border-[#dbe6fb] bg-white p-5 shadow-[0_6px_22px_rgba(37,99,235,0.05)] transition duration-200 hover:shadow-[0_10px_28px_rgba(37,99,235,0.09)] sm:p-6">
      {/* Reviewer information and sentiment */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            {/* Reviewer avatar */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#dbe6fb] bg-[#eff6ff] text-lg font-bold text-[#2563eb]">
              {reviewerInitial}
            </div>

            <div className="min-w-0">
              <h3 className="break-words font-bold text-slate-800">
                {reviewerName}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                {formatDate(review.createdAt)}
              </p>
            </div>
          </div>

          {/* Star rating */}
          <div className="mt-4">
            <StarRating
              value={review.rating || 0}
              readOnly
              size="text-xl"
            />
          </div>
        </div>

        {/* Sentiment badge */}
        {review.sentiment && (
          <span
            className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${getSentimentStyle(
              review.sentiment
            )}`}
          >
            <span aria-hidden="true">
              {getSentimentIcon(review.sentiment)}
            </span>

            {getSentimentLabel(review.sentiment)}
          </span>
        )}
      </div>

      {/* Review comment */}
      {review.comment && (
        <div className="mt-5 rounded-xl border border-[#e8effc] bg-[#f8faff] p-4 sm:p-5">
          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
            {review.comment}
          </p>
        </div>
      )}

      {/* AI sentiment score */}
      {review.sentimentScore != null && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#e8effc] pt-4">
          <p className="text-xs text-slate-400">
            AI-assisted sentiment score
          </p>

          <span className="rounded-lg border border-[#dbe6fb] bg-[#eff6ff] px-3 py-1.5 text-xs font-bold text-[#2563eb]">
            {Number(review.sentimentScore).toFixed(2)}
          </span>
        </div>
      )}
    </article>
  );
}