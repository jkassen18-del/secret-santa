import { NextResponse } from "next/server";
import { regenerateSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createRandomAssignments,validateRiggedAssignments } from "@/lib/assignments";
export const runtime="nodejs";
export async function POST(request:Request,context:{params:Promise<{id:string}>}) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to regenerate this draw.","UNAUTHENTICATED");
  const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=regenerateSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input","Choose a valid assignment method.","VALIDATION_ERROR");
  const sql=await getDb();const lists=await sql`SELECT id FROM lists WHERE id=${id}::uuid AND admin_id=${admin.id}::uuid AND revoked_at IS NULL LIMIT 1`;
  if(!lists[0])return problem(404,"Not found","This active draw does not exist.","NOT_FOUND");
  const participants=await sql`SELECT id FROM participants WHERE list_id=${id}::uuid ORDER BY id ASC`;const ids=participants.map(row=>String(row.id));
  let pairs;
  try {
    if(parsed.data.mode==="rigged"){
      const requested=(parsed.data.assignments??[]).map(pair=>({giverId:ids[pair.giverIndex],receiverId:ids[pair.receiverIndex]}));
      pairs=validateRiggedAssignments(ids,requested);
    } else pairs=createRandomAssignments(ids);
  } catch(error) {return problem(400,"Invalid assignments",error instanceof Error?error.message:"Check the assignments.","INVALID_ASSIGNMENTS");}
  const rows=pairs.map(pair=>({id:crypto.randomUUID(),giver_id:pair.giverId,receiver_id:pair.receiverId}));
  try {
    await sql.begin(async tx => {
      await tx`DELETE FROM assignments WHERE list_id=${id}::uuid`;
      await tx`INSERT INTO assignments(id,list_id,giver_id,receiver_id) SELECT a.id::uuid,${id}::uuid,a.giver_id::uuid,a.receiver_id::uuid FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) AS a(id text,giver_id text,receiver_id text)`;
      await tx`UPDATE lists SET mode=${parsed.data.mode} WHERE id=${id}::uuid AND admin_id=${admin.id}::uuid`;
    });
  } catch {return problem(500,"Regeneration failed","The assignments were not changed. Try again.","REGENERATION_FAILED");}
  return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
