import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { problem } from "@/lib/http";
export const runtime="nodejs";
export async function GET(_request:Request,context:{params:Promise<{id:string}>}) {
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to view this draw.","UNAUTHENTICATED");
  const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  const sql=await getDb();const lists=await sql`SELECT id,name,mode,public_slug,created_at,revoked_at FROM lists WHERE id=${id}::uuid AND admin_id=${admin.id}::uuid LIMIT 1`;
  if(!lists[0])return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  const assignments=await sql`SELECT g.id AS giver_id,g.name AS giver_name,r.id AS receiver_id,r.name AS receiver_name FROM assignments a JOIN participants g ON g.id=a.giver_id JOIN participants r ON r.id=a.receiver_id WHERE a.list_id=${id}::uuid ORDER BY g.name ASC`;
  return NextResponse.json({list:lists[0],assignments},{headers:{"Cache-Control":"no-store"}});
}
