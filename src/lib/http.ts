import { NextResponse } from "next/server";
export function problem(status:number,title:string,detail:string,code:string){
  return NextResponse.json({type:"about:blank",title,status,detail,code},{status,headers:{"Content-Type":"application/problem+json","Cache-Control":"no-store"}});
}
export function assertSameOrigin(request:Request):boolean{
  const origin=request.headers.get("origin");if(!origin)return false;
  try{return new URL(origin).origin===new URL(request.url).origin;}catch{return false;}
}
export async function readJson(request:Request):Promise<unknown>{
  const raw=await request.text();if(raw.length>32_768)throw new Error("Request body is too large.");
  if(!(request.headers.get("content-type")??"").toLowerCase().includes("application/json"))throw new Error("Content-Type must be application/json.");
  try{return JSON.parse(raw) as unknown;}catch{throw new Error("Request body must be valid JSON.");}
}
