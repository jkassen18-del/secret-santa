"use client";
import { useMemo,useState } from "react";
import { useRouter } from "next/navigation";
type Mode="random"|"rigged";
export function CreateListForm(){
  const router=useRouter();const [name,setName]=useState("Family Secret Santa");const [rawNames,setRawNames]=useState("");const [mode,setMode]=useState<Mode>("random");
  const [rigged,setRigged]=useState<Record<number,number>>({});const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  const names=useMemo(()=>rawNames.split("\n").map(v=>v.trim()).filter(Boolean),[rawNames]);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");if(names.length<2){setError("Add at least two participants, one name per line.");return;}if(names.length>100){setError("A draw can have up to 100 participants.");return;}
    const assignments=mode==="rigged"?names.flatMap((_,giverIndex)=>rigged[giverIndex]===undefined?[]:[{giverIndex,receiverIndex:rigged[giverIndex]}]):undefined;setBusy(true);
    try{const response=await fetch("/api/admin/lists",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,participants:names,mode,assignments})});const data=await response.json();if(!response.ok)throw new Error(data.detail??"The draw could not be created.");
      router.push(`/admin/lists/${data.id}`);router.refresh();
    }catch(cause){setError(cause instanceof Error?cause.message:"The draw could not be created.");}finally{setBusy(false);}
  }
  return <form onSubmit={submit} className="space-y-5">
    <div><label htmlFor="list-name" className="mb-2 block text-sm font-semibold">Draw name</label><input id="list-name" className="field" value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={80} required/></div>
    <fieldset><legend className="mb-2 text-sm font-semibold">Assignment method</legend><div className="grid grid-cols-2 gap-2">
      <label className={mode==="random"?"cursor-pointer rounded-xl border border-[var(--forest)] bg-[#eef4ef] p-3":"cursor-pointer rounded-xl border border-[var(--line)] p-3"}><input className="mr-2 accent-[var(--forest)]" type="radio" name="mode" checked={mode==="random"} onChange={()=>setMode("random")}/><span className="text-sm font-semibold">Random</span><span className="mt-1 block pl-6 text-xs text-[var(--muted)]">Shuffled draw</span></label>
      <label className={mode==="rigged"?"cursor-pointer rounded-xl border border-[var(--forest)] bg-[#eef4ef] p-3":"cursor-pointer rounded-xl border border-[var(--line)] p-3"}><input className="mr-2 accent-[var(--forest)]" type="radio" name="mode" checked={mode==="rigged"} onChange={()=>setMode("rigged")}/><span className="text-sm font-semibold">Rigged</span><span className="mt-1 block pl-6 text-xs text-[var(--muted)]">Pin some, rest random</span></label>
    </div></fieldset>
    <div><label htmlFor="participants" className="mb-2 block text-sm font-semibold">Participants</label><textarea id="participants" className="field min-h-36 resize-y" placeholder={"Jamal\nLogan\nKurt\nCandice"} value={rawNames} onChange={e=>{setRawNames(e.target.value);setRigged({});}} required aria-describedby="participant-help"/><p id="participant-help" className="mt-2 text-xs text-[var(--muted)]">One name per line. Names must be unique. 2–100 participants.</p></div>
    {mode==="rigged"&&names.length>=2&&<fieldset className="space-y-3 rounded-xl border border-[var(--line)] p-4"><legend className="px-1 text-sm font-semibold">Pinned matches</legend><p className="text-xs text-[var(--muted)]">Pick who each person gets, or leave them on Random. Anyone left on Random is shuffled among the remaining recipients. Nobody can get themselves.</p>
      {names.map((giver,index)=>{const taken=new Set(Object.entries(rigged).filter(([g])=>Number(g)!==index).map(([,r])=>r));
        return <div key={index} className="grid grid-cols-[.8fr_1.2fr] items-center gap-3"><span className="text-sm font-medium">{giver}</span><select className="field text-sm" aria-label={`Recipient for ${giver}`} value={rigged[index]===undefined?"":String(rigged[index])} onChange={e=>setRigged(current=>{const next={...current};if(e.target.value==="")delete next[index];else next[index]=Number(e.target.value);return next;})}><option value="">Random</option>{names.map((receiver,receiverIndex)=><option key={receiverIndex} value={receiverIndex} disabled={receiverIndex===index||taken.has(receiverIndex)}>{receiver}</option>)}</select></div>;})}
    </fieldset>}
    {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <button type="submit" className="btn-primary w-full" disabled={busy}>{busy?"Creating draw…":"Create Secret Santa draw"}</button>
  </form>;
}
