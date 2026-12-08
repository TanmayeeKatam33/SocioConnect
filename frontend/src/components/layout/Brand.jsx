import { Link } from "react-router-dom";

export default function Brand({ showText = true, to = "/discover" }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5"
      aria-label="SocioConnect"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563eb] font-display text-lg font-extrabold text-white shadow-md shadow-blue-300/50">
        S
      </span>

      {showText && (
        <span className="font-display text-xl font-extrabold text-[#0f1b33]">
          Socio<span className="text-[#2563eb]">Connect</span>
        </span>
      )}
    </Link>
  );
}
