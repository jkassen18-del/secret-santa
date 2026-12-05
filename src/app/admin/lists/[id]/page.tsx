import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ParticipantShareLinks } from "@/components/participant-share-links";

export const dynamic = "force-dynamic";

export default async function DrawDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const sql = await getDb();
  const lists = await sql`SELECT id,name,mode,created_at,revoked_at FROM lists WHERE id=${id}::uuid AND admin_id=${admin.id}::uuid LIMIT 1`;
  if (!lists[0]) notFound();

  const assignments = await sql`SELECT g.name AS giver_name,r.name AS receiver_name,g.reveal_token FROM assignments a JOIN participants g ON g.id=a.giver_id JOIN participants r ON r.id=a.receiver_id WHERE a.list_id=${id}::uuid ORDER BY g.name ASC`;
  const list = lists[0];

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-10">
      <Link href="/admin/dashboard" className="text-sm font-semibold text-[var(--forest)]">← All draws</Link>
      <p className="eyebrow mt-9">Organiser view · Private</p>
      <h1 className="serif mt-2 text-5xl text-[var(--forest)]">{String(list.name)}</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">{assignments.length} assignments · {String(list.mode)} draw · {list.revoked_at ? "Draw revoked" : "Active"}</p>

      <div className="panel mt-8 overflow-hidden">
        <div className="grid grid-cols-2 border-b border-[var(--line)] bg-[var(--paper-deep)] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
          <span>Giving</span><span>Receiving</span>
        </div>
        {assignments.map((pair, index) => (
          <div key={index} className="grid grid-cols-2 border-b border-[var(--line)] px-5 py-4 text-sm last:border-0">
            <span className="font-semibold">{String(pair.giver_name)}</span><span>{String(pair.receiver_name)}</span>
          </div>
        ))}
      </div>

      <ParticipantShareLinks
        revoked={list.revoked_at !== null}
        assignments={assignments.map((pair) => ({
          giverName: String(pair.giver_name),
          receiverName: String(pair.receiver_name),
          revealToken: String(pair.reveal_token),
        }))}
      />
      <p className="mt-5 text-xs leading-5 text-[var(--muted)]">Keep this organiser page private. Each participant should receive only the link shown on their own row.</p>
    </main>
  );
}
