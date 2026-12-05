"use client";

import { useState } from "react";

type ShareAssignment = {
  giverName: string;
  receiverName: string;
  revealToken: string;
};

export function ParticipantShareLinks({ assignments, revoked }: { assignments: ShareAssignment[]; revoked: boolean }) {
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  async function copyLink(name: string, token: string) {
    setError("");
    const url = `${window.location.origin}/s/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(name);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Clipboard access was blocked. Open the reveal link and copy its address from your browser.");
    }
  }

  return (
    <section className="mt-10">
      <div className="mb-4">
        <p className="eyebrow">Private participant links</p>
        <h2 className="serif mt-2 text-3xl text-[var(--forest)]">Share each reveal privately</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Copy the link on each person’s row and send it only to that person. Each link reveals one assignment and can be bookmarked.</p>
      </div>
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="panel divide-y divide-[var(--line)] overflow-hidden">
        {assignments.map((assignment) => (
          <div key={assignment.revealToken} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold">{assignment.giverName}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">Is buying for <span className="font-semibold text-[var(--forest)]">{assignment.receiverName}</span></p>
              <a className="mt-1 inline-block break-all text-xs text-[var(--muted)] underline" href={`/s/${assignment.revealToken}`} target="_blank" rel="noreferrer">Open private reveal</a>
            </div>
            <button type="button" className="btn-secondary shrink-0 text-sm" disabled={revoked} onClick={() => copyLink(assignment.giverName, assignment.revealToken)}>
              {revoked ? "Draw revoked" : copied === assignment.giverName ? "Copied" : "Copy link"}
            </button>
          </div>
        ))}
      </div>
      {revoked && <p className="mt-3 text-sm text-red-800">This draw has been revoked. Its participant links no longer work.</p>}
    </section>
  );
}
