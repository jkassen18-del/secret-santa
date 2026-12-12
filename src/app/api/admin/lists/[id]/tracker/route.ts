import { NextResponse } from "next/server";
import { giftStatusSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { updateGiftStatus } from "@/lib/store";
export async function PUT(request:Request,context:{params:Promise<{id:string}>}) {
 if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
 const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to update gift progress.","UNAUTHENTICATED");
 const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
 let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
 const parsed=giftStatusSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid status","Choose a valid gift status.","VALIDATION_ERROR");
 const ok=await updateGiftStatus(await getDb(),id,admin.id,parsed.data.participantId,parsed.data.status);
 if(!ok)return problem(404,"Not found","This participant assignment does not exist.","NOT_FOUND");
 return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
