import {
  Compass,
  Heart,
  MessageCircle,
  User,
  Star,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import Brand from "./Brand";

const links = [
  ["/discover", "Discover", Compass],
  ["/matches", "Matches", Heart],
  ["/chats", "Chats", MessageCircle],
  ["/profile", "Profile", User],
  ["/reviews", "Reviews", Star],
  ["/settings", "Settings", Settings],
];

export default function AppLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#f8faff] md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dbe6fb] bg-white px-4 py-3 md:hidden">
        <Brand />

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dbe6fb] text-slate-600 transition hover:bg-[#eff6ff] hover:text-[#2563eb] focus:outline-none focus:ring-4 focus:ring-[#dbeafe]"
        >
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* Mobile navigation backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-30 bg-slate-900/20 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#dbe6fb] bg-white p-5 shadow-[0_10px_35px_rgba(37,99,235,0.08)] transition-transform duration-300 md:sticky md:top-0 md:z-10 md:h-screen md:w-auto md:translate-x-0 md:shadow-none ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand and mobile close button */}
        <div className="flex items-center justify-between">
          <Brand />

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-slate-500 hover:bg-[#eff6ff] hover:text-[#2563eb] md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation heading */}
        <div className="mb-3 mt-10 px-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Main Menu
          </p>
        </div>

        <nav className="space-y-1.5" aria-label="Main navigation">
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-semibold transition duration-200 ${
                  isActive
                    ? "border-[#dbeafe] bg-[#eff6ff] text-[#2563eb] shadow-sm"
                    : "border-transparent text-slate-600 hover:border-[#e8effc] hover:bg-[#f8faff] hover:text-[#2563eb]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                      isActive
                        ? "bg-white text-[#2563eb] shadow-sm"
                        : "bg-transparent text-slate-400 group-hover:text-[#2563eb]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                  </span>

                  <span>{label}</span>

                  {label === "Chats" && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2563eb] px-1.5 text-[10px] font-bold text-white">
                      2
                    </span>
                  )}

                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Community card */}
        <div className="mt-8 rounded-2xl border border-[#dbe6fb] bg-gradient-to-br from-[#eff6ff] to-white p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
            💙
          </div>

          <p className="mt-3 text-sm font-bold text-slate-800">
            Find your people
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Discover companions who share your interests.
          </p>
        </div>

        {/* Logout */}
        <div className="mt-auto border-t border-[#e8effc] pt-5">
          <NavLink
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg">
              <LogOut size={18} />
            </span>
            Logout
          </NavLink>

          <p className="mt-4 px-3 text-[11px] text-slate-400">
            © {new Date().getFullYear()} SocioConnect
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
}