import { useState } from "react";
import { Plus, Send } from "lucide-react";

export default function MessageInput({
  onSend,
  onOpenMeetup,
  sending = false,
}) {
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || sending) {
      return;
    }

    await onSend(trimmedMessage);

    setMessage("");
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSubmit(event);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 sm:gap-3"
    >
      <button
        type="button"
        onClick={onOpenMeetup}
        disabled={sending}
        aria-label="Schedule a meetup"
        title="Schedule a meetup"
        className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#cfe0ff] bg-[#eff6ff] text-[#2563eb] transition duration-200 hover:bg-[#dbeafe] focus:outline-none focus:ring-4 focus:ring-[#d5e4ff] disabled:opacity-45 sm:h-12 sm:w-12"
      >
        <Plus size={20} strokeWidth={2.4} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="rounded-2xl border border-[#dce5f3] bg-[#f7f9ff] transition focus-within:border-[#8eb4ff] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#eaf1ff]">
          <textarea
            value={message}
            onChange={(event) =>
              setMessage(event.target.value)
            }
            onKeyDown={handleKeyDown}
            disabled={sending}
            rows={1}
            maxLength={2000}
            placeholder="Write a message..."
            aria-label="Type your message"
            className="block max-h-32 min-h-[48px] w-full resize-y rounded-2xl bg-transparent px-4 py-3 text-sm leading-6 text-[#243552] outline-none placeholder:text-[#98a5ba] disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
          <p className="text-[10px] text-[#98a5ba]">
            Enter to send · Shift + Enter for a new line
          </p>

          <p
            className={`shrink-0 text-[10px] tabular-nums ${
              message.length >= 1900
                ? "font-semibold text-[#2563eb]"
                : "text-[#98a5ba]"
            }`}
          >
            {message.length}/2000
          </p>
        </div>
      </div>

      <button
        type="submit"
        disabled={
          sending ||
          message.trim().length === 0
        }
        className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-md shadow-blue-200/60 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#d5e4ff] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 sm:h-12 sm:w-12"
        aria-label="Send message"
        title="Send message"
      >
        {sending ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <Send size={19} strokeWidth={2.2} />
        )}
      </button>
    </form>
  );
}