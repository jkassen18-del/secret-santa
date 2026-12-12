import Link from "next/link";
import { notFound,redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAssignments,getList } from "@/lib/store";
import { ParticipantShareLinks } from "@/components/participant-share-links";
import { DrawControls } from "@/components/draw-controls";
export const dynamic="force-dynamic";
export default async function DrawDetailPage({params}:{params:Promise<{id:string}>}) {
 const admin=await getCurrentAdmin();if(!admin)redirect("/admin/login");const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))notFound();
 const db=await getDb();const list=await getList(db,id,admin.id);if(!list)notFound();const assignments=await getAssignments(db,id);
 return <main className="mx-auto min-h-screen max-w-4xl px-5 py-8 sm:px-8 sm:py-10">
  <Link href="/admin/dashboard" className="text-sm font-semibold text-[var(--forest)]">← All draws</Link>
  <p className="eyebrow mt-8">Organiser view · Private</p><h1 className="serif mt-2 break-words text-4xl text-[var(--forest)] sm:text-5xl">{String(list.name)}</h1>
  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--muted)]"><span>{assignments.length} assignments</span><span>{String(list.mode)} draw</span><span>{list.revoked_at?"Revoked":"Active"}</span></div>
  <DrawControls listId={id} settings={{budgetAmount:list.budget_amount===null?null:Number(list.budget_amount),currency:String(list.currency??"ZAR"),eventDate:list.event_date?String(list.event_date):"",wishlistEnabled:Boolean(list.wishlist_enabled),trackerEnabled:Boolean(list.tracker_enabled)}} assignments={assignments.map(p=>({giverId:String(p.giver_id),giverName:String(p.giver_name),receiverName:String(p.receiver_name),giftStatus:String(p.gift_status??"not_started"),wishlist:String(p.wishlist??"")}))} revoked={list.revoked_at!==null}/>
  <section className="mt-8"><div className="mb-3"><p className="eyebrow">Organiser only</p><h2 className="serif mt-2 text-2xl text-[var(--forest)]">Assignment overview</h2></div><div className="panel overflow-hidden"><div className="grid grid-cols-2 border-b border-[var(--line)] bg-[var(--paper-deep)] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--muted)] sm:px-5"><span>Giving</span><span>Receiving</span></div>{assignments.map((pair,index)=><div key={index} className="grid grid-cols-2 gap-2 border-b border-[var(--line)] px-4 py-4 text-sm last:border-0 sm:px-5"><span className="break-words font-semibold">{String(pair.giver_name)}</span><span className="break-words">{String(pair.receiver_name)}</span></div>)}</div></section>
  <ParticipantShareLinks revoked={list.revoked_at!==null} assignments={assignments.map(pair=>({giverName:String(pair.giver_name),receiverName:String(pair.receiver_name),revealToken:String(pair.reveal_token)}))}/>
  <p className="mt-5 text-xs leading-5 text-[var(--muted)]">Keep this organiser page private. Only send each participant their own invitation.</p>
 </main>;
}
