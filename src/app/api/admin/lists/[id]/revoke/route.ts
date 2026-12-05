import { NextResponse } from "next/server";
import { assertSameOrigin,problem } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
export async function POST(request:Request,context:{params:Promise<{id:string}>}) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to revoke this link.","UNAUTHENTICATED");
  const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  const sql=await getDb();const rows=await sql`UPDATE lists SET revoked_at=now() WHERE id=${id}::uuid AND admin_id=${admin.id}::uuid AND revoked_at IS NULL RETURNING id`;
  if(!rows[0])return problem(404,"Not found","This active draw does not exist.","NOT_FOUND");
  return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
