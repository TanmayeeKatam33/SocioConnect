export default function Loader({
  text = "Loading...",
  fullScreen = false,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center px-4 ${
        fullScreen
          ? "min-h-screen bg-[#f8faff]"
          : "min-h-[200px] bg-transparent"
      }`}
    >
      <div className="text-center">
        {/* Animated blue spinner */}
        <div className="relative mx-auto h-12 w-12">
          <div className="absolute inset-0 rounded-full border-4 border-[#dbe6fb]" />

          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#2563eb] border-r-[#60a5fa]" />
        </div>

        {/* Loading text */}
        <p className="mt-5 text-sm font-semibold text-slate-600">
          {text}
        </p>

        {/* Subtle accent */}
        <div className="mx-auto mt-3 h-1 w-12 overflow-hidden rounded-full bg-[#e8f0ff]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#60a5fa]" />
        </div>
      </div>
    </div>
  );
}