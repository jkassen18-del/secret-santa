import { NextResponse } from "next/server";
import { createListSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createList,listsForAdmin } from "@/lib/store";
import { randomToken } from "@/lib/crypto";
import { createRandomAssignments,completeRiggedAssignments } from "@/lib/assignments";
export const runtime="nodejs";
export async function GET() { const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to view your draws.","UNAUTHENTICATED");const rows=await listsForAdmin(await getDb(),admin.id);return NextResponse.json({data:rows},{headers:{"Cache-Control":"no-store"}}); }
export async function POST(request:Request) {
 if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
 const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to create a draw.","UNAUTHENTICATED");
 let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
 const parsed=createListSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input",parsed.error.issues[0]?.message??"Check the draw details.","VALIDATION_ERROR");
 const participantIds=parsed.data.participants.map(()=>crypto.randomUUID());const participants=parsed.data.participants.map((name,index)=>({id:participantIds[index],name,reveal_token:randomToken(32)}));let pairs;
 try{if(parsed.data.mode==="rigged"){const requested=(parsed.data.assignments??[]).map(pair=>({giverId:participantIds[pair.giverIndex],receiverId:participantIds[pair.receiverIndex]}));pairs=completeRiggedAssignments(participantIds,requested);}else pairs=createRandomAssignments(participantIds);}catch(error){return problem(400,"Invalid assignments",error instanceof Error?error.message:"Check the assignments.","INVALID_ASSIGNMENTS");}
 const listId=crypto.randomUUID();const slug=randomToken(24);const db=await getDb();const assignmentRows=pairs.map(pair=>({id:crypto.randomUUID(),giver_id:pair.giverId,receiver_id:pair.receiverId}));
 try{await createList(db,{id:listId,adminId:admin.id,name:parsed.data.name,mode:parsed.data.mode,slug,participants,assignments:assignmentRows,budgetAmount:parsed.data.budgetAmount??null,currency:parsed.data.currency,eventDate:parsed.data.eventDate??null});}catch{return problem(500,"Draw not created","The draw could not be saved. Try again.","DRAW_CREATE_FAILED");}
 return NextResponse.json({id:listId},{status:201,headers:{"Cache-Control":"no-store"}});
}
