import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Brand from "../components/layout/Brand";
import { resolveMediaUrl } from "../utils/media";
import authService from "../services/authService";

const INTERESTS = ["Travel", "Movies", "Music", "Sports", "Photography", "Fitness", "Cafés", "Hiking", "Food", "Road Trips", "Gaming", "Reading", "Cycling", "Shopping", "Nature"];
const STEPS = ["About you", "Interests", "Location", "Photo"];
function InputField({ label, name, type = "text", value, onChange, ...props }) {
  return <div><label htmlFor={name} className="mb-2 block text-sm font-semibold text-slate-700">{label}</label><input id={name} name={name} type={type} value={value} onChange={onChange} {...props} className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-[#A8C5F7] focus:border-[#60A5FA] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]" /></div>;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { completeRegistration } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fullName: "", age: "", gender: "", city: "", latitude: "", longitude: "", bio: "", interests: [] });
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState("");
  const [photoUrl] = useState(() => sessionStorage.getItem("socioconnect_pending_photo_url") || "");
  const [registrationToken] = useState(() => authService.getRegistrationToken());

  useEffect(() => {
    if (!registrationToken) navigate("/signup", { replace: true });
  }, [registrationToken, navigate]);

  function handleChange(event) { const { name, value } = event.target; setForm((prev) => ({ ...prev, [name]: value })); setError(""); }
  function toggleInterest(value) { setForm((prev) => ({ ...prev, interests: prev.interests.includes(value) ? prev.interests.filter((x) => x !== value) : [...prev.interests, value] })); setError(""); }
  function nextStep() {
    setError("");
    if (step === 1) {
      if (!form.age || !Number.isFinite(Number(form.age)) || Number(form.age) < 18 || Number(form.age) > 120) return setError("Age must be between 18 and 120.");
      if (!form.gender) return setError("Please select your gender.");
      if (!form.bio.trim()) return setError("Please tell us a little about yourself.");
    }
    if (step === 2 && !form.interests.length) return setError("Choose at least one interest to continue.");
    if (step === 3) {
      if (!form.city.trim()) return setError("Please enter your city or area.");
      if (form.latitude === "" || form.longitude === "") return setError("Use your location or enter coordinates.");
      const lat = Number(form.latitude), lng = Number(form.longitude);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) return setError("Latitude must be between -90 and 90.");
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) return setError("Longitude must be between -180 and 180.");
    }
    setStep((s) => Math.min(s + 1, 4));
  }
  function getCurrentLocation() {
    setError("");
    if (!navigator.geolocation) return setError("Your browser does not support location. Enter coordinates manually.");
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition((p) => { setForm((prev) => ({ ...prev, latitude: String(p.coords.latitude), longitude: String(p.coords.longitude) })); setLocationLoading(false); }, () => { setLocationLoading(false); setError("We couldn't access your location. Allow permission or enter coordinates manually."); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  }
  async function finish() {
    if (!registrationToken) return setError("Your registration session is missing. Please verify your email again.");
    if (!photoUrl) return setError("Your verified registration photo could not be found. Please restart registration and upload your photo again.");
    setLoading(true); setError("");
    try {
      await completeRegistration({ registrationToken, age: Number(form.age), gender: form.gender, city: form.city.trim(), latitude: Number(form.latitude), longitude: Number(form.longitude), bio: form.bio.trim(), interests: form.interests });
      localStorage.removeItem("socioconnect_registration_draft");
      authService.clearRegistration();
      navigate("/discover", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || "Unable to create your account. Please try again.");
    } finally { setLoading(false); }
  }

  if (!registrationToken) return <div className="flex min-h-screen items-center justify-center">Preparing registration...</div>;
  return <div className="min-h-screen bg-[#F8FAFF] px-4 py-6 text-slate-700 sm:px-6 sm:py-9">
    <div className="mx-auto max-w-5xl"><header className="flex justify-center"><Brand to="/" /></header>
      <div className="mx-auto mt-8 max-w-2xl text-center"><span className="rounded-full border border-[#D8E5FC] bg-white px-4 py-2 text-xs font-bold text-[#2563EB]">YOUR STORY, YOUR COMMUNITY</span><h1 className="mt-5 text-3xl font-extrabold text-slate-800 sm:text-4xl">Let's make it <span className="text-[#2563EB]">personal.</span></h1><p className="mt-3 text-sm text-slate-500">Complete your details. Your account will be created when you finish.</p></div>
      <div className="mx-auto mt-8 max-w-2xl"><div className="mb-3 flex justify-between text-sm"><span className="font-bold text-[#2563EB]">Step {step} of 4</span><span className="font-semibold">{STEPS[step-1]}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#E3ECFA]"><div className="h-full rounded-full bg-[#2563EB] transition-all" style={{ width: `${step*25}%` }} /></div></div>
      <section className="mx-auto mt-6 max-w-2xl rounded-[28px] border border-[#DFE9FA] bg-white p-5 shadow-[0_20px_70px_rgba(37,99,235,0.09)] sm:p-9">
        {error && <div role="alert" className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
        {step===1 && <div><h2 className="text-2xl font-extrabold">Tell us about yourself</h2><p className="my-2 text-sm text-slate-500">Your name and email are already verified. Add a few profile details.</p><div className="mt-6 grid gap-5 sm:grid-cols-2"><InputField label="Age" name="age" type="number" min="18" max="120" value={form.age} onChange={handleChange} placeholder="18+"/><div><label htmlFor="gender" className="mb-2 block text-sm font-semibold">Gender</label><select id="gender" name="gender" value={form.gender} onChange={handleChange} className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm"><option value="">Select gender</option><option>Male</option><option>Female</option><option>Non-binary</option><option>Prefer not to say</option></select></div><div className="sm:col-span-2"><label htmlFor="bio" className="mb-2 block text-sm font-semibold">A little about you</label><textarea id="bio" name="bio" value={form.bio} onChange={handleChange} rows={4} maxLength={500} placeholder="What do you enjoy? What would you love to explore with others?" className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3.5 text-sm"/><p className="mt-1 text-right text-xs text-slate-400">{form.bio.length}/500</p></div></div></div>}
        {step===2 && <div><h2 className="text-2xl font-extrabold">What makes you, you?</h2><p className="my-2 text-sm text-slate-500">Choose at least one interest.</p><div className="mt-6 flex flex-wrap gap-3">{INTERESTS.map((interest)=><button key={interest} type="button" aria-pressed={form.interests.includes(interest)} onClick={()=>toggleInterest(interest)} className={`rounded-full border px-4 py-2.5 text-sm font-semibold ${form.interests.includes(interest)?"border-[#2563EB] bg-[#2563EB] text-white":"border-[#D8E3F5] bg-white text-slate-600"}`}>{form.interests.includes(interest)?"✓ ":""}{interest}</button>)}</div><p className="mt-5 text-sm text-slate-500">{form.interests.length} selected</p></div>}
        {step===3 && <div><h2 className="text-2xl font-extrabold">Where are you based?</h2><p className="my-2 text-sm text-slate-500">Your location helps find companions and activities around you.</p><div className="mt-6"><InputField label="City or area" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Hyderabad"/></div><button type="button" onClick={getCurrentLocation} disabled={locationLoading} className="mt-4 rounded-xl border border-[#C9DCFF] bg-[#F1F6FF] px-4 py-3 text-sm font-semibold text-[#2563EB]">{locationLoading?"Finding location...":"⌖ Use my current location"}</button><div className="my-5 text-center text-xs text-slate-400">OR ENTER COORDINATES</div><div className="grid gap-5 sm:grid-cols-2"><InputField label="Latitude" name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange} placeholder="17.3850"/><InputField label="Longitude" name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange} placeholder="78.4867"/></div><p className="mt-5 rounded-xl bg-[#F4F8FF] p-4 text-sm text-slate-600">Only approximate distances are used to help find nearby companions.</p></div>}
        {step===4 && <div className="text-center"><h2 className="text-2xl font-extrabold">Your photo is ready</h2><p className="my-2 text-sm text-slate-500">Your registration photo and live selfie submission were completed earlier.</p><div className="mx-auto mt-6 h-36 w-36 overflow-hidden rounded-full border-4 border-white bg-[#E8F0FF] shadow-lg">{photoUrl?<img src={resolveMediaUrl(photoUrl)} alt="Your registration profile" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-sm">Photo preview unavailable</div>}</div><p className="mt-4 text-sm font-semibold text-emerald-700">Photo submitted</p><p className="mt-5 text-sm text-slate-500">When you select Complete registration, SocioConnect will create your permanent account and sign you in.</p></div>}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E8EEF8] pt-6">{step>1?<button type="button" onClick={()=>{setError("");setStep(s=>s-1);}} disabled={loading} className="rounded-xl border border-[#D8E3F5] bg-white px-5 py-3 text-sm font-semibold">← Back</button>:<span className="text-xs text-slate-400">Your details stay editable.</span>}{step<4?<button type="button" onClick={nextStep} className="rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white">Continue →</button>:<button type="button" onClick={finish} disabled={loading} className="rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{loading?"Creating account...":"Complete registration ✓"}</button>}</div>
      </section><p className="mt-6 text-center text-xs text-slate-400">Made for meaningful connections ✦</p>
    </div></div>;
}
