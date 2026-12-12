import Link from "next/link";
function daysToChristmas() { const now=new Date(); const year=now.getMonth()===11&&now.getDate()>25?now.getFullYear()+1:now.getFullYear(); const target=new Date(year,11,25); return Math.max(0,Math.ceil((target.getTime()-new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime())/86400000)); }
export default function HomePage() {
  const days=daysToChristmas();
  return <main className="mx-auto flex min-h-[100svh] max-w-6xl flex-col px-5 sm:px-8">
    <header className="flex flex-wrap items-center justify-between gap-3 py-5 sm:py-7">
      <Link href="/" className="flex min-w-0 items-center gap-2.5 text-xs font-semibold tracking-wide sm:gap-3 sm:text-sm"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--forest)] text-lg text-white" aria-hidden="true">✳</span><span>KASSEN FAMILY <span className="font-normal text-[var(--muted)]">/ Secret Santa</span></span></Link>
      <Link href="/admin/login" className="shrink-0 text-sm font-semibold text-[var(--forest)] underline-offset-4 hover:underline">Organiser sign in</Link>
    </header>
    <section className="grid flex-1 items-center gap-10 py-9 sm:py-14 md:grid-cols-[1.1fr_.9fr] md:gap-12 md:py-20">
      <div className="max-w-2xl"><p className="eyebrow mb-4">A little Christmas tradition</p>
        <h1 className="serif text-[clamp(3.3rem,13vw,6.5rem)] leading-[.94] text-[var(--forest)]">Give a little.<br/>Keep it <span className="italic text-[var(--holly)]">secret.</span></h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-[var(--muted)] sm:mt-7 sm:text-lg sm:leading-8">One draw, one surprise, and one thoughtful gift. A family tradition, organised without the group-chat chaos.</p>
        <div className="mt-7 flex flex-col items-start gap-3 sm:mt-9 sm:flex-row sm:items-center"><Link className="btn-primary w-full sm:w-auto" href="/admin/login">Open organiser <span aria-hidden="true">↗</span></Link><span className="text-sm text-[var(--muted)]">Have a private reveal link? Open it directly.</span></div>
      </div>
      <div className="relative mx-auto w-full max-w-md px-2 pb-5 sm:px-0"><div className="absolute -inset-2 rotate-2 rounded-[1.6rem] border border-[var(--gold)]/40 sm:-inset-5 sm:rotate-3" aria-hidden="true"/>
        <div className="relative overflow-hidden rounded-[1.3rem] bg-[var(--forest)] px-6 py-8 text-white shadow-xl sm:rounded-[1.6rem] sm:p-10">
          <div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.2em] text-white/65 sm:text-xs">DECEMBER TRADITION</span><span className="text-2xl text-[#e6c997]" aria-hidden="true">✦</span></div>
          <div className="my-12 text-center sm:my-16"><p className="serif text-4xl leading-tight sm:text-5xl">The best gifts<br/><span className="italic text-[#e6c997]">are thoughtful.</span></p><div className="mx-auto mt-7 h-px w-16 bg-white/30"/><p className="mt-4 text-sm tracking-wide text-white/70">A name drawn. A secret kept.</p></div>
          <div className="flex items-center justify-between gap-2 border-t border-white/20 pt-5 text-[9px] tracking-[.16em] text-white/60 sm:text-xs"><span>MADE FOR THE FAMILY</span><span>EST. CHRISTMAS</span></div>
        </div>
        <div className="absolute -bottom-1 -left-1 rounded-xl border border-[var(--line)] bg-[var(--white)] px-4 py-3 shadow-md sm:-left-4"><p className="text-xs font-semibold text-[var(--forest)]">Christmas is in {days} days</p><p className="mt-1 text-[11px] text-[var(--muted)]">A little something to look forward to.</p></div>
      </div>
    </section>
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] py-5 text-[11px] text-[var(--muted)] sm:py-6 sm:text-xs"><span>© {new Date().getFullYear()} Kassen Family</span><span>Made for the people who make Christmas.</span></footer>
  </main>;
}
