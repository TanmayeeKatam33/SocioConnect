import { NavLink } from "react-router-dom";
import {
  Compass,
  Inbox,
  Heart,
  MessageCircle,
  Calendar,
  User,
  Star,
  Settings,
  Info,
} from "lucide-react";

const navigationItems = [
  { name: "Discover", path: "/discover", icon: Compass },
  { name: "Requests", path: "/requests", icon: Inbox },
  { name: "Matches", path: "/matches", icon: Heart },
  { name: "Chats", path: "/chats", icon: MessageCircle },
  { name: "Meetups", path: "/meetups", icon: Calendar },
  { name: "Profile", path: "/profile", icon: User },
  { name: "Reviews", path: "/reviews", icon: Star },
  { name: "Settings", path: "/settings", icon: Settings },
];

function DesktopLink({ to, icon: Icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
          isActive
            ? "bg-[#eaf1ff] text-[#2563eb] shadow-sm shadow-blue-100/60"
            : "text-[#66738b] hover:bg-[#f3f6fc] hover:text-[#172747]"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-r-full bg-[#2563eb]" />
          )}
          <Icon
            size={19}
            strokeWidth={isActive ? 2.5 : 1.9}
            className={`shrink-0 transition-transform duration-200 ${
              isActive ? "" : "group-hover:scale-110"
            }`}
          />
          <span>{children}</span>
          {isActive && (
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
          )}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#e5ebf6] bg-white/50 md:block">
        <nav
          className="sticky top-[72px] flex max-h-[calc(100vh-72px)] flex-col gap-1 overflow-y-auto px-4 py-6"
          aria-label="Main navigation"
        >
          <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa6ba]">
            Workspace
          </p>

          {navigationItems.slice(0, 5).map((item) => (
            <DesktopLink
              key={item.path}
              to={item.path}
              icon={item.icon}
            >
              {item.name}
            </DesktopLink>
          ))}

          <p className="mb-2 mt-7 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa6ba]">
            Your space
          </p>

          {navigationItems.slice(5).map((item) => (
            <DesktopLink
              key={item.path}
              to={item.path}
              icon={item.icon}
            >
              {item.name}
            </DesktopLink>
          ))}

          <div className="my-4 border-t border-[#e5ebf6]" />

          <DesktopLink to="/about" icon={Info}>
            About SocioConnect
          </DesktopLink>

          <div className="mt-8 rounded-2xl border border-[#e1eaff] bg-gradient-to-br from-[#f0f5ff] to-[#fbfcff] p-4">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#2563eb] shadow-sm">
              <Heart size={18} />
            </div>
            <p className="font-display text-sm font-bold text-[#172747]">
              Better connections start here.
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#71809a]">
              Find your people, share interests, and build meaningful friendships.
            </p>
          </div>
        </nav>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e3eaf6] bg-white/95 shadow-[0_-5px_24px_rgba(20,40,80,0.06)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
          {[navigationItems[0], navigationItems[2], navigationItems[3], navigationItems[4], navigationItems[5]].map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors ${
                  isActive ? "text-[#2563eb]" : "text-[#8290a6]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -top-1 h-[3px] w-7 rounded-full bg-[#2563eb]" />
                  )}
                  <span
                    className={`flex h-8 w-11 items-center justify-center rounded-xl transition-colors ${
                      isActive ? "bg-[#eaf1ff]" : ""
                    }`}
                  >
                    <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
                  </span>
                  <span className="max-w-full truncate">{name}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}