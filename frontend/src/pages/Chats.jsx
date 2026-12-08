import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { MessageCircle, Users, Sparkles } from "lucide-react";

import matchService from "../services/matchService";
import chatService from "../services/chatService";
import meetupService from "../services/meetupService";
import safetyService from "../services/safetyService";
import ChatList from "../components/chat/ChatList";
import ChatWindow from "../components/chat/ChatWindow";
import MeetupScheduleModal from "../components/meetups/MeetupScheduleModal";
import SosModal from "../components/safety/SosModal";
import ReportUserModal from "../components/safety/ReportUserModal";
import EmergencyContactsSection from "../components/safety/EmergencyContactsSection";

export default function Chats() {
  const { userId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(
    location.state?.companion || null
  );

  const [messages, setMessages] = useState([]);
  const [meetups, setMeetups] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showMeetupModal, setShowMeetupModal] = useState(false);
  const [sosMeetup, setSosMeetup] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [emergencyModalMeetupId, setEmergencyModalMeetupId] = useState(null);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [blocking, setBlocking] = useState(false);

  useEffect(() => {
    loadMatches();
  }, []);

  useEffect(() => {
    if (!userId) {
      setSelectedCompanion(null);
      setMessages([]);
      setMeetups([]);
      setLoadingMessages(false);
      return;
    }

    // Wait until the accepted-match list has loaded before validating a deep link.
    if (loadingMatches) return;

    const companionId = Number(userId);
    if (!Number.isSafeInteger(companionId) || companionId <= 0) {
      setSelectedCompanion(null);
      setMessages([]);
      setMeetups([]);
      setError("That conversation link is invalid or no longer available.");
      navigate("/chats", { replace: true });
      return;
    }

    const companion = matches.find(
      (match) => Number(match.userId) === companionId
    );

    // Navigation state is only a display hint; the server's current match list is authoritative.
    if (!companion) {
      setSelectedCompanion(null);
      setMessages([]);
      setMeetups([]);
      setError("This conversation is no longer available. Your conversations have been refreshed.");
      navigate("/chats", { replace: true });
      return;
    }

    setSelectedCompanion(companion);
    loadConversation(companionId);
    loadCompanionMeetups(companionId);
  }, [userId, matches, loadingMatches]);

  async function loadCompanionMeetups(companionId) {
    try {
      const data = await meetupService.getMeetupsWithCompanion(companionId);
      setMeetups(data || []);
    } catch {
      setMeetups([]);
    }
  }

  async function loadMatches() {
    try {
      setLoadingMatches(true);
      setError("");

      const data = await matchService.getMatches();

      setMatches(data || []);

      if (!userId && data?.length > 0) {
        navigate(`/chats/${data[0].userId}`, {
          replace: true,
          state: {
            companion: data[0],
          },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load conversations."
      );
    } finally {
      setLoadingMatches(false);
    }
  }

  async function loadConversation(companionId) {
    try {
      setLoadingMessages(true);
      setError("");

      const data =
        await chatService.getConversation(companionId);

      setMessages(data || []);
    } catch (err) {
      const status = err?.response?.status;
      setMessages([]);

      if (status === 403 || status === 404) {
        setSelectedCompanion(null);
        setMeetups([]);
        setError("This conversation is no longer available. Choose another accepted connection to continue chatting.");
        navigate("/chats", { replace: true });
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load messages. Please try again."
        );
      }
    } finally {
      setLoadingMessages(false);
    }
  }

  function selectCompanion(companion) {
    setSelectedCompanion(companion);

    navigate(`/chats/${companion.userId}`, {
      state: {
        companion,
      },
    });
  }

  async function sendMessage(messageText) {
    if (!selectedCompanion || !messageText.trim()) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const newMessage = await chatService.sendMessage(
        selectedCompanion.userId,
        messageText.trim()
      );

      setMessages((previous) => [
        ...previous,
        newMessage,
      ]);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 403 || status === 404) {
        setSelectedCompanion(null);
        setMessages([]);
        setMeetups([]);
        setError("This conversation is no longer available, so the message was not sent.");
        navigate("/chats", { replace: true });
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to send message. Please try again."
        );
      }
    } finally {
      setSending(false);
    }
  }

  async function handleMeetupAction(action, meetup) {
    try {
      setError("");
      if (action === "accept") {
        await meetupService.acceptMeetup(meetup.id);
      } else if (action === "decline") {
        await meetupService.declineMeetup(meetup.id);
      } else if (action === "cancel") {
        await meetupService.cancelMeetup(meetup.id);
      }
      if (selectedCompanion) {
        await loadCompanionMeetups(selectedCompanion.userId);
        await loadConversation(selectedCompanion.userId);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Unable to update meetup.";
      if (msg.includes("EMERGENCY_CONTACT_REQUIRED")) {
        setEmergencyModalMeetupId(meetup.id);
      } else {
        setError(msg);
      }
    }
  }

  async function handleConfirmBlock() {
    if (!selectedCompanion || blocking) return;
    try {
      setBlocking(true);
      setError("");
      await safetyService.blockUser(selectedCompanion.userId);
      const blockedId = selectedCompanion.userId;
      setConfirmBlock(false);
      setSelectedCompanion(null);
      setMessages([]);
      setMeetups([]);
      const remaining = matches.filter((m) => Number(m.userId) !== Number(blockedId));
      setMatches(remaining);
      navigate(remaining.length > 0 ? `/chats/${remaining[0].userId}` : "/chats", {
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to block user.");
    } finally {
      setBlocking(false);
    }
  }

  if (loadingMatches) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f5f8ff] px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-[#e1eaff] bg-white px-6 py-5 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#d5e4ff] border-t-[#2563eb]" />
          <p className="text-sm font-medium text-[#52627d]">
            Loading your conversations...
          </p>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[#f5f8ff] px-4 py-10 sm:px-6">
        <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center">
          <div className="w-full overflow-hidden rounded-[28px] border border-[#c5d8ff] bg-gradient-to-br from-[#e4edff] via-[#d5e4ff] to-[#bcd3ff] p-7 text-center shadow-sm shadow-blue-100/60 sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-[#2563eb] shadow-sm">
              <MessageCircle size={30} strokeWidth={1.8} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#4770b7]">
              Your conversations start here
            </p>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172747] sm:text-4xl">
              No conversations yet
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#526788] sm:text-base">
              Connect with companions through Discover. Once you have an accepted connection, you can start chatting here.
            </p>

            <button
              type="button"
              onClick={() => navigate("/discover")}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              <Users size={18} />
              Discover Companions
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-[#f5f8ff] px-3 py-5 pb-24 sm:px-5 sm:py-7 md:px-7 md:pb-8">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <section className="relative mb-6 overflow-hidden rounded-[28px] border border-[#c5d8ff] bg-gradient-to-br from-[#e4edff] via-[#d5e4ff] to-[#bcd3ff] p-6 shadow-sm shadow-blue-100/60 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#8eb4ff]/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 right-1/3 h-36 w-36 rounded-full bg-white/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3 py-1.5 text-xs font-semibold text-[#3765ad]">
                <Sparkles size={14} />
                Your connections, all in one place
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-[#172747] sm:text-4xl">
                Chats
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#526788] sm:text-base">
                Chat privately with your accepted companions and keep your conversations going.
              </p>
            </div>

            <div className="flex w-fit items-center gap-3 rounded-2xl border border-white/80 bg-white/65 px-4 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563eb] text-white">
                <MessageCircle size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold leading-tight text-[#172747]">
                  {matches.length}
                </p>
                <p className="mt-1 text-xs font-medium text-[#647797]">
                  Connections
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span className="mt-0.5 font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        {/* Conversation list and active chat */}
        <section className="overflow-hidden rounded-[26px] border border-[#dfe7f5] bg-white shadow-[0_12px_40px_rgba(32,65,125,0.07)]">
          <div className="flex items-center justify-between border-b border-[#e8edf6] bg-white px-4 py-3 sm:px-5">
            <div>
              <h2 className="text-sm font-bold text-[#172747]">
                Your messages
              </h2>
              <p className="mt-0.5 text-xs text-[#8290a6]">
                Choose a connection to open a conversation
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf3ff] text-[#2563eb]">
              <MessageCircle size={18} />
            </div>
          </div>

          <div className="grid h-[65vh] min-h-[440px] max-h-[760px] grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] lg:grid-cols-[330px_minmax(0,1fr)]">
            <div
              className={`min-h-0 overflow-y-auto border-[#e8edf6] ${
                selectedCompanion
                  ? "hidden md:block md:border-r"
                  : "border-b md:border-b-0 md:border-r"
              }`}
            >
              <ChatList
                matches={matches}
                selectedUserId={selectedCompanion?.userId}
                onSelect={selectCompanion}
              />
            </div>

            <div className="min-h-0 min-w-0 overflow-hidden">
              {selectedCompanion ? (
                <ChatWindow
                  companion={selectedCompanion}
                  messages={messages}
                  meetups={meetups}
                  loading={loadingMessages}
                  sending={sending}
                  onSend={sendMessage}
                  onOpenMeetupModal={() => setShowMeetupModal(true)}
                  onMeetupAction={handleMeetupAction}
                  onOpenSos={(m) => setSosMeetup(m)}
                  onOpenReport={() => setShowReportModal(true)}
                  onBlockUser={() => setConfirmBlock(true)}
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-b from-white to-[#f7f9ff] px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf1ff] text-[#2563eb]">
                    <MessageCircle size={28} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#172747]">
                    Select a conversation
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#78869d]">
                    Choose one of your connections to view messages and continue chatting.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {showMeetupModal && selectedCompanion && (
        <MeetupScheduleModal
          companion={selectedCompanion}
          onClose={() => setShowMeetupModal(false)}
          onScheduled={async () => {
            await loadCompanionMeetups(selectedCompanion.userId);
            await loadConversation(selectedCompanion.userId);
          }}
        />
      )}

      {sosMeetup && (
        <SosModal meetup={sosMeetup} onClose={() => setSosMeetup(null)} />
      )}

      {showReportModal && selectedCompanion && (
        <ReportUserModal
          companion={selectedCompanion}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {emergencyModalMeetupId && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Add Emergency Contact First
              </h2>
              <button
                type="button"
                onClick={() => setEmergencyModalMeetupId(null)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <EmergencyContactsSection
              compact
              onSaved={async () => {
                const mId = emergencyModalMeetupId;
                setEmergencyModalMeetupId(null);
                await meetupService.acceptMeetup(mId);
                if (selectedCompanion) {
                  await loadCompanionMeetups(selectedCompanion.userId);
                  await loadConversation(selectedCompanion.userId);
                }
              }}
            />
          </div>
        </div>
      )}

      {confirmBlock && selectedCompanion && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-extrabold text-slate-900">
              Block {selectedCompanion.fullName}?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Blocking stops all messages, hides profiles from each other in Discover, cancels pending meetups, and removes your match. You can unblock later from Settings.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                disabled={blocking}
                onClick={() => setConfirmBlock(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={blocking}
                onClick={handleConfirmBlock}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {blocking ? "Blocking..." : "Confirm Block"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}