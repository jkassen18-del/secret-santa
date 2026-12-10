import { NextResponse } from "next/server";
import { getAppEnv } from "@/lib/env";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Reports whether the Worker can reach the database. Never returns secrets:
// the connection string, its password and its user are redacted from errors.
function describe(error: unknown, secrets: string[]) {
  const err = error as { code?: unknown; name?: unknown; message?: unknown };
  let message = typeof err?.message === "string" ? err.message : String(error);
  for (const secret of secrets) if (secret.length > 3) message = message.split(secret).join("[redacted]");
  return { name: String(err?.name ?? "Error"), code: err?.code === undefined ? null : String(err.code), message: message.slice(0, 300) };
}

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  let secrets: string[] = [];
  let step = "env";
  let info: { urlShape: string; host: string | null; user: string } | null = null;
  try {
    const { DATABASE_URL } = await getAppEnv();
    const url = DATABASE_URL ?? "";
    const match = url.trim().match(/^postgres(?:ql)?:\/\/(.+)@([^@/]+)\//);
    const creds = match?.[1] ?? "";
    const sep = creds.indexOf(":");
    secrets = [url, creds, sep === -1 ? "" : creds.slice(sep + 1), sep === -1 ? creds : creds.slice(0, sep)];
    info = { urlShape: match ? "ok" : "unparseable", host: match?.[2] ?? null, user: sep === -1 ? creds : creds.slice(0, sep) };
    step = "connect";
    const sql = await getDb();
    await sql`SELECT 1`;
    step = "schema";
    await sql`SELECT count(*)::int AS n FROM admins`;
    return NextResponse.json({ ok: true, step: "done" }, { headers });
  } catch (error) {
    return NextResponse.json({ ok: false, step, target: info, ...describe(error, secrets) }, { status: 503, headers });
  }
}
