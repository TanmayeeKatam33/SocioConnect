import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import userService from "../services/userService";
import useAuth from "../hooks/useAuth";
import Brand from "../components/layout/Brand";
import { resolveMediaUrl } from "../utils/media";
import PhotoReverificationModal from "../components/auth/PhotoReverificationModal";

const INTERESTS = ["Travel", "Movies", "Music", "Sports", "Photography", "Fitness", "Cafés", "Hiking", "Food", "Road Trips", "Gaming", "Reading", "Cycling", "Shopping", "Nature"];
const STEPS = ["About you", "Interests", "Location", "Photo"];

function InputField({ label, name, type = "text", value, onChange, ...props }) {
  return <div>
    <label htmlFor={name} className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
    <input id={name} name={name} type={type} value={value} onChange={onChange} {...props}
      className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-[#A8C5F7] focus:border-[#60A5FA] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]" />
  </div>;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fullName: "", age: "", gender: "", city: "", latitude: "", longitude: "", bio: "", profileImageUrl: "", faceVerified: false, interests: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadCurrentUser() {
      try {
        setLoading(true);
        const profile = await userService.getMyProfile();
        if (!active) return;
        setForm({
          fullName: profile.fullName || "", age: profile.age ?? "", gender: profile.gender || "",
          city: profile.city || "", latitude: profile.latitude ?? "", longitude: profile.longitude ?? "",
          bio: profile.bio || "", profileImageUrl: profile.profileImageUrl || "", faceVerified: Boolean(profile.faceVerified), interests: profile.interests || [],
        });
        if (profile.profileCompleted) navigate("/discover", { replace: true });
      } catch (err) {
        if (active) {
          console.error("Unable to load profile:", err);
          setError(err.response?.data?.message || "Unable to load your profile. Please try again.");
        }
      } finally { if (active) setLoading(false); }
    }
    loadCurrentUser();
    return () => { active = false; };
  }, [navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  }

  function toggleInterest(interest) {
    setForm((previous) => ({
      ...previous,
      interests: previous.interests.includes(interest)
        ? previous.interests.filter((item) => item !== interest)
        : [...previous.interests, interest],
    }));
    setError("");
  }

  function nextStep() {
    setError("");
    if (step === 1) {
      if (!form.fullName.trim()) return setError("Please enter your name.");
      if (!form.age) return setError("Please enter your age.");
      if (!Number.isFinite(Number(form.age)) || Number(form.age) < 18 || Number(form.age) > 120) return setError("Age must be between 18 and 120.");
      if (!form.gender) return setError("Please select your gender.");
      if (!form.bio.trim()) return setError("Please tell us a little about yourself.");
    }
    if (step === 2 && form.interests.length === 0) return setError("Choose at least one interest to continue.");
    if (step === 3) {
      if (!form.city.trim()) return setError("Please enter your city or area.");
      if (form.latitude === "" || form.longitude === "") return setError("Use your location or enter latitude and longitude.");
      const lat = Number(form.latitude), lng = Number(form.longitude);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) return setError("Latitude must be between -90 and 90.");
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) return setError("Longitude must be between -180 and 180.");
    }
    setStep((current) => Math.min(current + 1, 4));
  }

  function getCurrentLocation() {
    setError("");
    if (!navigator.geolocation) return setError("Your browser does not support location. Enter coordinates manually.");
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition((position) => {
      setForm((previous) => ({ ...previous, latitude: String(position.coords.latitude), longitude: String(position.coords.longitude) }));
      setLocationLoading(false);
    }, () => {
      setLocationLoading(false);
      setError("We couldn't access your location. Allow location permission or enter coordinates manually.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }

  async function completeProfile() {
    setError("");
    if (!form.profileImageUrl?.trim()) {
      setError("A profile photo is required to complete your profile.");
      return;
    }
    try {
      setSaving(true);
      const updatedProfile = await userService.updateMyProfile({
        fullName: form.fullName.trim(), age: Number(form.age), gender: form.gender, city: form.city.trim(),
        latitude: Number(form.latitude), longitude: Number(form.longitude), bio: form.bio.trim(),
        interests: form.interests,
      });
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...storedUser, fullName: updatedProfile.fullName, profileImageUrl: updatedProfile.profileImageUrl, profileCompleted: updatedProfile.profileCompleted }));
      await refreshUser();
      navigate("/discover", { replace: true });
    } catch (err) {
      console.error("Unable to complete profile:", err);
      setError(err.response?.data?.message || err.response?.data?.error || "Unable to save your profile. Please try again.");
    } finally { setSaving(false); }
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#F8FAFF]"><div className="text-center"><div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#DBEAFE] border-t-[#2563EB]" /><p className="mt-4 text-sm font-medium text-slate-500">Preparing your profile...</p></div></div>;

  const progress = step * 25;
  return <div className="min-h-screen overflow-hidden bg-[#F8FAFF] px-4 py-6 text-slate-700 sm:px-6 sm:py-9">
    <style>{`@keyframes onboardingEnter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} .onboarding-enter{animation:onboardingEnter .3s ease-out}@media(prefers-reduced-motion:reduce){.onboarding-enter{animation:none}}`}</style>
    <div className="pointer-events-none fixed -left-32 top-24 h-72 w-72 rounded-full bg-[#DBEAFE]/60 blur-3xl" />
    <div className="pointer-events-none fixed -right-24 bottom-0 h-80 w-80 rounded-full bg-[#FFF2BF]/50 blur-3xl" />
    <div className="relative mx-auto max-w-5xl">
      <header className="flex justify-center"><Brand to="/" /></header>
      <div className="mx-auto mt-8 max-w-2xl text-center sm:mt-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E5FC] bg-white px-4 py-2 text-xs font-bold tracking-wide text-[#2563EB] shadow-sm"><span className="text-[#EAB308]">✦</span> YOUR STORY, YOUR COMMUNITY</span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">Let's make it <span className="text-[#2563EB]">personal.</span></h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">Create your profile so we can help you find people who share your interests.</p>
      </div>

      <div className="mx-auto mt-8 max-w-2xl sm:mt-10">
        <div className="mb-3 flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Step {step} of 4</span><span className="text-sm font-semibold text-slate-600">{STEPS[step - 1]}</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E3ECFA]" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} aria-label="Profile setup progress"><div className="h-full rounded-full bg-[#2563EB] transition-all duration-500" style={{ width: `${progress}%` }} /></div>
        <div className="mt-4 grid grid-cols-4 gap-2">{STEPS.map((title, index) => { const number = index + 1; const done = number < step; const current = number === step; return <div key={title} className="flex items-center gap-2"><div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${done ? "bg-[#2563EB] text-white" : current ? "bg-[#DBEAFE] text-[#1D4ED8] ring-2 ring-[#93C5FD]" : "bg-white text-slate-400 ring-1 ring-[#D8E3F5]"}`}>{done ? "✓" : number}</div><span className={`hidden truncate text-xs sm:block ${current ? "font-semibold text-slate-700" : "text-slate-400"}`}>{title}</span></div>; })}</div>
      </div>

      <section className="mx-auto mt-6 max-w-2xl rounded-[28px] border border-[#DFE9FA] bg-white p-5 shadow-[0_20px_70px_rgba(37,99,235,0.09)] sm:mt-8 sm:p-9">
        <div key={step} className="onboarding-enter">
          {error && <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"><span className="font-bold">!</span><p>{error}</p></div>}

          {step === 1 && <div>
            <div className="mb-7"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FF] text-[#2563EB]"><span className="text-2xl">☺</span></div><h2 className="text-2xl font-extrabold text-slate-800">Tell us about yourself</h2><p className="mt-2 text-sm leading-6 text-slate-500">Start with the basics. You can always update your profile later.</p></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <InputField label="Full name" name="fullName" value={form.fullName} onChange={handleChange} placeholder="How should we call you?" autoComplete="name" />
              <InputField label="Age" name="age" type="number" min="18" max="120" value={form.age} onChange={handleChange} placeholder="18+" />
              <div className="sm:col-span-2"><label htmlFor="gender" className="mb-2 block text-sm font-semibold text-slate-700">Gender</label><select id="gender" name="gender" value={form.gender} onChange={handleChange} className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm outline-none transition hover:border-[#A8C5F7] focus:border-[#60A5FA] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]"><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Non-binary">Non-binary</option><option value="Prefer not to say">Prefer not to say</option></select></div>
              <div className="sm:col-span-2"><label htmlFor="bio" className="mb-2 block text-sm font-semibold text-slate-700">A little about you</label><textarea id="bio" name="bio" value={form.bio} onChange={handleChange} rows={4} maxLength={500} placeholder="What do you enjoy? What would you love to explore with others?" className="w-full resize-y rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-slate-400 hover:border-[#A8C5F7] focus:border-[#60A5FA] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]" /><div className="mt-1.5 flex justify-between text-xs text-slate-400"><span>Make it sound like you.</span><span>{form.bio.length}/500</span></div></div>
            </div>
          </div>}

          {step === 2 && <div>
            <div className="mb-7"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FF] text-2xl text-[#2563EB]">♡</div><h2 className="text-2xl font-extrabold text-slate-800">What makes you, you?</h2><p className="mt-2 text-sm leading-6 text-slate-500">Pick the things you love to find more relevant connections.</p></div>
            <div className="flex flex-wrap gap-3">{INTERESTS.map((interest) => { const selected = form.interests.includes(interest); return <button key={interest} type="button" aria-pressed={selected} onClick={() => toggleInterest(interest)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] ${selected ? "border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-blue-100" : "border-[#D8E3F5] bg-white text-slate-600 hover:border-[#93B9FF] hover:bg-[#F2F7FF]"}`}>{selected && <span>✓</span>}{interest}</button>; })}</div>
            <div className="mt-7 flex items-center justify-between rounded-2xl border border-[#DCE8FC] bg-[#F4F8FF] p-4"><div><p className="text-sm font-bold text-slate-700">Your interests</p><p className="mt-1 text-xs text-slate-500">You can change these anytime.</p></div><span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-[#2563EB] shadow-sm">{form.interests.length} selected</span></div>
          </div>}

          {step === 3 && <div>
            <div className="mb-7"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FF] text-2xl text-[#2563EB]">⌖</div><h2 className="text-2xl font-extrabold text-slate-800">Where are you based?</h2><p className="mt-2 text-sm leading-6 text-slate-500">Your location helps us find people and activities around your area.</p></div>
            <InputField label="City or area" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Hyderabad" autoComplete="address-level2" />
            <button type="button" onClick={getCurrentLocation} disabled={locationLoading} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#C9DCFF] bg-[#F1F6FF] px-4 py-3.5 text-sm font-semibold text-[#2563EB] transition hover:border-[#93B9FF] hover:bg-[#E8F0FF] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:cursor-wait disabled:opacity-60">{locationLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-[#BFDBFE] border-t-[#2563EB]" /> Finding your location...</> : "⌖ Use my current location"}</button>
            <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-[#E7EDF8]" /><span className="text-xs text-slate-400">OR ENTER COORDINATES</span><div className="h-px flex-1 bg-[#E7EDF8]" /></div>
            <div className="grid gap-5 sm:grid-cols-2"><InputField label="Latitude" name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange} placeholder="e.g. 17.3850" /><InputField label="Longitude" name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange} placeholder="e.g. 78.4867" /></div>
            <div className="mt-6 rounded-2xl bg-[#F4F8FF] p-4 text-sm leading-6 text-slate-600"><span className="font-semibold text-[#2563EB]">Your privacy matters.</span> Coordinates help calculate approximate distances to potential companions.</div>
          </div>}

          {step === 4 && <div>
            <div className="mb-7"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FF] text-2xl text-[#2563EB]">▧</div><h2 className="text-2xl font-extrabold text-slate-800">Confirm your profile photo</h2><p className="mt-2 text-sm leading-6 text-slate-500">Your registration photo is ready. Replacing your photo requires repeating the photo verification step and invalidates any previous face verification.</p></div>
            <div className="flex flex-col items-center gap-4">
              <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#E8F0FF] text-5xl text-[#2563EB] shadow-[0_0_0_1px_#D8E3F5,0_12px_30px_rgba(37,99,235,0.12)]">{form.profileImageUrl ? <img src={resolveMediaUrl(form.profileImageUrl)} alt="Profile preview" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} /> : <span>{form.fullName.trim().charAt(0).toUpperCase() || "☺"}</span>}</div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${form.faceVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                {form.faceVerified ? "Face verified" : "Face verification pending / unverified"}
              </span>
              <button type="button" onClick={() => setShowPhotoModal(true)} disabled={saving} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#CFE0FF] bg-white px-4 py-2.5 text-sm font-semibold text-[#2563EB] transition hover:bg-[#F2F7FF]">
                {form.profileImageUrl ? "Replace & re-verify photo" : "Upload & verify photo"}
              </button>
            </div>
            <div className="mt-7 rounded-2xl border border-[#DCE8FC] bg-[#F8FAFF] p-5"><div className="flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E8F0FF] text-lg font-bold text-[#2563EB]">{form.profileImageUrl ? <img src={resolveMediaUrl(form.profileImageUrl)} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} /> : (form.fullName.trim().charAt(0) || "Y").toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="truncate font-bold text-slate-800">{form.fullName || "Your name"}{form.age ? `, ${form.age}` : ""}</h3><p className="mt-1 text-sm text-slate-500">⌖ {form.city || "Your city"}</p><p className="mt-3 text-sm leading-6 text-slate-600">{form.bio || "Your bio will appear here."}</p></div></div>{form.interests.length > 0 && <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E0EAF9] pt-4">{form.interests.map((interest) => <span key={interest} className="rounded-full bg-[#E8F0FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB]">{interest}</span>)}</div>}</div>
          </div>}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E8EEF8] pt-6">
          {step > 1 ? <button type="button" onClick={() => { setError(""); setStep((current) => Math.max(current - 1, 1)); }} disabled={saving} className="rounded-xl border border-[#D8E3F5] bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-[#A8C5F7] hover:bg-[#F8FAFF] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:opacity-50">← Back</button> : <span className="text-xs text-slate-400">Your details stay editable.</span>}
          {step < 4 ? <button type="button" onClick={nextStep} className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.18)] transition hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#DBEAFE]">Continue <span className="transition-transform group-hover:translate-x-1">→</span></button> : <button type="button" onClick={completeProfile} disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.18)] transition hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#DBEAFE] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0">{saving ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Saving profile...</> : <>Complete profile ✓</>}</button>}
        </div>
      </section>
      <p className="mt-6 text-center text-xs text-slate-400">Made for meaningful connections <span className="text-[#EAB308]">✦</span></p>
    </div>
    {showPhotoModal && (
      <PhotoReverificationModal
        faceVerified={form.faceVerified}
        onUpdated={(updated) => {
          setForm((previous) => ({
            ...previous,
            profileImageUrl: updated.profileImageUrl || "",
            faceVerified: Boolean(updated.faceVerified),
          }));
          refreshUser();
        }}
        onClose={() => setShowPhotoModal(false)}
      />
    )}
  </div>;
}
