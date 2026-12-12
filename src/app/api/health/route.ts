import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hasAdmin } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Reports whether the Worker can reach its D1 database. Never returns secrets.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const db = await getDb();
    await db.prepare("SELECT 1").first();
    const setupDone = await hasAdmin(db);
    return NextResponse.json({ ok: true, setupDone }, { headers });
  } catch (error) {
    return NextResponse.json({ ok: false, message: String((error as Error)?.message ?? error).slice(0, 300) }, { status: 503, headers });
  }
}
