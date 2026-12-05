"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function LoginForm() {
  const router=useRouter(); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data=await response.json(); if(!response.ok) throw new Error(data.detail ?? "Sign in failed.");
      router.replace("/admin/dashboard"); router.refresh();
    } catch(cause) { setError(cause instanceof Error ? cause.message : "Sign in failed."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="space-y-5">
    <div><label htmlFor="login-email" className="mb-2 block text-sm font-semibold">Email address</label><input id="login-email" className="field" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
    <div><label htmlFor="login-password" className="mb-2 block text-sm font-semibold">Password</label><input id="login-password" className="field" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <button className="btn-primary w-full" disabled={busy} type="submit">{busy ? "Signing in…" : "Sign in"}</button>
  </form>;
}
