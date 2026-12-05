"use client";
import { useMemo,useState } from "react";
import { useRouter } from "next/navigation";
import { CreateListForm } from "@/components/create-list-form";
type Draw={id:string;name:string;mode:"random"|"rigged";publicSlug:string;createdAt:string;participantCount:number;revoked:boolean};
export function Dashboard({lists}:{lists:Draw[]}){
  const router=useRouter();const [error,setError]=useState("");const [busyId,setBusyId]=useState("");const activeCount=useMemo(()=>lists.filter(l=>!l.revoked).length,[lists]);
  async function action(id:string,kind:"revoke"|"regenerate"){
    setError("");const prompt=kind==="revoke"?"Revoke this share link? Existing reveal links will stop working too.":"Replace every current assignment with a new random draw? Previously revealed recipients will change.";
    if(!window.confirm(prompt))return;setBusyId(id);
    try{const response=await fetch(`/api/admin/lists/${id}/${kind}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(kind==="regenerate"?{mode:"random"}:{})});const data=await response.json();if(!response.ok)throw new Error(data.detail??"The action failed.");router.refresh();}
    catch(cause){setError(cause instanceof Error?cause.message:"The action failed.");}finally{setBusyId("");}
  }
  return <div className="grid gap-10 py-8 lg:grid-cols-[.9fr_1.1fr]">
    <section><div className="mb-5"><p className="eyebrow">New draw</p><h2 className="serif mt-2 text-3xl text-[var(--forest)]">Set up a list</h2></div><div className="panel p-5 sm:p-7"><CreateListForm/></div></section>
    <section><div className="mb-5 flex items-end justify-between gap-4"><div><p className="eyebrow">Your workspace</p><h2 className="serif mt-2 text-3xl text-[var(--forest)]">Family draws</h2></div><span className="rounded-full bg-[var(--paper-deep)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">{activeCount} active</span></div>
      {error&&<p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {lists.length===0?<div className="panel p-8 text-center"><p className="serif text-2xl text-[var(--forest)]">Nothing drawn yet.</p><p className="mt-2 text-sm text-[var(--muted)]">Create your first list to get started.</p></div>:<div className="space-y-3">{lists.map(list=><article key={list.id} className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-semibold">{list.name}</h3><p className="mt-1 text-xs text-[var(--muted)]">{list.participantCount} participants · {list.mode} draw · Created {list.createdAt}</p></div><span className={list.revoked?"rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800":"rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-900"}>{list.revoked?"Link revoked":"Active"}</span></div>
        <div className="mt-4 flex flex-wrap gap-2"><a className="btn-secondary text-sm" href={`/admin/lists/${list.id}`}>View assignments</a><button className="btn-secondary text-sm" disabled={busyId===list.id||list.revoked} onClick={()=>action(list.id,"regenerate")}>Regenerate randomly</button><button className="btn-secondary btn-danger text-sm" disabled={busyId===list.id||list.revoked} onClick={()=>action(list.id,"revoke")}>Revoke link</button></div>
        {!list.revoked&&<p className="mt-3 break-all text-xs text-[var(--muted)]">Share link: <a className="underline" href={`/s/${list.publicSlug}`}>/s/{list.publicSlug}</a></p>}
      </article>)}</div>}
    </section>
  </div>;
}
