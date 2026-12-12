import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { findRevealGiver } from "@/lib/store";
import { ParticipantReveal } from "@/components/participant-reveal";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export default async function SecretPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32,80}$/i.test(token)) notFound();
  const reveal = await findRevealGiver(await getDb(), token);
  if (!reveal) notFound();
  return <main className="mx-auto flex min-h-[100svh] max-w-2xl flex-col justify-center px-5 py-8 sm:px-8 sm:py-14">
    <Link href="/" className="mb-8 text-sm font-semibold text-[var(--forest)]">← Kassen Family</Link>
    <div className="text-center"><p className="eyebrow mb-3">Your Secret Santa reveal</p><h1 className="serif text-4xl text-[var(--forest)] sm:text-6xl">A little Christmas mystery.</h1><p className="mt-3 text-sm text-[var(--muted)]">This envelope is just for you, {String(reveal.giver_name)}.</p></div>
    <ParticipantReveal token={token} giverName={String(reveal.giver_name)}/>
    <p className="mt-6 text-center text-xs text-[var(--muted)]">This is your private link. Bookmark it, and please do not forward it.</p>
  </main>;
}
