import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import userService from "../services/userService";
import { resolveMediaUrl } from "../utils/media";
import NewUserBadge from "../components/common/NewUserBadge";

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const viewingOtherUser = Boolean(userId);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data = viewingOtherUser
          ? await userService.getUserProfile(userId)
          : await userService.getMyProfile();

        if (active) {
          setProfile(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load profile. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [userId, viewingOtherUser]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8faff] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#2563eb]" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8faff] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[#dbe6fb] bg-white p-8 text-center shadow-lg shadow-blue-100/50">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f0ff] text-2xl">
            !
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Profile unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "We couldn't find this profile."}
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 rounded-xl bg-[#2563eb] px-6 py-3 font-semibold text-white transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const displayName = profile.fullName?.trim() || "Your Name";
  const age =
    profile.age !== null &&
    profile.age !== undefined &&
    profile.age !== ""
      ? profile.age
      : null;

  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : [];

  return (
    <div className="min-h-screen bg-[#f8faff] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-[#2563eb]"
        >
          <span aria-hidden="true">←</span>
          Back
        </button>

        <div className="overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white shadow-xl shadow-blue-100/40">
          {/* Cover banner */}
          <div className="relative h-36 overflow-hidden bg-gradient-to-r from-[#dbeafe] via-[#eff6ff] to-[#fff5d6] sm:h-44">
            <div className="absolute -right-8 -top-16 h-52 w-52 rounded-full border-[18px] border-white/40" />
            <div className="absolute right-16 top-10 h-16 w-16 rounded-full bg-[#ffd24d]/60 blur-sm" />
            <div className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#60a5fa] via-[#bfdbfe] to-[#ffd24d]" />
          </div>

          <div className="px-5 pb-7 sm:px-8 sm:pb-9 lg:px-10">
            {/* Profile details: normal document flow prevents overlap */}
            <div className="relative mt-5 flex flex-col gap-5 sm:mt-6 sm:flex-row sm:items-start sm:gap-6">
              {/* Profile image */}
              <div className="mx-auto h-28 w-28 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-[#e8f0ff] shadow-lg shadow-blue-100 sm:mx-0 sm:h-32 sm:w-32">
                {profile.profileImageUrl ? (
                  <img
                    src={resolveMediaUrl(profile.profileImageUrl)}
                    alt={`${displayName}'s profile`}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-5xl font-bold text-[#2563eb]">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Name, age and location */}
              <div className="min-w-0 flex-1 pt-2 text-center sm:pt-3 sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
                  <h1 className="max-w-full break-words text-2xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-3xl">
                    {displayName}
                    {age !== null && (
                      <span className="ml-2 inline-block whitespace-nowrap text-slate-600">
                        , {age}
                      </span>
                    )}
                  </h1>

                  {profile.verified && (
                    <span
                      title="Verified profile"
                      aria-label="Verified profile"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e8f0ff] text-sm font-bold text-[#2563eb]"
                    >
                      ✓
                    </span>
                  )}

                  {profile.isNewUser === true && <NewUserBadge />}
                </div>

                <p className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500 sm:justify-start">
                  <span aria-hidden="true">📍</span>
                  <span>{profile.city || "Location unavailable"}</span>
                </p>

                {profile.gender && (
                  <p className="mt-1 text-sm text-slate-400">
                    {profile.gender}
                  </p>
                )}
              </div>

              {/* Edit profile */}
              {!viewingOtherUser && (
                <button
                  type="button"
                  onClick={() => navigate("/settings")}
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-stretch rounded-xl border border-[#cfe0ff] bg-white px-5 py-3 text-sm font-semibold text-[#2563eb] transition hover:border-[#2563eb] hover:bg-[#f1f6ff] focus:outline-none focus:ring-4 focus:ring-blue-100 sm:self-auto"
                >
                  <span aria-hidden="true">✎</span>
                  Edit profile
                </button>
              )}
            </div>

            {/* Statistics */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <StatCard
                label="Trust score"
                value={`${Math.round(Number(profile.trustScore) || 0)}%`}
                icon="🛡️"
                accent="blue"
              />

              <StatCard
                label="Average rating"
                value={`${Number(profile.averageRating || 0).toFixed(1)} / 5`}
                icon="☆"
                accent="yellow"
              />

              <StatCard
                label="Reviews received"
                value={profile.reviewCount || 0}
                icon="♡"
                accent="blue"
              />
            </div>

            {/* About */}
            <section className="mt-8">
              <SectionHeading accent="blue">About</SectionHeading>

              <p className="mt-4 whitespace-pre-line break-words text-sm leading-7 text-slate-600 sm:text-base">
                {profile.bio || "This user has not added a bio yet."}
              </p>
            </section>

            {/* Interests: all chips are yellow */}
            <section className="mt-8">
              <SectionHeading accent="yellow">Interests</SectionHeading>

              {interests.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {interests.map((interest, index) => {
                    const interestName =
                      typeof interest === "string"
                        ? interest
                        : interest?.name || interest?.interestName || "";

                    if (!interestName) return null;

                    return (
                      <span
                        key={`${interestName}-${index}`}
                        className="inline-flex items-center rounded-full border border-[#f5df9a] bg-[#fff9e8] px-4 py-2 text-sm font-semibold text-[#946200] transition duration-200 hover:-translate-y-0.5 hover:border-[#edc95d] hover:bg-[#fff1bf] hover:shadow-sm"
                      >
                        {interestName}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 rounded-2xl border border-dashed border-[#f0dfad] bg-[#fffdf5] px-4 py-5 text-sm text-slate-500">
                  No interests added yet.
                </p>
              )}
            </section>

            {/* Additional details */}
            <section className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoCard
                label="Gender"
                value={profile.gender || "Not specified"}
              />

              <InfoCard
                label="City"
                value={profile.city || "Not specified"}
              />
            </section>

            {/* Actions for another user's profile */}
            {viewingOtherUser && (
              <div className="mt-8 flex flex-col gap-3 border-t border-[#e8eef9] pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/chats/${profile.id}`, {
                      state: {
                        companion: {
                          userId: profile.id,
                          fullName: profile.fullName,
                          profileImageUrl: profile.profileImageUrl,
                          city: profile.city,
                          verified: profile.verified,
                          trustScore: profile.trustScore,
                          isNewUser: profile.isNewUser,
                        },
                      },
                    })
                  }
                  className="flex-1 rounded-xl bg-[#2563eb] px-6 py-3.5 font-semibold text-white shadow-md shadow-blue-100 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  Message
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/reviews?userId=${profile.id}`)
                  }
                  className="flex-1 rounded-xl border border-[#cfe0ff] bg-white px-6 py-3.5 font-semibold text-[#2563eb] transition hover:bg-[#f1f6ff] focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  View / Write Review
                </button>
              </div>
            )}

            {/* Safety note */}
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#dbe6fb] bg-[#f5f9ff] p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#2563eb] shadow-sm">
                🛡️
              </span>

              <p className="pt-1 text-xs leading-5 text-slate-500">
                Trust scores and reviews are supporting indicators, not
                guarantees of personal safety. Use your judgment when
                meeting new people.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ children, accent = "blue" }) {
  const accentClass =
    accent === "yellow" ? "bg-[#ffd24d]" : "bg-[#60a5fa]";

  return (
    <h2 className="flex items-center gap-3 text-base font-bold text-slate-800 sm:text-lg">
      <span className={`h-7 w-1 rounded-full ${accentClass}`} />
      {children}
    </h2>
  );
}

function StatCard({ label, value, icon, accent = "blue" }) {
  const iconClass =
    accent === "yellow"
      ? "bg-[#fff7df] text-[#b7791f]"
      : "bg-[#e8f0ff] text-[#2563eb]";

  return (
    <div className="rounded-2xl border border-[#e1eaff] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#bfd5ff] hover:shadow-md hover:shadow-blue-100/40 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl ${iconClass}`}
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>

      <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-800">
        {value}
      </p>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#e1eaff] bg-[#f9fbff] p-5 transition hover:border-[#c7dbff] hover:bg-[#f5f9ff]">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}