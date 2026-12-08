import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";

export default function Auth({ signup = false }) {
  const nav = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8faff] text-[#0f1b33]">
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#dbeafe] opacity-70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#bfdbfe] opacity-60 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 md:px-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Brand />

          <Link
            to="/"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#2563eb] transition hover:bg-[#e8f0ff]"
          >
            ← Back to Home
          </Link>
        </header>

        {/* Main content */}
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white shadow-[0_25px_70px_-30px_rgba(37,99,235,0.3)] lg:grid-cols-2">
            {/* Left welcome panel */}
            <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0f1b33] p-10 text-white lg:flex xl:p-12">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
              <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[40px] border-white/5" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-blue-100">
                  <span className="h-2 w-2 rounded-full bg-[#ffd24d]" />
                  Your community awaits
                </span>

                <h1 className="mt-8 text-4xl font-extrabold leading-tight xl:text-5xl">
                  {signup ? (
                    <>
                      Never{" "}
                      <span className="rounded-lg bg-[#ffd24d] px-2 text-[#0f1b33]">
                        explore
                      </span>
                      <br />
                      alone.
                    </>
                  ) : (
                    <>
                      Welcome
                      <br />
                      <span className="rounded-lg bg-[#ffd24d] px-2 text-[#0f1b33]">
                        back.
                      </span>
                    </>
                  )}
                </h1>

                <p className="mt-6 max-w-sm leading-8 text-blue-100">
                  {signup
                    ? "Meet people who share your interests. Discover companions for travel, movies, fitness, cafés and the moments that matter."
                    : "Reconnect with your community, discover shared interests and continue making meaningful memories."}
                </p>
              </div>

              {/* Feature highlights */}
              <div className="relative mt-12 space-y-4">
                {[
                  {
                    icon: "🤝",
                    title: "Meaningful connections",
                    text: "Meet people with shared interests.",
                  },
                  {
                    icon: "🎯",
                    title: "Discover your match",
                    text: "Find companions for your activities.",
                  },
                  {
                    icon: "🛡️",
                    title: "Connect with consent",
                    text: "Chat after both people agree.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1d2e55] text-xl">
                      {item.icon}
                    </span>

                    <div>
                      <h3 className="font-bold">{item.title}</h3>
                      <p className="mt-1 text-sm text-blue-200">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="relative mt-10 text-sm text-blue-200">
                Find your people. Share your world.
              </p>
            </section>

            {/* Right form panel */}
            <section className="flex items-center px-6 py-10 sm:px-10 lg:px-12 xl:px-14">
              <div className="mx-auto w-full max-w-md">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f0ff] text-2xl">
                  {signup ? "👋" : "💙"}
                </div>

                <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb]">
                  {signup ? "Join the community" : "Welcome back"}
                </p>

                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f1b33]">
                  {signup ? "Create your account" : "Login to SocioConnect"}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {signup
                    ? "Create your profile and start discovering people who enjoy the things you love."
                    : "Enter your details to continue your SocioConnect journey."}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    nav(signup ? "/onboarding" : "/discover");
                  }}
                  className="mt-8 space-y-5"
                >
                  {signup && (
                    <label className="block text-sm font-semibold text-[#0f1b33]">
                      Full Name

                      <input
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        className="mt-2 w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-4 py-3.5 text-sm text-[#0f1b33] outline-none transition placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-blue-100"
                        required
                      />
                    </label>
                  )}

                  <label className="block text-sm font-semibold text-[#0f1b33]">
                    Email Address

                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-4 py-3.5 text-sm text-[#0f1b33] outline-none transition placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-blue-100"
                      required
                    />
                  </label>

                  {signup && (
                    <label className="block text-sm font-semibold text-[#0f1b33]">
                      Phone Number

                      <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Enter your phone number"
                        className="mt-2 w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-4 py-3.5 text-sm text-[#0f1b33] outline-none transition placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-blue-100"
                      />
                    </label>
                  )}

                  <label className="block text-sm font-semibold text-[#0f1b33]">
                    Password

                    <input
                      name="password"
                      type="password"
                      autoComplete={
                        signup ? "new-password" : "current-password"
                      }
                      placeholder="Enter your password"
                      className="mt-2 w-full rounded-xl border border-[#dbe6fb] bg-[#f8faff] px-4 py-3.5 text-sm text-[#0f1b33] outline-none transition placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:ring-4 focus:ring-blue-100"
                      required
                    />
                  </label>

                  {!signup && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="text-[#2563eb]">🔒</span>
                      Welcome back to your community.
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-5 py-3.5 font-bold text-white shadow-lg shadow-blue-200/70 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-200 active:scale-[0.98]"
                  >
                    {signup ? "Create Account" : "Login"}
                    <span aria-hidden="true">→</span>
                  </button>
                </form>

                <div className="my-7 flex items-center gap-4">
                  <div className="h-px flex-1 bg-[#dbe6fb]" />
                  <span className="text-[10px] font-bold tracking-[0.15em] text-slate-400">
                    {signup ? "ALREADY A MEMBER?" : "NEW TO SOCIOCONNECT?"}
                  </span>
                  <div className="h-px flex-1 bg-[#dbe6fb]" />
                </div>

                <p className="text-center text-sm text-slate-600">
                  {signup
                    ? "Already have an account? "
                    : "Don't have an account? "}

                  <Link
                    to={signup ? "/login" : "/signup"}
                    className="font-bold text-[#2563eb] transition hover:text-[#1d4ed8] hover:underline"
                  >
                    {signup ? "Login" : "Sign up"}
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </main>

        {/* Footer */}
        <footer className="py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} SocioConnect. Connect through shared
          experiences.
        </footer>
      </div>
    </div>
  );
}