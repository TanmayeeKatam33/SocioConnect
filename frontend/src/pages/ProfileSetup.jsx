import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import useAuth from "../hooks/useAuth";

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

const inputClass =
  "w-full rounded-xl border border-[#dbe6fb] bg-[#f9fbff] px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-[#a8c5f7] focus:border-[#60a5fa] focus:bg-white focus:ring-4 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    age: "",
    gender: "",
    city: "",
    latitude: "",
    longitude: "",
    bio: "",
    profileImageUrl: "",
    interests: [],
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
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

    setError("");
  }

  function getLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError(
        "Location is not supported by your browser. Enter your coordinates manually."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        }));

        setLocationLoading(false);
      },
      () => {
        setError(
          "Unable to get your location. Allow location access or enter your coordinates manually."
        );
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const age = Number(form.age);
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);

    if (!form.age || !Number.isFinite(age) || age < 18 || age > 120) {
      setError("Please enter an age between 18 and 120.");
      return;
    }

    if (!form.gender) {
      setError("Please select your gender.");
      return;
    }

    if (!form.city.trim()) {
      setError("Please enter your city.");
      return;
    }

    if (form.interests.length === 0) {
      setError("Please select at least one interest.");
      return;
    }

    if (
      form.latitude.trim() === "" ||
      form.longitude.trim() === "" ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError(
        "Please provide valid latitude and longitude coordinates."
      );
      return;
    }

    if (!form.bio.trim()) {
      setError("Please write a short introduction about yourself.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.put("/users/me", {
        age,
        gender: form.gender,
        city: form.city.trim(),
        latitude,
        longitude,
        bio: form.bio.trim(),
        profileImageUrl: form.profileImageUrl.trim(),
        interests: form.interests,
      });

      const updatedUser = response.data || {};
      let storedUser = {};

      try {
        storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      } catch {
        storedUser = {};
      }

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          fullName: updatedUser.fullName ?? storedUser.fullName,
          email: updatedUser.email ?? storedUser.email,
          profileCompleted:
            updatedUser.profileCompleted ?? storedUser.profileCompleted,
        })
      );

      await refreshUser();

      navigate("/discover", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedCount = form.interests.length;

  return (
    <div className="min-h-screen bg-[#f8faff] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mb-5 inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2563eb] text-lg font-extrabold text-white shadow-lg shadow-blue-200">
              S
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-slate-800">
              Socio<span className="text-[#2563eb]">Connect</span>
            </span>
          </div>

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f0ff] text-2xl">
            ✨
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
            Complete your profile
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Tell us a little about yourself so you can discover people who
            share your interests.
          </p>

          <div className="mx-auto mt-6 flex max-w-sm items-center justify-center gap-2">
            <span className="h-2 flex-1 rounded-full bg-[#2563eb]" />
            <span className="h-2 flex-1 rounded-full bg-[#60a5fa]" />
            <span className="h-2 flex-1 rounded-full bg-[#ffd24d]" />
          </div>
          <p className="mt-2 text-xs font-medium text-slate-400">
            Your profile · Your interests · Your community
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-[#dbe6fb] bg-white shadow-xl shadow-blue-100/50"
        >
          {/* Form heading */}
          <div className="border-b border-[#e8eef9] bg-gradient-to-r from-[#e8f0ff] via-[#f7faff] to-[#fff9e8] px-5 py-6 sm:px-8">
            <h2 className="text-xl font-bold text-slate-800">
              Let's get to know you
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Fill in your details below. You can update your profile later.
            </p>
          </div>

          <div className="space-y-7 p-5 sm:p-8">
            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <span className="font-bold">!</span>
                <p>{error}</p>
              </div>
            )}

            {/* Basic information */}
            <section>
              <SectionTitle number="01" title="Basic information" />

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="age" className={labelClass}>
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="18"
                    max="120"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="Enter your age"
                    required
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    You must be at least 18 years old.
                  </p>
                </div>

                <div>
                  <label htmlFor="gender" className={labelClass}>
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                    className={inputClass}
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
              </div>

              <div className="mt-5">
                <label htmlFor="city" className={labelClass}>
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Hyderabad"
                  autoComplete="address-level2"
                  required
                  className={inputClass}
                />
              </div>
            </section>

            {/* Location */}
            <section>
              <SectionTitle number="02" title="Your location" />

              <div className="mt-5 rounded-2xl border border-[#dbe6fb] bg-[#f7faff] p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-700">
                      Help find companions near you
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Your coordinates help with nearby recommendations.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={getLocation}
                    disabled={locationLoading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#cfe0ff] bg-white px-4 py-3 text-sm font-semibold text-[#2563eb] transition hover:bg-[#e8f0ff] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {locationLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-[#2563eb]" />
                        Getting location...
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">◎</span>
                        Use my location
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="latitude" className={labelClass}>
                      Latitude <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="latitude"
                      name="latitude"
                      type="number"
                      step="any"
                      value={form.latitude}
                      onChange={handleChange}
                      placeholder="e.g. 17.3850"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="longitude" className={labelClass}>
                      Longitude <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="longitude"
                      name="longitude"
                      type="number"
                      step="any"
                      value={form.longitude}
                      onChange={handleChange}
                      placeholder="e.g. 78.4867"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                {form.latitude !== "" && form.longitude !== "" && (
                  <p className="mt-3 text-xs font-medium text-[#2563eb]">
                    ✓ Coordinates added
                  </p>
                )}
              </div>
            </section>

            {/* Profile photo */}
            <section>
              <SectionTitle number="03" title="Profile photo" />

              <div className="mt-5 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#cfe0ff] bg-[#f9fbff] p-5 sm:flex-row">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#e8f0ff] text-4xl shadow-md shadow-blue-100">
                  {form.profileImageUrl.trim() ? (
                    <img
                      src={form.profileImageUrl.trim()}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span>👤</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <label htmlFor="profileImageUrl" className={labelClass}>
                    Profile image URL
                  </label>
                  <input
                    id="profileImageUrl"
                    name="profileImageUrl"
                    type="url"
                    value={form.profileImageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Add a direct image URL. You can leave this blank and add a
                    photo later.
                  </p>
                </div>
              </div>
            </section>

            {/* Bio */}
            <section>
              <SectionTitle number="04" title="About you" />

              <div className="mt-5">
                <label htmlFor="bio" className={labelClass}>
                  Introduce yourself{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  maxLength={500}
                  rows={4}
                  placeholder="Tell people about yourself, the places you love, and the activities you enjoy..."
                  required
                  className={`${inputClass} resize-y`}
                />

                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
                    Be yourself. A little detail helps people connect.
                  </p>
                  <p
                    className={`shrink-0 text-xs font-medium ${
                      form.bio.length >= 480
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                  >
                    {form.bio.length}/500
                  </p>
                </div>
              </div>
            </section>

            {/* Interests */}
            <section>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <SectionTitle number="05" title="Your interests" />

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#f5df9a] bg-[#fff9e8] px-3 py-1.5 text-xs font-bold text-[#946200]">
                  {selectedCount} selected
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Choose the things you enjoy. Select as many as you like.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {AVAILABLE_INTERESTS.map((interest) => {
                  const selected = form.interests.includes(interest);

                  return (
                    <button
                      key={interest}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleInterest(interest)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-4 focus:ring-amber-100 ${
                        selected
                          ? "border-[#edc95d] bg-[#ffd24d] text-[#674500] shadow-sm shadow-amber-100 hover:bg-[#ffca26]"
                          : "border-[#f5df9a] bg-[#fff9e8] text-[#946200] hover:-translate-y-0.5 hover:border-[#edc95d] hover:bg-[#fff1bf]"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border text-[10px] ${
                          selected
                            ? "border-[#946200] bg-[#946200] text-white"
                            : "border-[#e5c66e] text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      {interest}
                    </button>
                  );
                })}
              </div>

              {selectedCount === 0 && (
                <p className="mt-3 text-xs text-slate-400">
                  Select at least one interest to complete your profile.
                </p>
              )}
            </section>

            {/* Submit */}
            <div className="border-t border-[#e8eef9] pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-6 py-4 font-bold text-white shadow-lg shadow-blue-200/60 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving your profile...
                  </>
                ) : (
                  <>
                    Complete profile
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                Your information helps personalize your SocioConnect
                experience.
              </p>
            </div>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Made for meaningful connections.
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ number, title }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f0ff] text-xs font-extrabold text-[#2563eb]">
        {number}
      </span>
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
    </div>
  );
}