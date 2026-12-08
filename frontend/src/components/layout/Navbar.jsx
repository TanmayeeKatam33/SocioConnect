
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, UserRound } from "lucide-react";
import Brand from "./Brand";
import useAuth from "../../hooks/useAuth";
import { resolveMediaUrl } from "../../utils/media";

function initialsOf(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const photoUrl = user?.profileImageUrl ? resolveMediaUrl(user.profileImageUrl) : "";
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [photoUrl]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e3eaf8] bg-white/90 shadow-[0_2px_16px_rgba(15,27,51,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand />

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/profile"
            aria-label="Open your profile"
            className="group flex items-center gap-2.5 rounded-2xl border border-transparent px-2 py-1.5 transition-all duration-200 hover:border-[#e3eaf8] hover:bg-[#f5f8ff] sm:px-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#c9dcff] to-[#e4d9ff] font-display text-sm font-bold text-[#243d73] shadow-sm ring-1 ring-[#e4eaf6] transition-transform duration-200 group-hover:scale-105">
              {photoUrl && !photoFailed ? (
                <img
                  src={photoUrl}
                  alt={`${user?.fullName || "User"}'s profile`}
                  className="h-full w-full object-cover"
                  onError={() => setPhotoFailed(true)}
                />
              ) : user?.fullName ? (
                initialsOf(user.fullName)
              ) : (
                <UserRound size={18} />
              )}
            </span>

            <span className="hidden min-w-0 sm:block">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Signed in as
              </span>
              <span className="block max-w-[180px] truncate text-sm font-semibold text-[#172747] transition-colors group-hover:text-blue-700">
                {user?.fullName || "My profile"}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e3e8f2] bg-white px-3 py-2 text-sm font-semibold text-[#52617a] transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.98] sm:px-4"
          >
            <LogOut size={16} strokeWidth={2} />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
