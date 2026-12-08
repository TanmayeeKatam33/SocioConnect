export default function MessageBubble({ message }) {
  const isMine = message.mine;

  function formatTime(date) {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div
      className={`flex w-full ${
        isMine ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[78%] md:max-w-[65%] ${
          isMine
            ? "rounded-br-md bg-gradient-to-br from-[#3478f6] to-[#2563eb] text-white shadow-blue-200/50"
            : "rounded-bl-md border border-[#e3eaf6] bg-white text-[#243552] shadow-slate-200/40"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-6">
          {message.message}
        </p>

        <div
          className={`mt-1.5 flex items-center justify-end gap-1.5 text-[10px] ${
            isMine ? "text-blue-100" : "text-[#98a5ba]"
          }`}
        >
          <span>{formatTime(message.sentAt)}</span>

          {isMine && (
            <span
              title={message.readAt ? "Read" : "Sent"}
              aria-label={message.readAt ? "Read" : "Sent"}
              className="font-semibold tracking-[-2px]"
            >
              {message.readAt ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}