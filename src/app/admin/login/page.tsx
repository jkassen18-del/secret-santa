import { redirect } from "next/navigation";
import Link from "next/link";
import { hasAdmin, getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";
export const dynamic = "force-dynamic";
export default async function LoginPage() {
  if (!(await hasAdmin())) redirect("/admin/setup");
  if (await getCurrentAdmin()) redirect("/admin/dashboard");
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-14">
    <Link href="/" className="mb-8 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link><p className="eyebrow mb-3">Organiser access</p>
    <h1 className="serif text-5xl text-[var(--forest)]">Welcome back.</h1><p className="mt-4 leading-7 text-[var(--muted)]">Sign in to manage family draws and reveal links.</p>
    <div className="panel mt-8 p-6 sm:p-8"><LoginForm/></div>
  </main>;
}
