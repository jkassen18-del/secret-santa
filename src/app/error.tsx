"use client";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Application error", error.digest);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="serif mt-3 text-5xl text-[var(--forest)]">Let’s try that again.</h1>
      <p className="mt-4 leading-7 text-[var(--muted)]">The page could not be loaded. No assignment has been changed by this error.</p>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">If this is the first setup, ask the organiser to confirm that the Supabase database has the initial SQL migration applied and that DATABASE_URL points to the correct Supabase project.</p>
      <button className="btn-primary mt-8 self-center" onClick={() => reset()}>Try again</button>
    </main>
  );
}
