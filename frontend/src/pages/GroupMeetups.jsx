import { useCallback, useEffect, useState } from "react";
import { CalendarDays, MapPin, Users, Plus, RefreshCw, Check, X, Clock } from "lucide-react";
import groupMeetupService from "../services/groupMeetupService";

const today = new Date().toLocaleDateString("en-CA");
const emptyForm = { title:"", description:"", location:"", meetupDate:"", meetupTime:"", maxParticipants:8 };

export default function GroupMeetupsPanel(){
 const [discover,setDiscover]=useState([]);
 const [mine,setMine]=useState([]);
 const [tab,setTab]=useState("discover");
 const [form,setForm]=useState(emptyForm);
 const [showForm,setShowForm]=useState(false);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{const [d,m]=await Promise.all([groupMeetupService.discover(),groupMeetupService.mine()]);setDiscover(d||[]);setMine(m||[]);}
  catch(e){setError(e.response?.data?.message||"Unable to load group meetups.");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{load();},[load]);
 async function run(key,fn){if(busy)return;setBusy(key);setError("");try{await fn();await load();}catch(e){setError(e.response?.data?.message||"That action could not be completed.");}finally{setBusy("");}}
 async function create(e){e.preventDefault();await run("create",async()=>{await groupMeetupService.create(form);setForm(emptyForm);setShowForm(false);setTab("mine");});}
 const list=tab==="discover"?discover:mine;
 return <div className="space-y-6 pb-8">
  <section className="rounded-3xl border border-[#cbdcff] bg-gradient-to-br from-[#eaf1ff] to-white p-6 sm:p-8">
   <div className="flex flex-wrap items-center justify-between gap-4">
    <div><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Meet together</p><h1 className="mt-2 text-3xl font-extrabold text-[#172747]">Group meetups</h1><p className="mt-2 max-w-xl text-sm text-slate-600">Discover plans created by your accepted matches, request to join, and meet as a group.</p></div>
    <button onClick={()=>setShowForm(v=>!v)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"><Plus size={17}/>{showForm?"Close":"Create meetup"}</button>
   </div>
  </section>
  {showForm&&<form onSubmit={create} className="space-y-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
   <h2 className="font-bold text-slate-800">Create a group meetup</h2>
   <div className="grid gap-3 sm:grid-cols-2">
    <input required maxLength={120} placeholder="Meetup title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="rounded-xl border p-3 text-sm"/>
    <input required maxLength={255} placeholder="Location / public place" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className="rounded-xl border p-3 text-sm"/>
    <input required type="date" min={today} value={form.meetupDate} onChange={e=>setForm({...form,meetupDate:e.target.value})} className="rounded-xl border p-3 text-sm"/>
    <input required type="time" value={form.meetupTime} onChange={e=>setForm({...form,meetupTime:e.target.value})} className="rounded-xl border p-3 text-sm"/>
    <input required type="number" min="2" max="30" value={form.maxParticipants} onChange={e=>setForm({...form,maxParticipants:Number(e.target.value)})} className="rounded-xl border p-3 text-sm" aria-label="Maximum participants"/>
   </div>
   <textarea rows="3" maxLength={500} placeholder="Description (optional)" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full rounded-xl border p-3 text-sm"/>
   <p className="text-xs text-slate-500">You are counted as the first participant. Only accepted matches can discover and request to join. An emergency contact is required.</p>
   <button disabled={busy==="create"} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy==="create"?"Creating…":"Publish group meetup"}</button>
  </form>}
  <div className="flex gap-2"><button onClick={()=>setTab("discover")} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab==="discover"?"bg-blue-600 text-white":"bg-white text-slate-600 border"}`}>Discover ({discover.length})</button><button onClick={()=>setTab("mine")} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab==="mine"?"bg-blue-600 text-white":"bg-white text-slate-600 border"}`}>My groups ({mine.length})</button><button onClick={load} className="ml-auto rounded-xl border bg-white p-2 text-slate-600" aria-label="Refresh"><RefreshCw size={17}/></button></div>
  {error&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
  {loading?<div className="py-16 text-center text-sm text-slate-500">Loading group meetups…</div>:list.length===0?<div className="rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">{tab==="discover"?"No upcoming group meetups from your accepted matches yet.":"You have not created or joined any group meetups yet."}</div>:
   <div className="grid gap-4 lg:grid-cols-2">{list.map(g=><article key={g.id} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-[#172747]">{g.title}</h2><p className="mt-1 text-xs text-slate-500">Hosted by {g.creator?.fullName||"SocioConnect member"}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{g.status}</span></div>
    {g.description&&<p className="text-sm text-slate-600">{g.description}</p>}
    <div className="grid gap-2 text-sm text-slate-600"><p className="flex items-center gap-2"><MapPin size={16}/>{g.location}</p><p className="flex items-center gap-2"><CalendarDays size={16}/>{new Date(g.meetupDatetime).toLocaleDateString()} <Clock size={15}/>{new Date(g.meetupDatetime).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</p><p className="flex items-center gap-2"><Users size={16}/>{g.approvedCount}/{g.maxParticipants} participants</p></div>
    <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Participants</p><div className="flex flex-wrap gap-2">{(g.participants||[]).map(p=><span key={p.userId} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{p.fullName}{p.userId===g.creator?.userId?" · Host":""}</span>)}</div></div>
    {g.createdByMe&&g.joinRequests?.length>0&&<div className="space-y-2 border-t pt-3"><p className="text-xs font-bold uppercase tracking-wide text-amber-700">Join requests</p>{g.joinRequests.map(p=><div key={p.userId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-3"><span className="text-sm font-medium">{p.fullName}</span><span className="flex gap-2"><button disabled={!!busy} onClick={()=>run(`${g.id}-${p.userId}`,()=>groupMeetupService.approve(g.id,p.userId))} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"><Check size={14}/></button><button disabled={!!busy} onClick={()=>run(`${g.id}-${p.userId}`,()=>groupMeetupService.decline(g.id,p.userId))} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-600 border"><X size={14}/></button></span></div>)}</div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
     {g.createdByMe?<button disabled={!!busy||g.status!=="OPEN"} onClick={()=>run(`cancel-${g.id}`,()=>groupMeetupService.cancel(g.id))} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-40">Cancel meetup</button>:
      g.myStatus==="APPROVED"?<span className="text-xs font-semibold text-emerald-700">You are a participant</span>:
      g.myStatus==="REQUESTED"?<span className="text-xs font-semibold text-amber-700">Request pending</span>:
      g.myStatus==="DECLINED"?<span className="text-xs text-slate-500">Request declined</span>:
      <button disabled={!!busy||g.approvedCount>=g.maxParticipants||g.status!=="OPEN"} onClick={()=>run(`join-${g.id}`,()=>groupMeetupService.request(g.id))} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Request to join</button>}
     <span className="text-xs text-slate-400">Public-place meetups are recommended</span>
    </div>
   </article>)}</div>}
 </div>;
}
