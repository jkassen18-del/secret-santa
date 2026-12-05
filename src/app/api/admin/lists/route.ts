import { NextResponse } from "next/server";
import { createListSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { randomToken } from "@/lib/crypto";
import { createRandomAssignments,validateRiggedAssignments } from "@/lib/assignments";
import { getAppEnv } from "@/lib/env";
export const runtime="nodejs";
export async function GET() {
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to view your draws.","UNAUTHENTICATED");
  const sql=await getDb();const rows=await sql`SELECT l.id,l.name,l.mode,l.public_slug,l.created_at,l.revoked_at,(SELECT count(*)::int FROM participants p WHERE p.list_id=l.id) AS participant_count FROM lists l WHERE l.admin_id=${admin.id}::uuid ORDER BY l.created_at DESC LIMIT 100`;
  return NextResponse.json({data:rows},{headers:{"Cache-Control":"no-store"}});
}
export async function POST(request:Request) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to create a draw.","UNAUTHENTICATED");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=createListSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input",parsed.error.issues[0]?.message??"Check the draw details.","VALIDATION_ERROR");
  const participantIds=parsed.data.participants.map(()=>crypto.randomUUID());
  const participants=parsed.data.participants.map((name,index)=>({id:participantIds[index],name,reveal_token:randomToken(32)}));
  let pairs;
  try {
    if(parsed.data.mode==="rigged"){
      const requested=(parsed.data.assignments??[]).map(pair=>({giverId:participantIds[pair.giverIndex],receiverId:participantIds[pair.receiverIndex]}));
      pairs=validateRiggedAssignments(participantIds,requested);
    } else pairs=createRandomAssignments(participantIds);
  } catch(error) {return problem(400,"Invalid assignments",error instanceof Error?error.message:"Check the assignments.","INVALID_ASSIGNMENTS");}
  const listId=crypto.randomUUID();const slug=randomToken(24);const sql=await getDb();
  const assignmentRows=pairs.map(pair=>({id:crypto.randomUUID(),giver_id:pair.giverId,receiver_id:pair.receiverId}));
  try {
    await sql.transaction([
      sql`INSERT INTO lists(id,name,admin_id,mode,public_slug) VALUES(${listId}::uuid,${parsed.data.name},${admin.id}::uuid,${parsed.data.mode},${slug})`,
      sql`INSERT INTO participants(id,list_id,name,reveal_token) SELECT p.id::uuid,${listId}::uuid,p.name,p.reveal_token FROM jsonb_to_recordset(${JSON.stringify(participants)}::jsonb) AS p(id text,name text,reveal_token text)`,
      sql`INSERT INTO assignments(id,list_id,giver_id,receiver_id) SELECT a.id::uuid,${listId}::uuid,a.giver_id::uuid,a.receiver_id::uuid FROM jsonb_to_recordset(${JSON.stringify(assignmentRows)}::jsonb) AS a(id text,giver_id text,receiver_id text)`
    ]);
  } catch {return problem(500,"Draw not created","The draw could not be saved. Check that the database migration has been applied.","DRAW_CREATE_FAILED");}
  const {APP_BASE_URL}=await getAppEnv();
  return NextResponse.json({id:listId,shareUrl:`${APP_BASE_URL}/s/${slug}`},{status:201,headers:{"Cache-Control":"no-store"}});
}
