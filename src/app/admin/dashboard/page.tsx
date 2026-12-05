import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { Dashboard } from "@/components/dashboard";
export const dynamic = "force-dynamic";
export default async function DashboardPage() {
  const admin=await getCurrentAdmin();if(!admin)redirect("/admin/login");
  const sql=await getDb();
  const lists=await sql`SELECT l.id,l.name,l.mode,l.public_slug,l.created_at,l.revoked_at,(SELECT count(*)::int FROM participants p WHERE p.list_id=l.id) AS participant_count FROM lists l WHERE l.admin_id=${admin.id}::uuid ORDER BY l.created_at DESC LIMIT 100`;
  return <main className="mx-auto min-h-screen max-w-6xl px-6 py-8 sm:py-12">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6"><div><Link href="/" className="text-xs font-bold tracking-[.18em] text-[var(--muted)]">KASSEN FAMILY / SECRET SANTA</Link><h1 className="serif mt-3 text-4xl text-[var(--forest)] sm:text-5xl">Draw organiser</h1><p className="mt-2 text-sm text-[var(--muted)]">Signed in as {admin.email}</p></div><form action="/api/admin/logout" method="post"><button className="btn-secondary" type="submit">Sign out</button></form></header>
    <Dashboard lists={lists.map(row=>({id:String(row.id),name:String(row.name),mode:String(row.mode) as "random"|"rigged",publicSlug:String(row.public_slug),createdAt:new Date(String(row.created_at)).toLocaleDateString("en-ZA",{day:"numeric",month:"short",year:"numeric"}),participantCount:Number(row.participant_count),revoked:row.revoked_at!==null}))}/>
  </main>;
}
