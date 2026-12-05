import Link from "next/link";
export default function NotFound(){
  return <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16 text-center"><p className="eyebrow">That link is unavailable</p><h1 className="serif mt-3 text-5xl text-[var(--forest)]">The secret has moved.</h1><p className="mt-4 leading-7 text-[var(--muted)]">This draw may have been revoked, or the link may be incorrect.</p><Link href="/" className="btn-primary mt-8 self-center">Back to the family page</Link></main>;
}
