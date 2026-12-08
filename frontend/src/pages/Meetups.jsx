import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import meetupService from "../services/meetupService";
import safetyService from "../services/safetyService";
import { resolveMediaUrl } from "../utils/media";
import { parseMeetupDateTime } from "../utils/datetime";
import MeetupFeedbackModal from "../components/meetups/MeetupFeedbackModal";
import SosModal from "../components/safety/SosModal";
import EmergencyContactsSection from "../components/safety/EmergencyContactsSection";
import NewUserBadge from "../components/common/NewUserBadge";
import GroupMeetupsPanel from "./GroupMeetups";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "pending", label: "Pending Invitations" },
  { id: "completed", label: "Completed" },
  { id: "closed", label: "Declined / Cancelled" },
];

const STATUS_BADGE = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  ACCEPTED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DECLINED: "border-slate-200 bg-slate-100 text-slate-600",
  CANCELLED: "border-red-200 bg-red-50 text-red-600",
  COMPLETED: "border-blue-200 bg-blue-50 text-blue-700",
};

export default function Meetups() {
  const navigate = useNavigate();
  const [meetups, setMeetups] = useState([]);
  const [hasEmergencyContact, setHasEmergencyContact] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [meetupType, setMeetupType] = useState("one-to-one");
  const [busyId, setBusyId] = useState(null);
  const [feedbackMeetup, setFeedbackMeetup] = useState(null);
  const [sosMeetup, setSosMeetup] = useState(null);
  const [emergencyAcceptId, setEmergencyAcceptId] = useState(null);

  const loadData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError("");
      const [meetupData, ecData] = await Promise.all([
        meetupService.getMyMeetups(),
        safetyService.getEmergencyContact().catch(() => ({ hasEmergencyContact: false })),
      ]);
      setMeetups(meetupData || []);
      setHasEmergencyContact(Boolean(ecData?.hasEmergencyContact));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your meetups.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Re-check meetup state while this page is open. The backend marks a meetup
    // active at its scheduled start time, which reveals the SOS button automatically.
    const refreshId = window.setInterval(() => loadData(true), 15000);
    return () => window.clearInterval(refreshId);
  }, [loadData]);

  async function handleAction(action, meetupId) {
    if (busyId) return;
    try {
      setBusyId(meetupId);
      setError("");
      if (action === "accept") {
        await meetupService.acceptMeetup(meetupId);
      } else if (action === "decline") {
        await meetupService.declineMeetup(meetupId);
      } else if (action === "cancel") {
        await meetupService.cancelMeetup(meetupId);
      }
      await loadData();
    } catch (err) {
      const msg = err.response?.data?.message || "Unable to update meetup.";
      if (msg.includes("EMERGENCY_CONTACT_REQUIRED")) {
        setEmergencyAcceptId(meetupId);
      } else {
        setError(msg);
      }
    } finally {
      setBusyId(null);
    }
  }

  const now = new Date();
  const categorized = {
    upcoming: meetups.filter((m) => {
      if (m.isActive) return true;
      if (m.status !== "ACCEPTED") return false;
      const dt = parseMeetupDateTime(m);
      return dt ? dt >= now : false;
    }),
    pending: meetups.filter((m) => m.status === "PENDING"),
    completed: meetups.filter((m) => {
      if (m.isActive) return false;
      if (m.status === "COMPLETED") return true;
      if (m.status !== "ACCEPTED") return false;
      const dt = parseMeetupDateTime(m);
      return dt ? dt < now : Boolean(m.needsFeedback || m.myFeedbackSubmitted);
    }),
    closed: meetups.filter(
      (m) => m.status === "DECLINED" || m.status === "CANCELLED"
    ),
  };

  const visibleList = categorized[activeTab] || [];
  const pendingFeedbackCount = meetups.filter((m) => m.needsFeedback).length;
  const feedbackTargetTab = categorized.completed.some((m) => m.needsFeedback)
    ? "completed"
    : "upcoming";

  return (
    <div className="space-y-7 pb-10">
      {/* Header banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#c5d8ff] bg-gradient-to-br from-[#e4edff] via-[#d5e4ff] to-[#bcd3ff] p-6 shadow-sm sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#8eb4ff]/40 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#3765ad]">
              <Sparkles size={14} />
              Real-world connections
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#172747] sm:text-4xl">
              Meetups
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#526788] sm:text-base">
              Track your plans, respond to invitations, access SOS from the scheduled meetup start, and share post-meetup feedback.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white bg-white/90 px-4 py-2.5 text-sm font-semibold text-[#2563eb] shadow-sm transition hover:bg-white"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#dbe6fb] bg-white p-2 shadow-sm">
        <button
          type="button"
          onClick={() => setMeetupType("one-to-one")}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ${
            meetupType === "one-to-one"
              ? "bg-[#2563eb] text-white shadow-sm"
              : "text-slate-600 hover:bg-[#f4f8ff] hover:text-[#2563eb]"
          }`}
        >
          1-to-1 Meetups
        </button>
        <button
          type="button"
          onClick={() => setMeetupType("group")}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ${
            meetupType === "group"
              ? "bg-[#2563eb] text-white shadow-sm"
              : "text-slate-600 hover:bg-[#f4f8ff] hover:text-[#2563eb]"
          }`}
        >
          Group Meetups
        </button>
      </div>

      {meetupType === "group" ? (
        <GroupMeetupsPanel />
      ) : (
        <>
      {!loading && !hasEmergencyContact && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span>
            <strong>Safety requirement:</strong> Add your emergency contact details in Settings before proposing or joining your first meetup.
          </span>
          <Link
            to="/settings"
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            Add Emergency Contact
          </Link>
        </div>
      )}

      {pendingFeedbackCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-sm text-[#1e40af]">
          <span>
            You have <strong>{pendingFeedbackCount}</strong> past {pendingFeedbackCount === 1 ? "meetup" : "meetups"} waiting for your feedback.
          </span>
          <button
            type="button"
            onClick={() => setActiveTab(feedbackTargetTab)}
            className="rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-bold text-white hover:bg-[#1d4ed8]"
          >
            Review Now
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const count = categorized[tab.id]?.length || 0;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? "border-[#2563eb] bg-[#2563eb] text-white shadow-sm"
                  : "border-[#dbe6fb] bg-white text-slate-600 hover:bg-[#f4f8ff] hover:text-[#2563eb]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  active ? "bg-white/20 text-white" : "bg-[#eaf1ff] text-[#2563eb]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Meetup cards */}
      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center rounded-3xl border border-[#dbe6fb] bg-white">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#2563eb]" />
        </div>
      ) : visibleList.length === 0 ? (
        <div className="rounded-3xl border border-[#dbe6fb] bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf1ff] text-[#2563eb]">
            <Calendar size={30} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#172747]">
            No meetups in this section
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Open any conversation in Chats and click the + button next to Send to propose a meetup.
          </p>
          <button
            type="button"
            onClick={() => navigate("/chats")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            <MessageCircle size={16} />
            Go to Chats
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleList.map((meetup) => {
            const companion = meetup.companion || {};
            const isBusy = busyId === meetup.id;
            return (
              <article
                key={meetup.id}
                className="flex flex-col justify-between rounded-3xl border border-[#dbe6fb] bg-white p-5 shadow-[0_8px_28px_rgba(37,99,235,0.05)] transition hover:border-[#bcd3ff]"
              >
                <div>
                  {/* Participant header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#dbe6fb] bg-[#eaf1ff]">
                        {companion.profileImageUrl ? (
                          <img
                            src={resolveMediaUrl(companion.profileImageUrl)}
                            alt={companion.fullName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#2563eb]">
                            {companion.fullName?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="truncate font-display text-lg font-bold text-[#172747]">
                            {companion.fullName}
                          </h2>
                          {companion.verified && (
                            <ShieldCheck size={16} className="text-[#2563eb]" />
                          )}
                          {companion.isNewUser && <NewUserBadge />}
                        </div>
                        <p className="text-xs text-slate-500">
                          {meetup.isProposer ? "You invited them" : "Invited you"} · Trust {Math.round(companion.trustScore || 0)}%
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                        STATUS_BADGE[meetup.status] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {meetup.status}
                    </span>
                  </div>

                  {/* Meetup details */}
                  <div className="mt-4 space-y-2 rounded-2xl bg-[#f7faff] p-4 text-sm text-slate-700">
                    <p className="flex items-center gap-2 font-semibold text-[#172747]">
                      <MapPin size={15} className="shrink-0 text-[#2563eb]" />
                      {meetup.location}
                    </p>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={14} className="text-[#2563eb]" />
                        {meetup.meetupDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} className="text-[#2563eb]" />
                        {meetup.meetupTime}
                      </span>
                    </div>
                    {meetup.description && (
                      <p className="pt-1 text-xs leading-5 text-slate-500">
                        {meetup.description}
                      </p>
                    )}
                  </div>
                </div>

                {meetup.isActive && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
                    Meetup started · SOS available
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2 pt-2">
                  {meetup.canAccept && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction("accept", meetup.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50"
                    >
                      <Check size={14} /> Accept
                    </button>
                  )}

                  {meetup.canDecline && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction("decline", meetup.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <X size={14} /> Decline
                    </button>
                  )}

                  {meetup.canCancel && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction("cancel", meetup.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel Meetup
                    </button>
                  )}

                  {/* Active SOS Button ONLY during active meetup */}
                  {meetup.isActive && (
                    <button
                      type="button"
                      onClick={() => setSosMeetup(meetup)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-red-700"
                    >
                      <AlertTriangle size={14} />
                      SOS Emergency
                    </button>
                  )}

                  {/* Post-meetup feedback button */}
                  {meetup.needsFeedback && (
                    <button
                      type="button"
                      onClick={() => setFeedbackMeetup(meetup)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd24d] px-4 py-2 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-[#ffe080]"
                    >
                      <Star size={14} />
                      How was your meetup?
                    </button>
                  )}

                  {meetup.myFeedbackSubmitted && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <Check size={13} />
                      Feedback submitted (
                      {meetup.myFeedbackWasSuccessful ? "Successful" : "Unsuccessful"})
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate(`/chats/${companion.userId}`)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2 text-xs font-semibold text-[#2563eb] hover:bg-[#eff6ff]"
                  >
                    <MessageCircle size={13} />
                    Chat
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {feedbackMeetup && (
        <MeetupFeedbackModal
          meetup={feedbackMeetup}
          onClose={() => setFeedbackMeetup(null)}
          onSubmitted={loadData}
        />
      )}

      {sosMeetup && (
        <SosModal meetup={sosMeetup} onClose={() => setSosMeetup(null)} />
      )}

      {emergencyAcceptId && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Add Emergency Contact First
              </h2>
              <button
                type="button"
                onClick={() => setEmergencyAcceptId(null)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <EmergencyContactsSection
              compact
              onSaved={async () => {
                const mId = emergencyAcceptId;
                setEmergencyAcceptId(null);
                await meetupService.acceptMeetup(mId);
                await loadData();
              }}
            />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
