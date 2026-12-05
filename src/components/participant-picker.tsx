"use client";
import { useState } from "react";
type Participant={id:string;name:string};
export function ParticipantPicker({listSlug,participants}:{listSlug:string;participants:Participant[]}) {
  const [participantId,setParticipantId]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); if(!participantId){setError("Choose your name first.");return;} setBusy(true);
    try {
      const response=await fetch("/api/reveal",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({listSlug,participantId})});
      const data=await response.json(); if(!response.ok) throw new Error(data.detail ?? "Your reveal could not be opened.");
      window.location.assign(data.revealPath);
    } catch(cause) {setError(cause instanceof Error?cause.message:"Your reveal could not be opened.");setBusy(false);}
  }
  return <form onSubmit={submit} className="space-y-5">
    <div><label htmlFor="participant" className="mb-2 block text-sm font-semibold">I am…</label><select id="participant" className="field" value={participantId} onChange={e=>setParticipantId(e.target.value)} required><option value="">Choose your name</option>{participants.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
    {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <button className="btn-primary w-full" disabled={busy||!participantId} type="submit">{busy?"Opening your reveal…":"Reveal my Secret Santa"}</button>
  </form>;
}
