import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { ParticipantPicker } from "@/components/participant-picker";
export const dynamic = "force-dynamic";
export default async function SecretPage({params}:{params:Promise<{token:string}>}) {
  const {token}=await params;if(!/^[a-f0-9]{32,80}$/i.test(token))notFound();
  const sql=await getDb();
  const lists=await sql`SELECT id,name FROM lists WHERE public_slug=${token} AND revoked_at IS NULL LIMIT 1`;
  if(lists[0]){
    const people=await sql`SELECT id,name FROM participants WHERE list_id=${String(lists[0].id)}::uuid ORDER BY name ASC`;
    return <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-14"><Link href="/" className="mb-9 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link><p className="eyebrow mb-3">Your family draw</p><h1 className="serif text-5xl text-[var(--forest)] sm:text-6xl">{String(lists[0].name)}</h1><p className="mt-4 leading-7 text-[var(--muted)]">Choose your name to reveal who you are buying for.</p><div className="panel mt-8 p-6 sm:p-8"><ParticipantPicker listSlug={token} participants={people.map(row=>({id:String(row.id),name:String(row.name)}))}/></div><p className="mt-6 text-center text-xs leading-5 text-[var(--muted)]">Keep your reveal private. Please do not open someone else’s name.</p></main>;
  }
  const reveals=await sql`SELECT p.name AS giver_name,r.name AS receiver_name FROM participants p JOIN assignments a ON a.giver_id=p.id JOIN participants r ON r.id=a.receiver_id JOIN lists l ON l.id=p.list_id WHERE p.reveal_token=${token} AND l.revoked_at IS NULL LIMIT 1`;
  if(!reveals[0])notFound();
  return <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-14"><Link href="/" className="mb-9 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link><p className="eyebrow mb-3">Your Secret Santa reveal</p><h1 className="serif text-5xl text-[var(--forest)] sm:text-6xl">It’s a secret, {String(reveals[0].giver_name)}.</h1><div className="panel mt-8 overflow-hidden"><div className="bg-[var(--forest)] px-7 py-8 text-center text-white sm:px-10"><p className="text-xs font-bold tracking-[.2em] text-white/65">YOU ARE BUYING FOR</p><p className="serif mt-5 text-4xl sm:text-5xl">{String(reveals[0].receiver_name)}</p><p className="mt-4 text-sm text-white/70">Make it thoughtful. Keep it quiet.</p></div><div className="p-6 text-center text-sm text-[var(--muted)]">Bookmark this reveal link to open it again. Do not share it with the group.</div></div></main>;
}
