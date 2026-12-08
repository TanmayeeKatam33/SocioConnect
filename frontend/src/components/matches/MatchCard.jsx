import { resolveMediaUrl } from "../../utils/media";
import NewUserBadge from "../common/NewUserBadge";

export default function MatchCard({
  match,
  onMessage,
  onProfile,
  onReview,
}) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-[#dbe6fb] bg-white shadow-[0_8px_25px_rgba(37,99,235,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(37,99,235,0.12)]">
      {/* Profile image */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-[#eff6ff] to-[#dbeafe]">
        {match.profileImageUrl ? (
          <img
            src={resolveMediaUrl(match.profileImageUrl)}
            alt={match.fullName || "Profile"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-7xl">
            👤
          </div>
        )}

        {/* Trust score */}
        <div className="absolute right-3 top-3 rounded-full border border-[#dbeafe] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#2563eb] shadow-sm backdrop-blur-sm">
          <span className="mr-1">✓</span>
          {Math.round(match.trustScore || 0)}% Trust
        </div>

        {/* Verified badge */}
        {match.verified && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#2563eb] shadow-sm">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb] text-[10px] text-white">
              ✓
            </span>
            Verified Profile
          </div>
        )}
      </div>

      {/* Profile details */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold text-slate-800">
                {match.fullName}
                {match.age ? `, ${match.age}` : ""}
              </h2>
              {match.isNewUser === true && <NewUserBadge />}
            </div>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <LocationIcon />
              <span className="truncate">
                {match.city || "Location unavailable"}
              </span>
            </p>
          </div>
        </div>

        {/* Bio */}
        {match.bio && (
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
            {match.bio}
          </p>
        )}

        {/* Interests */}
        {match.interests?.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              Interests
            </p>

            <div className="flex flex-wrap gap-2">
              {match.interests.slice(0, 4).map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-[#f5d56b] bg-[#fff4c2] px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {interest}
                </span>
              ))}

              {match.interests.length > 4 && (
                <span className="rounded-full border border-[#dbe6fb] bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#2563eb]">
                  +{match.interests.length - 4}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Rating and reviews */}
        <div className="mt-5 flex items-center justify-between border-t border-[#e8effc] pt-4 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff4c2]">
              ⭐
            </span>
            <span className="font-bold text-slate-700">
              {Number(match.averageRating || 0).toFixed(1)}
            </span>
          </div>

          <span className="text-slate-500">
            {match.reviewCount || 0}{" "}
            {(match.reviewCount || 0) === 1 ? "review" : "reviews"}
          </span>
        </div>

        {/* Primary actions */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onProfile}
            className="rounded-xl border border-[#bfdbfe] bg-white px-3 py-2.5 text-sm font-semibold text-[#2563eb] transition hover:bg-[#eff6ff] focus:outline-none focus:ring-4 focus:ring-[#dbeafe]"
          >
            View Profile
          </button>

          <button
            type="button"
            onClick={onMessage}
            className="rounded-xl bg-[#2563eb] px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200/60 transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#bfdbfe]"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <MessageIcon />
              Message
            </span>
          </button>
        </div>

        {/* Review action */}
        <button
          type="button"
          onClick={onReview}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#f5d56b] bg-[#fff9df] px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[#fff0ad] focus:outline-none focus:ring-4 focus:ring-[#fff4c2]"
        >
          <span>⭐</span>
          Write a Review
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

function MessageIcon() {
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
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    </svg>
  );
}