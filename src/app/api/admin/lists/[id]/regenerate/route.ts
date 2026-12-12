import { NextResponse } from "next/server";
import { regenerateSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getActiveListId,getParticipantIds,replaceAssignments } from "@/lib/store";
import { createRandomAssignments,completeRiggedAssignments } from "@/lib/assignments";
export const runtime="nodejs";
export async function POST(request:Request,context:{params:Promise<{id:string}>}) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to regenerate this draw.","UNAUTHENTICATED");
  const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=regenerateSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input","Choose a valid assignment method.","VALIDATION_ERROR");
  const db=await getDb();
  if(!(await getActiveListId(db,id,admin.id)))return problem(404,"Not found","This active draw does not exist.","NOT_FOUND");
  const ids=await getParticipantIds(db,id);
  let pairs;
  try {
    if(parsed.data.mode==="rigged"){
      const requested=(parsed.data.assignments??[]).map(pair=>({giverId:ids[pair.giverIndex],receiverId:ids[pair.receiverIndex]}));
      pairs=completeRiggedAssignments(ids,requested);
    } else pairs=createRandomAssignments(ids);
  } catch(error) {return problem(400,"Invalid assignments",error instanceof Error?error.message:"Check the assignments.","INVALID_ASSIGNMENTS");}
  const rows=pairs.map(pair=>({id:crypto.randomUUID(),giver_id:pair.giverId,receiver_id:pair.receiverId}));
  try {
    await replaceAssignments(db,{listId:id,adminId:admin.id,mode:parsed.data.mode,assignments:rows});
  } catch {return problem(500,"Regeneration failed","The assignments were not changed. Try again.","REGENERATION_FAILED");}
  return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
