import Link from "next/link";
export default function HomePage() {
  return <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
    <header className="flex items-center justify-between py-7">
      <Link href="/" className="flex items-center gap-3 text-sm font-semibold tracking-wide"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--forest)] text-lg text-white" aria-hidden="true">✳</span>KASSEN FAMILY <span className="font-normal text-[var(--muted)]">/ Secret Santa</span></Link>
      <Link href="/admin/login" className="text-sm font-semibold text-[var(--forest)] underline-offset-4 hover:underline">Admin sign in</Link>
    </header>
    <section className="grid flex-1 items-center gap-12 py-16 md:grid-cols-[1.1fr_.9fr] md:py-24">
      <div className="max-w-2xl"><p className="eyebrow mb-5">A little Christmas tradition</p>
        <h1 className="serif text-6xl leading-[.98] text-[var(--forest)] sm:text-7xl md:text-8xl">Give a little.<br/>Keep it <span className="italic text-[var(--holly)]">secret.</span></h1>
        <p className="mt-7 max-w-lg text-lg leading-8 text-[var(--muted)]">One draw, one surprise, and one thoughtful gift. The family Secret Santa is organised here, without the group-chat chaos.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link className="btn-primary" href="/admin/login">Open organiser <span aria-hidden="true">↗</span></Link><span className="inline-flex items-center px-2 text-sm text-[var(--muted)]">Have a reveal link? Open it directly.</span></div>
      </div>
      <div className="relative mx-auto w-full max-w-md"><div className="absolute -inset-5 rotate-3 rounded-[2rem] border border-[var(--gold)]/30" aria-hidden="true"/>
        <div className="relative overflow-hidden rounded-[1.6rem] bg-[var(--forest)] p-8 text-white shadow-xl sm:p-10">
          <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.2em] text-white/65">DECEMBER TRADITION</span><span className="text-2xl text-[#e6c997]" aria-hidden="true">✦</span></div>
          <div className="my-16 text-center"><p className="serif text-5xl leading-tight">The best gifts<br/><span className="italic text-[#e6c997]">are thoughtful.</span></p><div className="mx-auto mt-8 h-px w-16 bg-white/30"/><p className="mt-5 text-sm tracking-wide text-white/70">A name drawn. A secret kept.</p></div>
          <div className="flex items-center justify-between border-t border-white/20 pt-5 text-xs tracking-widest text-white/60"><span>MADE FOR THE FAMILY</span><span>EST. CHRISTMAS</span></div>
        </div><div className="absolute -bottom-7 -left-4 rounded-xl border border-[var(--line)] bg-[var(--white)] px-5 py-3 shadow-md"><p className="text-xs font-semibold text-[var(--forest)]">A thoughtful little tradition</p><p className="mt-1 text-[11px] text-[var(--muted)]">Simple. Personal. Secret.</p></div>
      </div>
    </section>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] py-6 text-xs text-[var(--muted)]"><span>© {new Date().getFullYear()} Kassen Family</span><span>Made for the people who make Christmas.</span></footer>
  </main>;
}
