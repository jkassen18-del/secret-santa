"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function SetupForm() {
  const router = useRouter(); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [confirmation,setConfirmation]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setBusy(true);
    try {
      const response=await fetch("/api/admin/setup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data=await response.json(); if(!response.ok) throw new Error(data.detail ?? "Setup could not be completed.");
      router.replace("/admin/dashboard"); router.refresh();
    } catch(cause) { setError(cause instanceof Error ? cause.message : "Setup could not be completed."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="space-y-5">
    <div><label htmlFor="setup-email" className="mb-2 block text-sm font-semibold">Email address</label><input id="setup-email" className="field" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></div>
    <div><label htmlFor="setup-password" className="mb-2 block text-sm font-semibold">Password</label><input id="setup-password" className="field" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/><p className="mt-2 text-xs text-[var(--muted)]">Use at least 12 characters.</p></div>
    <div><label htmlFor="setup-confirm" className="mb-2 block text-sm font-semibold">Confirm password</label><input id="setup-confirm" className="field" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <button className="btn-primary w-full" disabled={busy} type="submit">{busy ? "Creating account…" : "Create organiser account"}</button>
  </form>;
}
