import { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, MapPin, RefreshCw, ShieldCheck, UserCheck } from "lucide-react";
import safetyService from "../../services/safetyService";
import { resolveMediaUrl } from "../../utils/media";

function formatBlockedDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlockedUsersSection() {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [unblockingId, setUnblockingId] = useState(null);

  const loadBlockedUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await safetyService.getBlockedUsers();
      setBlockedUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load blocked users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlockedUsers();
  }, [loadBlockedUsers]);

  async function handleConfirmUnblock() {
    if (!confirmTarget || unblockingId !== null) return;
    const target = confirmTarget;
    try {
      setUnblockingId(target.userId);
      setError("");
      setSuccess("");
      await safetyService.unblockUser(target.userId);
      setConfirmTarget(null);
      await loadBlockedUsers();
      setSuccess(`${target.fullName || "User"} has been unblocked.`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to unblock this user."
      );
    } finally {
      setUnblockingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#dbe6fb] bg-[#f8faff] p-5 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#bfdbfe] border-t-[#2563eb]" />
        Loading blocked users...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadBlockedUsers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1 font-semibold text-red-700 hover:bg-red-100"
          >
            <RefreshCw size={12} />
            Retry
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700"
        >
          <CheckCircle2 size={15} />
          <span>{success}</span>
        </div>
      )}

      {blockedUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8e3f5] bg-[#f8faff] px-5 py-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#2563eb] shadow-sm ring-1 ring-[#dbe6fb]">
            <ShieldCheck size={22} />
          </div>
          <p className="mt-3 text-sm font-bold text-slate-800">
            No blocked users
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Users you block from Chats will appear here so you can review or unblock them later.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#e8effc] overflow-hidden rounded-2xl border border-[#dbe6fb] bg-white">
          {blockedUsers.map((blocked) => {
            const isBusy = unblockingId === blocked.userId;
            const dateLabel = formatBlockedDate(blocked.blockedAt);

            return (
              <li
                key={blocked.userId}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#dbe6fb] bg-[#eaf1ff]">
                    {blocked.profileImageUrl ? (
                      <img
                        src={resolveMediaUrl(blocked.profileImageUrl)}
                        alt={blocked.fullName || "Blocked user"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-base font-bold text-[#2563eb]">
                        {blocked.fullName?.trim()?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {blocked.fullName || "SocioConnect member"}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      {blocked.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {blocked.city}
                        </span>
                      )}
                      {dateLabel && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Ban size={11} />
                          Blocked {dateLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isBusy || unblockingId !== null}
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setConfirmTarget(blocked);
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2 text-xs font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserCheck size={14} />
                  {isBusy ? "Unblocking..." : "Unblock"}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {confirmTarget && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && unblockingId === null) {
              setConfirmTarget(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Unblock ${confirmTarget.fullName || "user"}`}
            className="w-full max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Unblock {confirmTarget.fullName || "this user"}?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Unblocking allows you and {confirmTarget.fullName || "this user"} to see each other again in Discover and send new connection requests. Previous matches or cancelled meetups are not restored automatically.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                disabled={unblockingId !== null}
                onClick={() => setConfirmTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={unblockingId !== null}
                onClick={handleConfirmUnblock}
                className="flex-1 rounded-xl bg-[#2563eb] py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
              >
                {unblockingId !== null ? "Unblocking..." : "Confirm Unblock"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
