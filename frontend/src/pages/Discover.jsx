import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Check,
  MapPin,
  MessageCircle,
  RotateCcw,
  Send,
  Star,
  X,
} from "lucide-react";
import discoverService from "../services/discoverService";
import { resolveMediaUrl } from "../utils/media";
import useAuth from "../hooks/useAuth";
import NewUserBadge from "../components/common/NewUserBadge";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const AVATAR_COLORS = ["#bcd3ff", "#ffe08a", "#ffc7d9", "#bfe6d4"];

function initialsOf(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "?"
  );
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function errorMessage(err, fallback) {
  return err?.response?.data?.message || fallback;
}

function firstName(name = "") {
  return name.split(" ")[0] || name;
}

/* ------------------------------------------------------------------ */
/*  Shared pieces                                                      */
/* ------------------------------------------------------------------ */

function Photo({ profile, className = "" }) {
  return profile.profileImageUrl ? (
    <img
      src={resolveMediaUrl(profile.profileImageUrl)}
      alt={profile.fullName}
      className={`h-full w-full object-cover ${className}`}
    />
  ) : (
    <div
      className={`flex h-full w-full items-center justify-center font-display text-5xl font-extrabold text-[#0f1b33]/70 ${className}`}
      style={{ background: AVATAR_COLORS[profile.id % AVATAR_COLORS.length] }}
    >
      {initialsOf(profile.fullName)}
    </div>
  );
}

function MatchRing({ value }) {
  const pct = Math.max(0, Math.min(100, Math.round(value || 0)));
  const R = 22;
  const C = 2 * Math.PI * R;

  return (
    <div
      className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg"
      title={`${pct}% match`}
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
        <circle cx="28" cy="28" r={R} fill="none" stroke="#e8f0ff" strokeWidth="5" />
        <circle
          cx="28"
          cy="28"
          r={R}
          fill="none"
          stroke="#2563eb"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
        />
      </svg>
      <span className="relative font-display text-sm font-extrabold text-[#0f1b33]">
        {pct}%
      </span>
    </div>
  );
}

