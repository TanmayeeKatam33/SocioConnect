import { Heart } from "lucide-react";

export default function Brand() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dbe6fb] bg-[#eff6ff] text-[#2563eb] shadow-sm">
        <Heart
          size={22}
          strokeWidth={2.5}
          fill="#2563eb"
          aria-hidden="true"
        />
      </span>

      <span className="text-lg font-extrabold tracking-tight text-slate-800">
        Socio<span className="text-[#2563eb]">Connect</span>
      </span>
    </div>
  );
}