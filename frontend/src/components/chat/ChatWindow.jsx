import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Ban,
  Calendar,
  Check,
  Clock,
  Flag,
  MapPin,
  MessageCircle,
  MoreVertical,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import NewUserBadge from "../common/NewUserBadge";
import { resolveMediaUrl } from "../../utils/media";

const STATUS_STYLE = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-slate-100 text-slate-600 border-slate-200",
  CANCELLED: "bg-red-50 text-red-600 border-red-200",
  COMPLETED: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function ChatWindow({
  companion,
  messages,
  meetups = [],
  loading,
  sending,
  onSend,
  onOpenMeetupModal,
  onMeetupAction,
  onOpenSos,
  onOpenReport,
  onBlockUser,
}) {
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    setMenuOpen(false);
  }, [companion?.userId]);

  if (!companion) {
    return (
      <div className="flex h-full min-h-[300px] items-center justify-center bg-gradient-to-b from-white to-[#f5f8ff] px-6">
        <div className="max-w-sm text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#dce7ff] bg-[#eaf1ff] text-[#2563eb]">
            <MessageCircle size={30} strokeWidth={1.7} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#172747]">
            Select a conversation
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#78869d]">
            Choose one of your matches to start chatting.
          </p>
        </div>
      </div>
    );
  }

  const relevantMeetup =
    meetups.find((m) => m.isActive) ||
    meetups.find((m) => m.status === "ACCEPTED" || m.status === "PENDING") ||
    null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Chat header */}
      <div className="relative z-20 flex shrink-0 items-center gap-3 border-b border-[#e5ebf6] bg-gradient-to-r from-white via-white to-[#f3f7ff] p-3 sm:gap-4 sm:p-4">
        {/* Companion avatar */}
        <div className="relative h-11 w-11 shrink-0 sm:h-12 sm:w-12">
          <div className="h-full w-full overflow-hidden rounded-full border-2 border-[#dce7ff] bg-gradient-to-br from-[#e4edff] to-[#bcd3ff]">
            {companion.profileImageUrl ? (
              <img
                src={resolveMediaUrl(companion.profileImageUrl)}
                alt={companion.fullName || "Companion profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#4775c7]">
                {companion.fullName?.trim()?.charAt(0)?.toUpperCase() || "?"}
              </div>
            )}
          </div>
        </div>

        {/* Companion details */}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-bold text-[#172747] sm:text-base">
              {companion.fullName || "Companion"}
            </h2>

            {companion.verified && (
              <span
                title="Verified profile"
                aria-label="Verified profile"
                className="shrink-0 text-[#2563eb]"
              >
                <ShieldCheck size={17} strokeWidth={2.4} />
              </span>
            )}

            {companion.isNewUser && <NewUserBadge />}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#78869d] sm:text-xs">
            <span className="max-w-[150px] truncate">
              {companion.city || "SocioConnect companion"}
            </span>

            <span aria-hidden="true" className="text-[#bdc8d9]">
              •
            </span>

            <span className="font-semibold text-[#2563eb]">
              {Math.round(companion.trustScore || 0)}% Trust
            </span>
          </div>
        </div>

        {/* Active Meetup SOS shortcut (only when meetup is active) */}
        {relevantMeetup?.isActive && (
          <button
            type="button"
            onClick={() => onOpenSos?.(relevantMeetup)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-red-700"
          >
            <AlertTriangle size={14} />
            SOS
          </button>
        )}

        {/* Chat Menu (Report, Block, View Profile, Schedule Meetup) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Chat options"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dce7ff] bg-white text-slate-600 transition hover:bg-[#eff6ff] hover:text-[#2563eb]"
          >
            <MoreVertical size={18} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[#dbe6fb] bg-white py-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate(`/profile/${companion.userId}`);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#f5f8ff]"
              >
                <UserRound size={15} className="text-[#2563eb]" />
                View Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenMeetupModal?.();
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-[#f5f8ff]"
              >
                <Calendar size={15} className="text-[#2563eb]" />
                Schedule Meetup
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenReport?.();
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-amber-700 hover:bg-amber-50"
              >
                <Flag size={15} />
                Report User
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onBlockUser?.();
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Ban size={15} />
                Block User
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Active/Pending Meetup Strip inside Chat */}
      {relevantMeetup && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5ebf6] bg-[#f4f8ff] px-4 py-2.5 text-xs">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  STATUS_STYLE[relevantMeetup.status] || "bg-slate-100 text-slate-700"
                }`}
              >
                {relevantMeetup.status}
              </span>
              <span className="font-bold text-[#172747]">
                Meetup: {relevantMeetup.location}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[#52627d]">
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} /> {relevantMeetup.meetupDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={12} /> {relevantMeetup.meetupTime}
              </span>
              {relevantMeetup.description && (
                <span className="truncate text-slate-500">
                  “{relevantMeetup.description}”
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {relevantMeetup.canAccept && (
              <button
                type="button"
                onClick={() => onMeetupAction?.("accept", relevantMeetup)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] px-2.5 py-1.5 font-semibold text-white hover:bg-[#1d4ed8]"
              >
                <Check size={13} /> Accept
              </button>
            )}
            {relevantMeetup.canDecline && (
              <button
                type="button"
                onClick={() => onMeetupAction?.("decline", relevantMeetup)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                <X size={13} /> Decline
              </button>
            )}
            {relevantMeetup.canCancel && (
              <button
                type="button"
                onClick={() => onMeetupAction?.("cancel", relevantMeetup)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/meetups")}
              className="inline-flex items-center gap-1 rounded-lg border border-[#cfe0ff] bg-white px-2.5 py-1.5 font-semibold text-[#2563eb] hover:bg-[#eff6ff]"
            >
              <MapPin size={12} /> All Meetups
            </button>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="relative min-h-0 flex-1 overflow-y-auto bg-[#f7f9ff] p-3 sm:p-5 md:p-6">
        <div className="pointer-events-none absolute right-8 top-8 h-32 w-32 rounded-full bg-[#e4edff]/50 blur-3xl" />

        {loading ? (
          <div className="relative flex h-full min-h-[220px] flex-col items-center justify-center">
            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#d5e4ff] border-t-[#2563eb]" />
            <p className="mt-4 text-sm font-medium text-[#647797]">
              Loading messages...
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="relative flex h-full min-h-[260px] items-center justify-center">
            <div className="max-w-sm px-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#dce7ff] bg-gradient-to-br from-white to-[#e4edff] text-[#2563eb] shadow-sm shadow-blue-100/70">
                <MessageCircle size={29} strokeWidth={1.7} />
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#eaf1ff] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#4775c7]">
                <Sparkles size={12} />
                New connection
              </div>

              <h3 className="mt-3 text-lg font-bold text-[#172747] sm:text-xl">
                Start the conversation
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#78869d]">
                You matched with{" "}
                <span className="font-semibold text-[#344563]">
                  {companion.fullName}
                </span>
                . Say hello or tap + to schedule a meetup together.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative space-y-3 sm:space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
              />
            ))}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Message composer */}
      <div className="relative z-10 shrink-0 border-t border-[#e5ebf6] bg-white p-3 sm:p-4">
        <MessageInput
          onSend={onSend}
          onOpenMeetup={onOpenMeetupModal}
          sending={sending}
        />

        <p className="mt-2 hidden text-center text-[10px] text-[#a0aabd] sm:block">
          Keep your conversations kind and respectful. Use + to propose a meetup.
        </p>
      </div>
    </div>
  );
}