function Meter({ label, value, max, suffix = "" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-semibold text-[#0f1b33]">
          {Math.round(value)}
          {suffix || `/${max}`}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#e8f0ff]">
        <div
          className="h-full rounded-full bg-[#2563eb] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function Rating({ profile }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
      <Star size={13} className="fill-[#ffb800] text-[#ffb800]" />
      {Number(profile.averageRating || 0).toFixed(1)}
      <span className="font-normal text-slate-400">
        ({profile.reviewCount || 0})
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Compact grid card                                                  */
/* ------------------------------------------------------------------ */

function ProfileCard({ profile, index, leaving, busy, onOpen, onAct }) {
  const common = profile.commonInterests || [];
  const ordered = [
    ...common,
    ...(profile.interests || []).filter((i) => !common.includes(i)),
  ];
  const shown = ordered.slice(0, 3);
  const extra = ordered.length - shown.length;

  return (
    <article
      className={`card-rise flex flex-col overflow-hidden rounded-2xl border border-[#dbe6fb] bg-white transition duration-300 hover:border-[#bcd3ff] hover:shadow-[0_14px_30px_-18px_rgba(37,99,235,0.45)] ${
        leaving ? "scale-95 opacity-0" : "scale-100 opacity-100"
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${profile.fullName}'s full profile`}
        className="relative block h-36 w-full overflow-hidden text-left"
      >
        <Photo profile={profile} />
        <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#2563eb] shadow">
          {Math.round(profile.compatibilityScore || 0)}% match
        </span>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <button type="button" onClick={onOpen} className="text-left">
          <h2 className="flex items-center gap-1.5 font-display text-lg font-bold leading-tight text-[#0f1b33]">
            <span className="truncate">
              {profile.fullName}
              {profile.age ? `, ${profile.age}` : ""}
            </span>
            {profile.verified && (
              <BadgeCheck
                size={17}
                className="shrink-0 text-[#2563eb]"
                aria-label="Verified"
              />
            )}
          </h2>
        </button>

        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
          <MapPin size={12} className="shrink-0" />
          <span className="truncate">
            {profile.city || "Location unavailable"}
            {profile.distanceKm != null &&
              ` · ${Number(profile.distanceKm).toFixed(1)} km`}
          </span>
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Rating profile={profile} />
          {profile.availableNow && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              {profile.availabilityLabel || "Available now · Current slot"}
            </span>
          )}
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            Trust {Math.round(profile.trustScore || 0)}%
          </span>
          {profile.isNewUser === true && <NewUserBadge />}
        </div>

        <div className="mt-3 flex h-6 gap-1.5 overflow-hidden">
          {shown.map((i) => (
            <span
              key={i}
              className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
                common.includes(i)
                  ? "bg-[#2563eb] text-white"
                  : "bg-[#e8f0ff] text-[#1e40af]"
              }`}
            >
              {i}
            </span>
          ))}
          {extra > 0 && (
            <span className="whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              +{extra}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 pt-1">
          {profile.isMatch ? (
            <Link
              to={`/chats/${profile.id}`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
            >
              <MessageCircle size={16} />
              Chat
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onAct("skip")}
                disabled={busy}
                aria-label={`Skip ${profile.fullName}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-90 disabled:opacity-60"
              >
                <X size={18} />
              </button>

              <button
                type="button"
                onClick={() => onAct("like")}
                disabled={busy}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-semibold text-white transition hover:bg-[#1d4ed8] active:scale-95 disabled:opacity-60"
              >
                <Send size={15} />
                Send request
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-[#dbe6fb] bg-white">
      <div className="h-36 bg-[#e8f0ff]" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 rounded bg-[#e8f0ff]" />
        <div className="h-3 w-1/2 rounded bg-[#e8f0ff]" />
        <div className="h-3 w-3/4 rounded bg-[#e8f0ff]" />
        <div className="h-10 w-full rounded-xl bg-[#e8f0ff]" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Full profile dialog                                                */
/* ------------------------------------------------------------------ */

function ProfileDialog({ profile, busy, onClose, onAct }) {
  const closeRef = useRef(null);
  const common = profile.commonInterests || [];
  const others = (profile.interests || []).filter((i) => !common.includes(i));

  useEffect(() => {
    closeRef.current?.focus();
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0f1b33]/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${profile.fullName}'s profile`}
        className="rise relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow transition hover:text-[#0f1b33]"
        >
          <X size={18} />
        </button>

        <div className="relative h-56">
          <Photo profile={profile} />
          <div className="absolute right-4 top-4">
            <MatchRing value={profile.compatibilityScore} />
          </div>
        </div>

        <div className="p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-[#0f1b33]">
            {profile.fullName}
            {profile.age ? `, ${profile.age}` : ""}
            {profile.verified && (
              <BadgeCheck size={22} className="text-[#2563eb]" aria-label="Verified" />
            )}
          </h2>

          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin size={14} />
            {profile.city || "Location unavailable"}
            {profile.distanceKm != null &&
              ` · ${Number(profile.distanceKm).toFixed(1)} km away`}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Rating profile={profile} />
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Trust {Math.round(profile.trustScore || 0)}%
            </span>
            {profile.availableNow && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {profile.availabilityLabel || "Available now · Current slot"}
              </span>
            )}
            {profile.isNewUser === true && <NewUserBadge />}
          </div>

          {profile.bio && (
            <p className="mt-4 leading-7 text-slate-600">{profile.bio}</p>
          )}

          {(common.length > 0 || others.length > 0) && (
            <div className="mt-5">
              {common.length > 0 && (
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  You both like
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {common.map((i) => (
                  <span
                    key={`c-${i}`}
                    className="rounded-full bg-[#2563eb] px-3 py-1 text-sm font-medium text-white"
                  >
                    {i}
                  </span>
                ))}
                {others.map((i) => (
                  <span
                    key={`o-${i}`}
                    className="rounded-full bg-[#e8f0ff] px-3 py-1 text-sm text-[#1e40af]"
                  >
                    {i}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3 rounded-2xl bg-[#f1f6ff] p-4">
            <p className="font-display text-sm font-bold text-[#0f1b33]">
              Why this match?
            </p>
            <Meter label="Shared interests (40%)" value={profile.interestScore || 0} max={40} />
            <Meter label="Geographical proximity (30%)" value={profile.distanceScore || 0} max={30} />
            <Meter label="Availability overlap (30%)" value={profile.availabilityScore || 0} max={30} />
          </div>

          <div className="mt-6 flex items-center gap-3">
            {profile.isMatch ? (
              <Link
                to={`/chats/${profile.id}`}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <MessageCircle size={17} /> Chat
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onAct("skip")}
                  disabled={busy}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-95 disabled:opacity-60"
                >
                  <X size={16} /> Skip
                </button>
                <button
                  type="button"
                  onClick={() => onAct("like")}
                  disabled={busy}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] font-semibold text-white transition hover:bg-[#1d4ed8] active:scale-95 disabled:opacity-60"
                >
                  <Send size={17} /> Send request
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Discover() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sameGenderOnly, setSameGenderOnly] = useState(false);
  const [genderFilter, setGenderFilter] = useState("");
  const [availableNowOnly, setAvailableNowOnly] = useState(false);
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [leaving, setLeaving] = useState({}); // { [id]: true }
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState(null); // { type, profile, index }
  const noticeTimer = useRef(null);

  const selected = profiles.find((p) => p.id === selectedId) || null;
  const userGenderMissing =
    !user?.gender ||
    user.gender.trim().toLowerCase() === "prefer not to say";

  const loadProfiles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await discoverService.getProfiles({
        sameGender: sameGenderOnly,
        gender: !sameGenderOnly ? genderFilter : "",
        availableNow: availableNowOnly,
      });
      setProfiles(data || []);
    } catch (err) {
      setError(errorMessage(err, "Unable to load companion recommendations."));
    } finally {
      setLoading(false);
    }
  }, [sameGenderOnly, genderFilter, availableNowOnly]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  useEffect(() => {
    if (!availableNowOnly) return undefined;
    const refreshId = window.setInterval(() => loadProfiles(), 60000);
    return () => window.clearInterval(refreshId);
  }, [availableNowOnly, loadProfiles]);

  const showNotice = useCallback((n) => {
    clearTimeout(noticeTimer.current);
    setNotice(n);
    noticeTimer.current = setTimeout(() => setNotice(null), 6000);
  }, []);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  async function act(kind, profile) {
    if (busyIds.has(profile.id)) return;

    setBusyIds((prev) => new Set(prev).add(profile.id));
    setError("");

    try {
      if (kind === "like") {
        await discoverService.sendConnectionRequest(profile.id);
      } else {
        await discoverService.skipProfile(profile.id);
      }

      const index = profiles.findIndex((p) => p.id === profile.id);

      setSelectedId(null);
      setLeaving((l) => ({ ...l, [profile.id]: true }));
      await wait(260);

      setProfiles((prev) => prev.filter((p) => p.id !== profile.id));
      setLeaving((l) => {
        const { [profile.id]: _removed, ...rest } = l;
        return rest;
      });
      showNotice({ type: kind, profile, index });
    } catch (err) {
      setError(
        errorMessage(
          err,
          kind === "like"
            ? "Unable to send connection request."
            : "Unable to skip this profile."
        )
      );
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(profile.id);
        return next;
      });
    }
  }

  async function undoSkip() {
    if (!notice || notice.type !== "skip") return;
    const { profile, index } = notice;

    try {
      await discoverService.removeSkip(profile.id);
      setProfiles((prev) => {
        const next = [...prev];
        next.splice(Math.min(index, next.length), 0, profile);
        return next;
      });
      setNotice(null);
    } catch (err) {
      setError(errorMessage(err, "Unable to undo skip."));
    }
  }

  return (
    <div className="px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#0f1b33]">
              Discover
            </h1>
            <p className="mt-1 text-slate-500">
              {loading
                ? "Finding people who share your interests..."
                : profiles.length > 0
                ? `${profiles.length} ${
                    profiles.length === 1 ? "person" : "people"
                  } ${availableNowOnly ? "available to meet now" : "matched by compatibility"}.`
                : "People who share your interests will show up here."}
            </p>
          </div>

          {!loading && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={sameGenderOnly}
                onClick={() => {
                  setSameGenderOnly((prev) => {
                    const next = !prev;
                    if (next) setGenderFilter("");
                    return next;
                  });
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
                  sameGenderOnly
                    ? "border-[#2563eb] bg-[#2563eb] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-[#2563eb] hover:text-[#2563eb]"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    sameGenderOnly ? "bg-[#ffd24d]" : "bg-slate-300"
                  }`}
                />
                Show people of the same gender
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={availableNowOnly}
                onClick={() => setAvailableNowOnly((value) => !value)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                  availableNowOnly
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${availableNowOnly ? "bg-white" : "bg-emerald-500"}`} />
                Available Now
              </button>

              {!sameGenderOnly && (
                <select
                  aria-label="Filter by gender"
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 outline-none transition hover:border-[#2563eb] focus:border-[#2563eb]"
                >
                  <option value="">All genders</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              )}

              {(sameGenderOnly || genderFilter || availableNowOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setSameGenderOnly(false);
                    setGenderFilter("");
                    setAvailableNowOnly(false);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-50"
                >
                  Clear filter
                </button>
              )}

              {profiles.length > 0 && (
                <button
                  type="button"
                  onClick={loadProfiles}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-[#2563eb] hover:text-[#2563eb] active:scale-95"
                >
                  <RotateCcw size={15} /> Refresh
                </button>
              )}
            </div>
          )}
        </header>

        {sameGenderOnly && userGenderMissing && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
            <span>
              Your profile gender is currently unspecified or set to &ldquo;Prefer not to say&rdquo;. Update your gender in Settings to see same-gender matches.
            </span>
            <Link
              to="/settings"
              className="font-semibold text-[#2563eb] underline underline-offset-2"
            >
              Update in Settings
            </Link>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss"
              className="shrink-0 text-red-400 hover:text-red-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-10 text-center shadow-[0_24px_50px_-28px_rgba(37,99,235,0.35)]">
            <h2 className="font-display text-xl font-extrabold text-[#0f1b33]">
              You're all caught up
            </h2>
            <p className="mt-2 text-slate-500">
              No more recommendations right now. Add more interests to your
              profile to see more people, or check back soon.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={loadProfiles} className="btn-primary">
                Refresh
              </button>
              <Link to="/profile" className="btn-outline">
                Edit my interests
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {profiles.map((p, i) => (
              <ProfileCard
                key={p.id}
                profile={p}
                index={i}
                leaving={!!leaving[p.id]}
                busy={busyIds.has(p.id)}
                onOpen={() => setSelectedId(p.id)}
                onAct={(kind) => act(kind, p)}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <ProfileDialog
          profile={selected}
          busy={busyIds.has(selected.id)}
          onClose={() => setSelectedId(null)}
          onAct={(kind) => act(kind, selected)}
        />
      )}

      {/* Feedback toast */}
      {notice && (
        <div
          role="status"
          className="rise fixed bottom-24 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-[#0f1b33] px-4 py-3 text-sm text-white shadow-xl md:bottom-8"
        >
          {notice.type === "like" ? (
            <>
              <span className="inline-flex items-center gap-2">
                <Check size={16} className="text-emerald-400" />
                Request sent to {firstName(notice.profile.fullName)}
              </span>
              <Link
                to="/requests"
                className="font-semibold text-[#ffd24d] underline underline-offset-2"
              >
                View
              </Link>
            </>
          ) : (
            <>
              <span>Skipped {firstName(notice.profile.fullName)}</span>
              <button
                type="button"
                onClick={undoSkip}
                className="inline-flex items-center gap-1.5 font-semibold text-[#ffd24d]"
              >
                <RotateCcw size={14} /> Undo
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
