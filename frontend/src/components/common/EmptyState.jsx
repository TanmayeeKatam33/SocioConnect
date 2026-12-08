export default function EmptyState({
  icon = "✨",
  title = "Nothing here yet",
  description = "There is nothing to display right now.",
  actionText,
  onAction,
}) {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-3xl bg-[#f8faff] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-8 text-center shadow-[0_12px_35px_rgba(37,99,235,0.08)] sm:p-10">
        {/* Icon */}
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#dbe6fb] bg-[#eff6ff] text-5xl">
          {icon}
        </div>

        {/* Heading */}
        <h2 className="mt-6 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
          {title}
        </h2>

        {/* Description */}
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
          {description}
        </p>

        {/* Optional action */}
        {actionText && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-6 py-3 font-semibold text-white shadow-md shadow-blue-200/60 transition duration-200 hover:bg-[#1d4ed8] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#bfdbfe] active:scale-[0.98]"
          >
            {actionText}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}