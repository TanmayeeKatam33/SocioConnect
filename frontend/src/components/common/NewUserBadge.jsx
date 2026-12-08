import { Sparkles } from "lucide-react";

export default function NewUserBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#f5d56b] bg-[#fff4c2] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#946200] ${className}`}
      title="New SocioConnect member"
    >
      <Sparkles size={11} className="shrink-0" />
      NEW USER
    </span>
  );
}
