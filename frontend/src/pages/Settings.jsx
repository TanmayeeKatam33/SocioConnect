import { useEffect, useState } from "react";
import userService from "../services/userService";
import useAuth from "../hooks/useAuth";
import { resolveMediaUrl } from "../utils/media";
import EmergencyContactsSection from "../components/safety/EmergencyContactsSection";
import BlockedUsersSection from "../components/safety/BlockedUsersSection";
import PhotoReverificationModal from "../components/auth/PhotoReverificationModal";
import availabilityService from "../services/availabilityService";

const AVAILABLE_INTERESTS = [
  "Travel",
  "Movies",
  "Music",
  "Sports",
  "Photography",
  "Fitness",
  "Cafés",
  "Hiking",
  "Food",
  "Road Trips",
  "Gaming",
  "Reading",
  "Cycling",
  "Shopping",
  "Nature",
];

export default function Settings() {
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    age: "",
    gender: "",
    city: "",
    latitude: "",
    longitude: "",
    bio: "",
    profileImageUrl: "",
    faceVerified: false,
    interests: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const profile = await userService.getMyProfile();

        if (!active) return;

        setForm({
          fullName: profile.fullName || "",
          age: profile.age ?? "",
          gender: profile.gender || "",
          city: profile.city || "",
          latitude: profile.latitude ?? "",
          longitude: profile.longitude ?? "",
          bio: profile.bio || "",
          profileImageUrl: profile.profileImageUrl || "",
          faceVerified: Boolean(profile.faceVerified),
          interests: profile.interests || [],
        });
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function toggleInterest(interest) {
    setForm((previous) => {
      const selected = previous.interests.includes(interest);

      return {
        ...previous,
        interests: selected
          ? previous.interests.filter((item) => item !== interest)
          : [...previous.interests, interest],
      };
    });
  }

  function getLocation() {
    setError("");
    setSuccess("");

    if (!navigator.geolocation) {
      setError("Location is not supported by your browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));

        setLocationLoading(false);
      },
      (locationError) => {
        let message =
          "Unable to get your location. Please allow location access or enter the coordinates manually.";

        if (locationError.code === 1) {
          message =
            "Location permission was denied. Allow location access or enter the coordinates manually.";
        } else if (locationError.code === 3) {
          message =
            "Location request timed out. Please try again.";
        }

        setError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedProfile = await userService.updateMyProfile({
        fullName: form.fullName.trim(),
        age: form.age !== "" ? Number(form.age) : null,
        gender: form.gender,
        city: form.city.trim(),
        latitude:
          form.latitude !== "" ? Number(form.latitude) : null,
        longitude:
          form.longitude !== "" ? Number(form.longitude) : null,
        bio: form.bio.trim(),
        interests: form.interests,
      });

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          fullName: updatedProfile.fullName || form.fullName,
          profileCompleted:
            updatedProfile.profileCompleted ??
            storedUser.profileCompleted,
        })
      );

      refreshUser();

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8faff] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dbe6fb] border-t-[#2563eb]" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faff] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center rounded-full border border-[#dbe6fb] bg-white px-4 py-1.5 text-sm font-semibold text-[#2563eb]">
            <span className="mr-2 h-2 w-2 rounded-full bg-[#60a5fa]" />
            Your Account
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
            Settings
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Keep your profile up to date so you can connect with
            compatible companions on SocioConnect.
          </p>
        </div>

        {/* Status messages */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
          >
            <span className="mr-2">✓</span>
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white shadow-[0_12px_40px_rgba(37,99,235,0.08)]"
        >
          {/* Profile header */}
          <div className="border-b border-[#e8effc] bg-gradient-to-r from-[#eff6ff] via-white to-[#f8faff] p-6 sm:p-9">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#e8f0ff] shadow-md ring-1 ring-[#dbe6fb]">
                {form.profileImageUrl ? (
                  <img
                    src={resolveMediaUrl(form.profileImageUrl)}
                    alt={form.fullName || "Profile"}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl">
                    👤
                  </div>
                )}
              </div>

              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-[#2563eb]">
                  PROFILE INFORMATION
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-800">
                  Make your profile yours
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                  Add your details, share your interests, and help
                  other members get to know you.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-5 sm:p-8 lg:p-9">
            {/* Personal information */}
            <section>
              <SectionHeading
                number="01"
                title="Personal Information"
                description="Tell us a little about yourself."
              />

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <InputField
                  label="Full Name"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />

                <InputField
                  label="Age"
                  name="age"
                  type="number"
                  min="18"
                  max="120"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="Enter your age"
                  required
                />

                <div>
                  <label
                    htmlFor="gender"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Gender
                  </label>

                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="settings-field"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">
                      Prefer not to say
                    </option>
                  </select>
                </div>

                <InputField
                  label="City"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter your city"
                  required
                />
              </div>
            </section>

            {/* Location */}
            <section className="border-t border-[#e8effc] pt-7">
              <SectionHeading
                number="02"
                title="Location"
                description="Your coordinates help calculate the distance between companions."
              />

              <div className="mt-5 rounded-2xl border border-[#dbe6fb] bg-[#f8faff] p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-700">
                      Set your current location
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Your browser may ask for permission to access
                      your location.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={getLocation}
                    disabled={locationLoading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#bfdbfe] bg-white px-4 py-2.5 text-sm font-semibold text-[#2563eb] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {locationLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#bfdbfe] border-t-[#2563eb]" />
                        Getting location...
                      </>
                    ) : (
                      <>
                        <LocationIcon />
                        Use My Location
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <InputField
                    label="Latitude"
                    name="latitude"
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={handleChange}
                    placeholder="e.g. 17.3850"
                  />

                  <InputField
                    label="Longitude"
                    name="longitude"
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={handleChange}
                    placeholder="e.g. 78.4867"
                  />
                </div>
              </div>
            </section>

            {/* Profile photo */}
            <section className="border-t border-[#e8effc] pt-7">
              <SectionHeading
                number="03"
                title="Profile Photo"
                description="Changing your profile photo requires completing the photo verification step and invalidates any previous face verification."
              />

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    form.faceVerified
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {form.faceVerified
                    ? "Face Verified"
                    : "Face Verification Pending / Unverified"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(true)}
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2.5 text-sm font-semibold text-[#2563eb] transition hover:bg-[#dbeafe] disabled:opacity-50"
                >
                  Change Profile Photo
                </button>
                <span className="text-xs text-slate-400">
                  Accepted formats: JPG, JPEG, PNG (up to 5 MB)
                </span>
              </div>
            </section>

            {/* About */}
            <section className="border-t border-[#e8effc] pt-7">
              <SectionHeading
                number="04"
                title="About You"
                description="Share a little about your personality and what you enjoy."
              />

              <div className="mt-5">
                <label
                  htmlFor="bio"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Your Bio
                </label>

                <textarea
                  id="bio"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={5}
                  maxLength={500}
                  placeholder="Tell other companions about yourself..."
                  className="settings-field resize-none"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                  {form.bio.length}/500 characters
                </p>
              </div>
            </section>

            {/* Interests */}
            <section className="border-t border-[#e8effc] pt-7">
              <SectionHeading
                number="05"
                title="Your Interests"
                description="Choose the activities you enjoy. These help us find compatible companions."
              />

              <div className="mt-5 flex flex-wrap gap-2.5">
                {AVAILABLE_INTERESTS.map((interest) => {
                  const selected = form.interests.includes(interest);

                  return (
                    <button
                      key={interest}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleInterest(interest)}
                      className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 ${
                        selected
                          ? "border-[#f5c842] bg-[#ffd24d] text-slate-800 shadow-sm"
                          : "border-[#dbe6fb] bg-white text-slate-600 hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#2563eb]"
                      }`}
                    >
                      {selected && (
                        <span className="mr-1.5">✓</span>
                      )}
                      {interest}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {form.interests.length} interest
                {form.interests.length === 1 ? "" : "s"} selected
              </p>
            </section>

            {/* Save */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#e8effc] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-400">
                Your changes will be saved to your SocioConnect profile.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-w-40 items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-7 py-3.5 font-semibold text-white shadow-md shadow-blue-200/60 transition duration-200 hover:bg-[#1d4ed8] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    <SaveIcon />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Availability windows for Match Score and Spot Meetups */}
        <AvailabilityManager />

        {/* Emergency Contacts */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.08)] sm:p-8 lg:p-9">
          <SectionHeading
            number="06"
            title="Emergency Contacts"
            description="Add or update the private emergency contacts notified if you trigger an SOS alert during an active meetup."
          />

          <div className="mt-5">
            <EmergencyContactsSection />
          </div>
        </section>

        {/* Blocked Users */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.08)] sm:p-8 lg:p-9">
          <SectionHeading
            number="07"
            title="Blocked Users"
            description="Manage people you have blocked. You can unblock someone at any time."
          />

          <div className="mt-5">
            <BlockedUsersSection />
          </div>
        </section>

        <p className="mt-5 text-center text-xs text-slate-400">
          SocioConnect · Connect safely, share experiences, and find
          your people.
        </p>
      </div>

      {showPhotoModal && (
        <PhotoReverificationModal
          faceVerified={form.faceVerified}
          onUpdated={async (updated) => {
            setForm((previous) => ({
              ...previous,
              profileImageUrl: updated.profileImageUrl || "",
              faceVerified: Boolean(updated.faceVerified),
            }));
            await refreshUser();
            setSuccess(
              updated.faceVerified
                ? "Profile photo updated and face verified."
                : "Profile photo updated. Previous face verification was cleared until server verification completes."
            );
          }}
          onClose={() => setShowPhotoModal(false)}
        />
      )}

      <style>{`
        .settings-field {
          display: block;
          width: 100%;
          border: 1px solid #dbe6fb;
          border-radius: 12px;
          background: #ffffff;
          padding: 12px 14px;
          color: #334155;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .settings-field::placeholder {
          color: #94a3b8;
        }

        .settings-field:focus {
          border-color: #60a5fa;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
      `}</style>
    </div>
  );
}

function AvailabilityManager() {
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const timezoneId = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  async function load() {
    try {
      setSlots(await availabilityService.getMyAvailability());
    } catch (err) {
      setError(err.response?.data?.message || "Could not load availability windows.");
    }
  }

  useEffect(() => { load(); }, []);

  async function addSlot(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await availabilityService.addAvailability({
        startAt: `${date}T${startTime}:00`,
        endAt: `${date}T${endTime}:00`,
        timezoneId,
      });
      setMessage("Availability window saved.");
      setDate("");
      setStartTime("");
      setEndTime("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this window. Check that the end time is after the start time and the window is in the future.");
    } finally {
      setBusy(false);
    }
  }

  async function removeSlot(id) {
    try {
      await availabilityService.deleteAvailability(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this window.");
    }
  }

  const format = (value) => new Date(value).toLocaleString([], {
    dateStyle: "medium", timeStyle: "short"
  });

  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.08)] sm:p-8 lg:p-9">
      <SectionHeading
        number="06"
        title="Availability"
        description="Add the times you are free to meet. Your availability helps calculate Match Scores and powers the Available Now filter on Discover."
      />
      <form onSubmit={addSlot} className="mt-5 grid gap-4 sm:grid-cols-4 sm:items-end">
        <InputField label="Date" name="availabilityDate" type="date" value={date}
          onChange={(e) => setDate(e.target.value)} required />
        <InputField label="From" name="availabilityStart" type="time" value={startTime}
          onChange={(e) => setStartTime(e.target.value)} required />
        <InputField label="Until" name="availabilityEnd" type="time" value={endTime}
          onChange={(e) => setEndTime(e.target.value)} required />
        <button disabled={busy} className="rounded-xl bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50">
          {busy ? "Saving..." : "Add availability"}
        </button>
      </form>
      <p className="mt-2 text-xs text-slate-400">Times use your device timezone: {timezoneId}</p>
      {message && <p role="status" className="mt-3 text-sm text-emerald-700">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-5 space-y-2">
        {slots.length === 0 ? (
          <p className="rounded-xl bg-[#f8faff] p-4 text-sm text-slate-500">No availability windows added yet.</p>
        ) : slots.map((slot) => (
          <div key={slot.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8effc] p-3">
            <span className="text-sm font-medium text-slate-700">{format(slot.startAt)} – {format(slot.endAt)}</span>
            <button type="button" onClick={() => removeSlot(slot.id)}
              className="text-sm font-semibold text-red-600 hover:text-red-700">Remove</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ number, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dbe6fb] bg-[#eff6ff] text-sm font-bold text-[#2563eb]">
        {number}
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function InputField({
  label,
  name,
  type = "text",
  value,
  onChange,
  ...props
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className="settings-field"
        {...props}
      />
    </div>
  );
}

function LocationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
      <path d="M17 21v-8H7v8" />
      <path d="M7 3v5h8" />
    </svg>
  );
}