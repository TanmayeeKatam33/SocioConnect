import { resolveMediaUrl } from "../../utils/media";

export default function RequestCard({
  request,
  onAccept,
  onReject,
  processing = false,
}) {
  return (
    <div className="group flex flex-col gap-5 rounded-2xl border border-[#dbe6fb] bg-white p-5 shadow-[0_8px_25px_rgba(37,99,235,0.06)] transition duration-300 hover:shadow-[0_12px_30px_rgba(37,99,235,0.10)] md:flex-row md:items-center md:p-6">
      {/* Profile image */}
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#dbe6fb] bg-[#eff6ff] shadow-sm">
        {request.profileImageUrl ? (
          <img
            src={resolveMediaUrl(request.profileImageUrl)}
            alt={request.fullName || "Profile"}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl">
            👤
          </div>
        )}
      </div>

      {/* Request details */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-slate-800">
            {request.fullName}
            {request.age ? `, ${request.age}` : ""}
          </h2>

          {request.verified && (
            <span
              title="Verified profile"
              aria-label="Verified profile"
              className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eff6ff] text-xs font-bold text-[#2563eb]"
            >
              ✓
            </span>
          )}
        </div>

        {/* City */}
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <LocationIcon />
          {request.city || "Location unavailable"}
        </p>

        {/* Bio */}
        {request.bio && (
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {request.bio}
          </p>
        )}

        {/* Interests */}
        {request.interests?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {request.interests.slice(0, 5).map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-[#f5d56b] bg-[#fff4c2] px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                {interest}
              </span>
            ))}

            {request.interests.length > 5 && (
              <span className="rounded-full border border-[#dbe6fb] bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#2563eb]">
                +{request.interests.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Trust and ratings */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e8effc] pt-3 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldIcon />
            Trust
            <strong className="font-bold text-[#2563eb]">
              {Math.round(request.trustScore || 0)}%
            </strong>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span>⭐</span>
            <strong className="font-semibold text-slate-700">
              {Number(request.averageRating || 0).toFixed(1)}
            </strong>
          </span>

          <span>
            {request.reviewCount || 0}{" "}
            {(request.reviewCount || 0) === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      {/* Accept and reject actions */}
      <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
        <button
          type="button"
          disabled={processing}
          onClick={() => onReject(request.requestId)}
          className="inline-flex min-w-24 items-center justify-center rounded-xl border border-[#dbe6fb] bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reject
        </button>

        <button
          type="button"
          disabled={processing}
          onClick={() => onAccept(request.requestId)}
          className="inline-flex min-w-28 items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200/60 transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#bfdbfe] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {processing ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Processing...
            </>
          ) : (
            <>
              <CheckIcon />
              Accept
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function LocationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}