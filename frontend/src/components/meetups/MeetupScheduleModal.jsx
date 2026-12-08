import { useState } from "react";
import { Calendar, Clock, MapPin, X } from "lucide-react";
import meetupService from "../../services/meetupService";
import EmergencyContactsSection from "../safety/EmergencyContactsSection";
import { formatLocalDateInput, parseLocalDateTime } from "../../utils/datetime";

export default function MeetupScheduleModal({ companion, onScheduled, onClose }) {
  const [meetupDate, setMeetupDate] = useState("");
  const [meetupTime, setMeetupTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [needsEmergencyContact, setNeedsEmergencyContact] = useState(false);
  const [error, setError] = useState("");

  const todayStr = formatLocalDateInput();

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    if (!meetupDate || !meetupTime) {
      setError("Please select both a meetup date and time.");
      return;
    }
    const chosen = parseLocalDateTime(meetupDate, meetupTime);
    if (!chosen || chosen <= new Date()) {
      setError("Meetup date and time must be in the future.");
      return;
    }
    if (!location.trim()) {
      setError("Please enter a meetup location or place.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const created = await meetupService.proposeMeetup(companion.userId, {
        meetupDate,
        meetupTime,
        location: location.trim(),
        description: description.trim(),
      });
      onScheduled?.(created);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || "Unable to schedule meetup.";
      if (msg.includes("EMERGENCY_CONTACT_REQUIRED")) {
        setNeedsEmergencyContact(true);
        setError("");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Schedule meetup with ${companion.fullName}`}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Schedule a Meetup
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Send a meetup invitation to {companion.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {needsEmergencyContact ? (
          <div className="mt-5 space-y-4">
            <EmergencyContactsSection
              compact
              onSaved={() => {
                setNeedsEmergencyContact(false);
              }}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Calendar size={13} /> Meetup Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={meetupDate}
                  onChange={(e) => {
                    setMeetupDate(e.target.value);
                    setError("");
                  }}
                  className="w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Clock size={13} /> Meetup Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={meetupTime}
                  onChange={(e) => {
                    setMeetupTime(e.target.value);
                    setError("");
                  }}
                  className="w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <MapPin size={13} /> Meetup Location / Place <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={255}
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setError("");
                }}
                placeholder="e.g. Blue Tokai Coffee, Jubilee Hills"
                className="w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Optional description or note
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Let's grab coffee and chat about hiking trails."
                className="w-full resize-none rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:bg-white"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-[#2563eb] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-60"
              >
                {submitting ? "Sending invite..." : "Send Meetup Invite"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
