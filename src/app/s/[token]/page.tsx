import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { findReveal } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SecretPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32,80}$/i.test(token)) notFound();

  const reveal = await findReveal(await getDb(), token);
  if (!reveal) notFound();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-14">
      <Link href="/" className="mb-9 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link>
      <p className="eyebrow mb-3">Your Secret Santa reveal</p>
      <h1 className="serif text-5xl text-[var(--forest)] sm:text-6xl">It’s a secret, {String(reveal.giver_name)}.</h1>
      <div className="panel mt-8 overflow-hidden">
        <div className="bg-[var(--forest)] px-7 py-8 text-center text-white sm:px-10">
          <p className="text-xs font-bold tracking-[.2em] text-white/65">YOU ARE BUYING FOR</p>
          <p className="serif mt-5 text-4xl sm:text-5xl">{String(reveal.receiver_name)}</p>
          <p className="mt-4 text-sm text-white/70">Make it thoughtful. Keep it quiet.</p>
        </div>
        <div className="p-6 text-center text-sm text-[var(--muted)]">Bookmark this private reveal link to open it again. Do not share it with the group.</div>
      </div>
    </main>
  );
}
