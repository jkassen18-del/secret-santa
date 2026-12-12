import { NextResponse } from "next/server";
import { listSettingsSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { updateListSettings } from "@/lib/store";
export async function PUT(request:Request,context:{params:Promise<{id:string}>}) {
 if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
 const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to update this draw.","UNAUTHENTICATED");
 const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
 let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
 const parsed=listSettingsSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid settings",parsed.error.issues[0]?.message??"Check the settings.","VALIDATION_ERROR");
 const ok=await updateListSettings(await getDb(),id,admin.id,{budgetAmount:parsed.data.budgetAmount,currency:parsed.data.currency,eventDate:parsed.data.eventDate,wishlistEnabled:parsed.data.wishlistEnabled,trackerEnabled:parsed.data.trackerEnabled});
 if(!ok)return problem(404,"Not found","This active draw does not exist.","NOT_FOUND");
 return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
