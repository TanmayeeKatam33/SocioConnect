import { MessageCircle, ShieldCheck, Users } from "lucide-react";
import { resolveMediaUrl } from "../../utils/media";
import NewUserBadge from "../common/NewUserBadge";

export default function ChatList({
  matches,
  selectedUserId,
  onSelect,
}) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Conversation list heading */}
      <div className="border-b border-[#e8edf6] bg-gradient-to-br from-[#f5f8ff] to-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#172747]">
              Conversations
            </h2>

            <p className="mt-1 text-xs text-[#8290a6]">
              Your connected companions
            </p>
          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dce7ff] bg-[#eaf1ff] text-[#2563eb]">
            <MessageCircle size={19} />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#edf3ff] text-[#4775c7]">
            <Users size={14} />
          </div>

          <p className="text-xs font-medium text-[#647797]">
            <span className="font-bold text-[#2563eb]">
              {matches.length}
            </span>{" "}
            {matches.length === 1 ? "companion" : "companions"}
          </p>
        </div>
      </div>

      {/* Scrollable conversation list */}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {matches.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf3ff] text-[#4775c7]">
              <MessageCircle size={22} />
            </div>

            <p className="mt-4 text-sm font-semibold text-[#344563]">
              No matches available
            </p>

            <p className="mt-1 text-xs leading-5 text-[#8290a6]">
              Your conversations will appear here when you connect with companions.
            </p>
          </div>
        ) : (
          matches.map((match) => {
            const selected =
              Number(selectedUserId) === Number(match.userId);

            return (
              <button
                key={match.matchId}
                type="button"
                onClick={() => onSelect(match)}
                aria-current={selected ? "true" : undefined}
                className={`group relative mb-1 flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#93b4ff] ${
                  selected
                    ? "border-[#d5e3ff] bg-[#edf3ff] shadow-sm shadow-blue-100/60"
                    : "border-transparent bg-white hover:border-[#e6edfa] hover:bg-[#f7f9ff]"
                }`}
              >
                {/* Active conversation indicator */}
                {selected && (
                  <span className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-[#2563eb]" />
                )}

                {/* Profile image */}
                <div className="relative h-12 w-12 shrink-0">
                  <div
                    className={`h-full w-full overflow-hidden rounded-full border-2 ${
                      selected
                        ? "border-[#bcd3ff]"
                        : "border-[#edf1f8]"
                    } bg-gradient-to-br from-[#e4edff] to-[#cbdcff]`}
                  >
                    {match.profileImageUrl ? (
                      <img
                        src={resolveMediaUrl(match.profileImageUrl)}
                        alt={match.fullName || "Companion profile"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#4775c7]">
                        {match.fullName?.trim()?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </div>

                {/* Name and city */}
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <p
                      className={`truncate text-sm font-bold ${
                        selected
                          ? "text-[#1d4ed8]"
                          : "text-[#243552]"
                      }`}
                    >
                      {match.fullName || "Companion"}
                    </p>

                    {match.verified && (
                      <span
                        className="inline-flex shrink-0 text-[#2563eb]"
                        title="Verified profile"
                        aria-label="Verified profile"
                      >
                        <ShieldCheck size={15} strokeWidth={2.4} />
                      </span>
                    )}

                    {match.isNewUser === true && <NewUserBadge />}
                  </div>

                  <p className="mt-1 truncate text-xs text-[#8290a6]">
                    {match.city || "SocioConnect companion"}
                  </p>
                </div>

                {/* Trust score */}
                <div className="shrink-0 rounded-xl border border-[#e5ecf9] bg-white/80 px-2 py-1.5 text-center">
                  <p className="text-xs font-bold tabular-nums text-[#2563eb]">
                    {Math.round(match.trustScore || 0)}%
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#98a5ba]">
                    Trust
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}