import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();

  const { login, isAuthenticated, loading: authLoading } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const email = form.email.trim();

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      const data = await login(email, form.password);

      if (!data?.token) {
        throw new Error("Login response did not contain a token.");
      }

      // Always send successful logins to Discover.
      navigate("/discover", { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const emailValid =
    form.email.trim() !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  const passwordFilled = form.password.length > 0;

  if (!authLoading && isAuthenticated) {
    return (
      <Navigate
        to="/discover"
        replace
      />
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#F8FAFF] text-slate-700">
      <style>{`
        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes loginFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
        .login-fade-up {
          animation: loginFadeUp .55s ease-out both;
        }
        .login-delay-1 { animation-delay: .1s; }
        .login-delay-2 { animation-delay: .2s; }
        .login-float { animation: loginFloat 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .login-fade-up, .login-float { animation: none; }
        }
      `}</style>

      {/* Navigation */}
      <header className="relative z-10 border-b border-[#E4ECFA] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-md shadow-blue-200 transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 8v6M17 11h6" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#2563EB]">
              SocioConnect<span className="text-[#F0B929]">.</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-slate-500 sm:inline">
              Don't have an account?
            </span>
            <Link
              to="/signup"
              className="rounded-full border border-[#CFE0FF] px-4 py-2 font-semibold text-[#2563EB] transition hover:border-[#2563EB] hover:bg-[#EEF4FF]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-14">
        {/* Soft decorative shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-36 top-12 h-72 w-72 rounded-full bg-[#DBEAFE]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#FFF2BF]/50 blur-3xl"
        />

        {/* Welcome panel */}
        <section className="relative mx-auto w-full max-w-xl login-fade-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-white px-4 py-2 text-sm font-medium text-[#2563EB] shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#60A5FA] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3B82F6]" />
            </span>
            Your next connection starts here
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-800 sm:text-5xl lg:text-[3.5rem]">
            Find your people.
            <br />
            <span className="relative inline-block text-[#2563EB]">
              Build your circle.
              <svg
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2 w-full text-[#FFD24D]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M2 8 Q75 1 150 7 T298 5 L298 11 Q150 10 2 11Z" />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-500 sm:text-lg">
            Come back to the conversations, communities, and meaningful
            connections that make you feel at home.
          </p>

          {/* Feature cards */}
          <div className="mt-9 grid grid-cols-2 gap-4">
            <div className="group rounded-2xl border border-[#DCE8FC] bg-white p-4 shadow-[0_8px_25px_rgba(37,99,235,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(37,99,235,0.10)] sm:p-5">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2563EB] transition group-hover:bg-[#2563EB] group-hover:text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="8" r="3.5" />
                  <path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h4a4.5 4.5 0 0 1 4.5 4.5V20" />
                  <path d="M16 4.8a3.5 3.5 0 0 1 0 6.5M18 14.5a4.5 4.5 0 0 1 3.5 4.3V20" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800">Meet your people</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                Connect through shared interests.
              </p>
            </div>

            <div className="group rounded-2xl border border-[#F4E5AE] bg-[#FFFCF1] p-4 shadow-[0_8px_25px_rgba(234,179,8,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(234,179,8,0.12)] sm:p-5">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0B3] text-amber-700 transition group-hover:rotate-3">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  <path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11Z" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-800">Feel connected</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                Turn shared moments into friendships.
              </p>
            </div>
          </div>

          <div className="login-float mt-7 hidden items-center gap-3 rounded-2xl border border-[#DCE8FC] bg-white/90 p-4 shadow-sm sm:flex">
            <div className="flex -space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#DBEAFE] text-sm font-bold text-[#1D4ED8]">S</div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#FDE68A] text-sm font-bold text-amber-800">A</div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#D1FAE5] text-sm font-bold text-emerald-700">M</div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                A little closer to your community
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Your next chapter begins with a hello.
              </p>
            </div>
            <span className="ml-auto text-xl text-[#2563EB]" aria-hidden="true">✦</span>
          </div>
        </section>

        {/* Login form */}
        <section className="relative mx-auto w-full max-w-md login-fade-up login-delay-2">
          <div className="rounded-[28px] border border-[#DFE9FA] bg-white p-6 shadow-[0_20px_70px_rgba(37,99,235,0.10)] sm:p-9">
            <div className="mb-8">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DBEAFE] to-[#EFF6FF] text-[#2563EB] shadow-inner">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <rect x="4" y="10" width="16" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 1 1 8 0v3" />
                  <path d="M12 14v3" />
                </svg>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                Welcome back
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Sign in to pick up where you left off.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div
                  className={`flex items-center gap-3 rounded-xl border bg-[#FAFCFF] px-4 transition duration-200 ${
                    focusedField === "email"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] hover:border-[#A8C5F7]"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className={`h-5 w-5 shrink-0 ${focusedField === "email" ? "text-[#2563EB]" : "text-slate-400"}`}
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField("")}
                    disabled={loading}
                    aria-invalid={Boolean(form.email) && !emailValid}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />

                  {emailValid && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="h-5 w-5 shrink-0 text-emerald-500"
                      aria-label="Valid email"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  )}
                </div>

                {form.email && !emailValid && (
                  <p className="mt-2 text-xs text-amber-700">
                    Enter a valid email address.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div
                  className={`flex items-center gap-3 rounded-xl border bg-[#FAFCFF] px-4 transition duration-200 ${
                    focusedField === "password"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] hover:border-[#A8C5F7]"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className={`h-5 w-5 shrink-0 ${focusedField === "password" ? "text-[#2563EB]" : "text-slate-400"}`}
                    aria-hidden="true"
                  >
                    <rect x="4" y="10" width="16" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 1 1 8 0v3" />
                  </svg>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField("")}
                    disabled={loading}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-[#E8F0FF] hover:text-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#BFDBFE]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 5 9 7-.2.8-1 2.1-2.3 3.3M6.2 6.2C3.9 7.7 2.3 10 2 12c.5 2 4 7 10 7 1.2 0 2.3-.2 3.3-.7" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {passwordFilled && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8F0FF]">
                      <span className="block h-full w-full rounded-full bg-[#60A5FA]" />
                    </span>
                    <span className="text-xs text-slate-400">
                      Password entered
                    </span>
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="mt-0.5 h-5 w-5 shrink-0"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4m0 4h.01" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3.5 font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.20)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-[0_12px_24px_rgba(37,99,235,0.25)] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign in to your account
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true">
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E7EDF8]" />
              <span className="text-[11px] font-semibold tracking-[0.12em] text-slate-400">
                NEW TO SOCIOCONNECT?
              </span>
              <div className="h-px flex-1 bg-[#E7EDF8]" />
            </div>

            <Link
              to="/signup"
              className="flex w-full items-center justify-center rounded-xl border border-[#C9DCFF] bg-white px-4 py-3.5 font-semibold text-[#2563EB] transition duration-200 hover:border-[#93B9FF] hover:bg-[#F2F7FF] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE]"
            >
              Create a free account
            </Link>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            A welcoming community starts with you.
          </p>
        </section>
      </main>
    </div>
  );
}