import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import FaceVerificationStep from "../components/auth/FaceVerificationStep";

const REGISTRATION_DRAFT_KEY = "socioconnect_registration_draft";
const REGISTRATION_DRAFT_TTL = 24 * 60 * 60 * 1000;

function loadRegistrationDraft() {
  try {
    const savedDraft = JSON.parse(
      localStorage.getItem(REGISTRATION_DRAFT_KEY)
    );

    if (
      !savedDraft ||
      !savedDraft.expiresAt ||
      savedDraft.expiresAt < Date.now()
    ) {
      localStorage.removeItem(REGISTRATION_DRAFT_KEY);
      return null;
    }

    return savedDraft;
  } catch {
    localStorage.removeItem(REGISTRATION_DRAFT_KEY);
    return null;
  }
}

export default function Register() {
  const navigate = useNavigate();
  const { register, isAuthenticated, user, loading: authLoading } = useAuth();
  const draft = loadRegistrationDraft();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: draft?.fullName || "",
    email: draft?.email || "",
    phone: draft?.phone || "",
    password: "",
    confirmPassword: "",
  });

  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState("");

  useEffect(() => {
    const safeDraft = { fullName: form.fullName, email: form.email, phone: form.phone, expiresAt: Date.now() + REGISTRATION_DRAFT_TTL };
    localStorage.setItem(REGISTRATION_DRAFT_KEY, JSON.stringify(safeDraft));
  }, [form.fullName, form.email, form.phone]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  function validateStep1() {
    const fullName = form.fullName.trim();
    const email = form.email.trim();

    if (!fullName) {
      setError("Please enter your full name.");
      return false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }

    if (form.password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return false;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return false;
    }

    return true;
  }

  function handleContinueToVerification(event) {
    event.preventDefault();
    if (!validateStep1()) return;
    setError("");
    setStep(2);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    const hasVerificationSubmission = Boolean(
      verificationResult?.sessionToken &&
        (verificationResult?.verified || verificationResult?.pendingServerVerification)
    );
    if (!hasVerificationSubmission) {
      setError(
        "Please upload your profile photo, provide consent, and complete the live selfie submission before creating your account."
      );
      return;
    }

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();

    setError("");
    setLoading(true);

    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      await register({
        fullName,
        email,
        phone,
        password: form.password,
        verificationSessionToken: verificationResult.sessionToken,
      });

      sessionStorage.setItem("socioconnect_pending_registration_email", email);
      if (verificationResult.photoUrl) {
        sessionStorage.setItem("socioconnect_pending_photo_url", verificationResult.photoUrl);
      }

      navigate(`/verify-email?email=${encodeURIComponent(email)}`, {
        replace: true,
      });
    } catch (err) {
      console.error("Registration error:", err);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const emailValid =
    form.email.trim() !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  const passwordsMatch =
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;

  const passwordStrength =
    form.password.length >= 10
      ? "Great"
      : form.password.length >= 6
        ? "Good"
        : form.password.length > 0
          ? "Too short"
          : "At least 6 characters";

  const inputClass = (field) =>
    `min-w-0 w-full rounded-xl border bg-[#FAFCFF] px-4 py-3.5 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60 ${
      focusedField === field
        ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
        : "border-[#D8E3F5] hover:border-[#A8C5F7]"
    }`;

  if (!authLoading && isAuthenticated) {
    return (
      <Navigate
        to={user?.profileCompleted ? "/discover" : "/onboarding"}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#F8FAFF] text-slate-700">
      <style>{`
        @keyframes registerFadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes registerFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        .register-fade-up {
          animation: registerFadeUp .55s ease-out both;
        }

        .register-delay-1 {
          animation-delay: .1s;
        }

        .register-delay-2 {
          animation-delay: .2s;
        }

        .register-float {
          animation: registerFloat 5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .register-fade-up,
          .register-float {
            animation: none;
          }
        }
      `}</style>

      {/* Navigation */}
      <header className="relative z-10 border-b border-[#E4ECFA] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-md shadow-blue-200 transition duration-300 group-hover:scale-105">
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
              Already have an account?
            </span>
            <Link
              to="/login"
              className="rounded-full border border-[#CFE0FF] px-4 py-2 font-semibold text-[#2563EB] transition hover:border-[#2563EB] hover:bg-[#EEF4FF]"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-12">
        {/* Decorative background shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-36 top-12 h-72 w-72 rounded-full bg-[#DBEAFE]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-[#FFF2BF]/50 blur-3xl"
        />

        {/* Welcome section — matches Login */}
        <section className="relative mx-auto w-full max-w-xl register-fade-up">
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
            Create your account and discover people, conversations, and
            communities that make you feel at home.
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

          <div className="register-float mt-7 hidden items-center gap-3 rounded-2xl border border-[#DCE8FC] bg-white/90 p-4 shadow-sm sm:flex">
            <div className="flex -space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#DBEAFE] text-sm font-bold text-[#1D4ED8]">
                S
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#FDE68A] text-sm font-bold text-amber-800">
                A
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#D1FAE5] text-sm font-bold text-emerald-700">
                M
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Your community is waiting
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Start your next chapter with a hello.
              </p>
            </div>
            <span className="ml-auto text-xl text-[#2563EB]" aria-hidden="true">
              ✦
            </span>
          </div>
        </section>

        {/* Registration form */}
        <section className="relative mx-auto w-full max-w-md register-fade-up register-delay-2">
          <div className="rounded-[28px] border border-[#DFE9FA] bg-white p-6 shadow-[0_20px_70px_rgba(37,99,235,0.10)] sm:p-9">
            <div className="mb-7">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DBEAFE] to-[#EFF6FF] text-[#2563EB] shadow-inner">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="10" cy="7" r="4" />
                  <path d="M19 8v6M16 11h6" />
                </svg>
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                {step === 1 ? "Create your account" : "Verify your identity"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {step === 1
                  ? "Step 1 of 2: Enter your account details."
                  : "Step 2 of 2: Upload your mandatory profile photo and complete live face verification."}
              </p>

              <div className="mt-4 flex gap-2">
                <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-[#2563EB]" : "bg-[#E7EDF8]"}`} />
                <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-[#2563EB]" : "bg-[#E7EDF8]"}`} />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                <span className="font-bold" aria-hidden="true">
                  !
                </span>
                <span>{error}</span>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleContinueToVerification} noValidate className="space-y-4">
              {/* Full name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 transition duration-200 ${
                    focusedField === "fullName"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] bg-[#FAFCFF] hover:border-[#A8C5F7]"
                  }`}
                >
                  <UserIcon
                    className={
                      focusedField === "fullName"
                        ? "text-[#2563EB]"
                        : "text-slate-400"
                    }
                  />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={form.fullName}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("fullName")}
                    onBlur={() => setFocusedField("")}
                    maxLength={100}
                    required
                    disabled={loading}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 transition duration-200 ${
                    focusedField === "email"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] bg-[#FAFCFF] hover:border-[#A8C5F7]"
                  }`}
                >
                  <MailIcon
                    className={
                      focusedField === "email"
                        ? "text-[#2563EB]"
                        : "text-slate-400"
                    }
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField("")}
                    required
                    disabled={loading}
                    aria-invalid={Boolean(form.email) && !emailValid}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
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

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Phone number{" "}
                  <span className="font-normal text-slate-400">
                    (optional)
                  </span>
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 transition duration-200 ${
                    focusedField === "phone"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] bg-[#FAFCFF] hover:border-[#A8C5F7]"
                  }`}
                >
                  <PhoneIcon
                    className={
                      focusedField === "phone"
                        ? "text-[#2563EB]"
                        : "text-slate-400"
                    }
                  />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField("")}
                    disabled={loading}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 transition duration-200 ${
                    focusedField === "password"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] bg-[#FAFCFF] hover:border-[#A8C5F7]"
                  }`}
                >
                  <LockIcon
                    className={
                      focusedField === "password"
                        ? "text-[#2563EB]"
                        : "text-slate-400"
                    }
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField("")}
                    minLength={6}
                    required
                    disabled={loading}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    disabled={loading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="shrink-0 rounded-lg p-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-[#E8F0FF] focus:outline-none focus:ring-2 focus:ring-[#BFDBFE]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8F0FF]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        form.password.length >= 10
                          ? "w-full bg-[#60A5FA]"
                          : form.password.length >= 6
                            ? "w-2/3 bg-[#FFD24D]"
                            : form.password.length > 0
                              ? "w-1/3 bg-[#FCA5A5]"
                              : "w-0"
                      }`}
                    />
                  </div>
                  <span className="text-xs text-slate-400">
                    {passwordStrength}
                  </span>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm password
                </label>
                <div
                  className={`flex items-center gap-3 rounded-xl border px-4 transition duration-200 ${
                    focusedField === "confirmPassword"
                      ? "border-[#60A5FA] bg-white ring-4 ring-[#DBEAFE]"
                      : "border-[#D8E3F5] bg-[#FAFCFF] hover:border-[#A8C5F7]"
                  }`}
                >
                  <LockIcon
                    className={
                      focusedField === "confirmPassword"
                        ? "text-[#2563EB]"
                        : "text-slate-400"
                    }
                  />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("confirmPassword")}
                    onBlur={() => setFocusedField("")}
                    required
                    disabled={loading}
                    aria-invalid={
                      Boolean(form.confirmPassword) && !passwordsMatch
                    }
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    disabled={loading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    className="shrink-0 rounded-lg p-1.5 text-xs font-semibold text-[#2563EB] transition hover:bg-[#E8F0FF] focus:outline-none focus:ring-2 focus:ring-[#BFDBFE]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {form.confirmPassword && (
                  <p
                    className={`mt-2 text-xs font-medium ${
                      passwordsMatch ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {passwordsMatch
                      ? "✓ Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}
              </div>

              {/* Continue to Face Verification */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3.5 font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.20)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-[0_12px_24px_rgba(37,99,235,0.25)] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                Continue to Photo & Face Verification
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
            </form>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <FaceVerificationStep
                  disabled={loading}
                  onVerified={(result) => {
                    setVerificationResult(result);
                    if (result?.photoUrl) sessionStorage.setItem("socioconnect_pending_photo_url", result.photoUrl);
                    setError("");
                  }}
                  onResetVerification={() => setVerificationResult(null)}
                />

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setError("");
                      setStep(1);
                    }}
                    className="rounded-xl border border-[#D8E3F5] bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-[#F8FAFF] disabled:opacity-60"
                  >
                    ← Back
                  </button>

                  <button
                    type="submit"
                    disabled={
                      loading ||
                      !(
                        verificationResult?.sessionToken &&
                        (verificationResult?.verified ||
                          verificationResult?.pendingServerVerification)
                      )
                    }
                    className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3.5 font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.20)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="h-5 w-5 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="opacity-25"
                          />
                          <path
                            d="M21 12a9 9 0 0 0-9-9"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                        Creating your account...
                      </>
                    ) : (
                      <>
                        Complete registration
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-5 w-5 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14m-6-6 6 6-6 6" />
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E7EDF8]" />
              <span className="text-[11px] font-semibold tracking-[0.12em] text-slate-400">
                ALREADY A MEMBER?
              </span>
              <div className="h-px flex-1 bg-[#E7EDF8]" />
            </div>

            <Link
              to="/login"
              className="flex w-full items-center justify-center rounded-xl border border-[#C9DCFF] bg-white px-4 py-3.5 font-semibold text-[#2563EB] transition duration-200 hover:border-[#93B9FF] hover:bg-[#F2F7FF] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE]"
            >
              Sign in to your account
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

function UserIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  );
}

function MailIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.35 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function LockIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}