import { redirect } from "next/navigation";
import Link from "next/link";
import { hasAdmin } from "@/lib/auth";
import { SetupForm } from "@/components/setup-form";
export const dynamic = "force-dynamic";
export default async function SetupPage() {
  if (await hasAdmin()) redirect("/admin/login");
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-14">
    <Link href="/" className="mb-8 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link><p className="eyebrow mb-3">One-time setup</p>
    <h1 className="serif text-5xl text-[var(--forest)]">Create the organiser account.</h1>
    <p className="mt-4 leading-7 text-[var(--muted)]">This creates the first administrator. Setup closes automatically once the account exists.</p>
    <div className="panel mt-8 p-6 sm:p-8"><SetupForm/></div>
  </main>;
}
