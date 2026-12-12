"use client";
import { useState } from "react";
type ShareAssignment={giverName:string;receiverName:string;revealToken:string};
export function ParticipantShareLinks({assignments,revoked}:{assignments:ShareAssignment[];revoked:boolean}) {
 const [copied,setCopied]=useState("");
 const [allCopied,setAllCopied]=useState(false);
 const [error,setError]=useState("");
 function invitationList() {
  return [
   "Secret Santa invitations",
   "",
   ...assignments.flatMap(a=>[
    a.giverName,
    `${window.location.origin}/s/${a.revealToken}`,
    ""
   ]),
   "Please keep your own recipient a secret!"
  ].join("\n");
 }
 async function shareAll() {
  setError("");setAllCopied(false);
  const message=invitationList();
  let copiedToClipboard=false;
  try {
   await navigator.clipboard.writeText(message);
   copiedToClipboard=true;
  } catch {}
  try {
   if(navigator.share) {
    await navigator.share({title:"Secret Santa invitations",text:message});
    setAllCopied(true);
    return;
   }
   if(copiedToClipboard) { setAllCopied(true);return; }
   throw new Error("Sharing and clipboard access are unavailable in this browser.");
  } catch(e) {
   if(e instanceof Error&&e.name==="AbortError") {
    if(copiedToClipboard)setAllCopied(true);
    return;
   }
   if(copiedToClipboard) { setAllCopied(true);return; }
   setError("Could not share or copy the invitation list. Please try again or copy each invitation separately.");
  }
 }
 async function copyLink(name:string,token:string) {
  setError("");const url=`${window.location.origin}/s/${token}`;const invite=`Your Secret Santa envelope is ready! Open your private reveal here: ${url}\nKeep your recipient a secret.`;
  try{if(navigator.share){await navigator.share({title:"Your Secret Santa reveal",text:invite});setCopied(name);return;}await navigator.clipboard.writeText(invite);setCopied(name);window.setTimeout(()=>setCopied(""),1800);}
  catch(e){if(e instanceof Error&&e.name==="AbortError")return;try{window.prompt("Copy this private invitation",invite);}catch{}setError("If the invitation was not copied, open the reveal link and share it privately.");}
 }
 return <section className="mt-10"><div className="mb-4"><p className="eyebrow">Private invitations</p><h2 className="serif mt-2 text-3xl text-[var(--forest)]">Send each person their envelope</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Use Share to send an individual invitation. Each link is unique and reveals only that person’s assignment.</p></div>
 {error&&<p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
 <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--paper-deep)] p-4"><div><p className="text-sm font-semibold text-[var(--forest)]">Share every invitation at once</p><p className="mt-1 text-xs leading-5 text-[var(--muted)]">Creates one message with each participant’s name and private reveal link.</p><p className="mt-2 text-xs leading-5 text-red-800">Privacy: anyone who receives this full list can open every assignment. Only send it to the organiser or someone you trust to distribute the links privately.</p></div><button type="button" className="btn-primary w-full shrink-0 text-sm sm:w-auto" disabled={revoked||assignments.length===0} onClick={shareAll}>{revoked?"Draw revoked":allCopied?"All invitations ready":"Share all invitations"}</button></div>
 <div className="panel divide-y divide-[var(--line)] overflow-hidden">{assignments.map(a=><div key={a.revealToken} className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"><div className="min-w-0"><p className="break-words text-sm font-semibold">{a.giverName}</p><p className="mt-1 break-words text-sm text-[var(--muted)]">Buying for <span className="font-semibold text-[var(--forest)]">{a.receiverName}</span></p></div><button type="button" className="btn-secondary w-full shrink-0 text-sm sm:w-auto" disabled={revoked} onClick={()=>copyLink(a.giverName,a.revealToken)}>{revoked?"Draw revoked":copied===a.giverName?"Invitation ready":"Share invitation"}</button></div>)}</div>
 {revoked&&<p className="mt-3 text-sm text-red-800">This draw has been revoked. Its participant links no longer work.</p>}
 </section>;
}
