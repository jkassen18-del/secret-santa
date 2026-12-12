import type { D1Database } from "./db";
export type Row = Record<string, unknown>;
export type NewParticipant = { id: string; name: string; reveal_token: string };
export type NewAssignment = { id: string; giver_id: string; receiver_id: string };
export async function hasAdmin(db: D1Database): Promise<boolean> { return (await db.prepare("SELECT id FROM admins LIMIT 1").first()) !== null; }
export async function insertAdmin(db: D1Database, a: { id: string; email: string; passwordHash: string }): Promise<boolean> { try { await db.prepare("INSERT INTO admins(id,email,password_hash) VALUES(?1,?2,?3)").bind(a.id,a.email,a.passwordHash).run(); return true; } catch (error) { if (/UNIQUE|constraint/i.test(String((error as Error)?.message))) return false; throw error; } }
export function findAdminByEmail(db: D1Database,email:string) { return db.prepare("SELECT id,email,password_hash FROM admins WHERE lower(email)=?1 LIMIT 1").bind(email.toLowerCase()).first<{id:string;email:string;password_hash:string}>(); }
export async function insertSession(db:D1Database,s:{id:string;adminId:string;tokenHash:string;expiresAtMs:number}) { await db.prepare("INSERT INTO sessions(id,admin_id,token_hash,expires_at) VALUES(?1,?2,?3,?4)").bind(s.id,s.adminId,s.tokenHash,s.expiresAtMs).run(); }
export function findAdminBySession(db:D1Database,tokenHash:string,nowMs:number) { return db.prepare("SELECT a.id,a.email FROM sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token_hash=?1 AND s.expires_at>?2 LIMIT 1").bind(tokenHash,nowMs).first<{id:string;email:string}>(); }
export async function deleteSession(db:D1Database,tokenHash:string) { await db.prepare("DELETE FROM sessions WHERE token_hash=?1").bind(tokenHash).run(); }
const WINDOW_MS=15*60*1000;
export async function hitRateLimit(db:D1Database,key:string,nowMs:number):Promise<number> { const row=await db.prepare("INSERT INTO auth_rate_limits(key_hash,window_started_at,attempts) VALUES(?1,?2,1) ON CONFLICT(key_hash) DO UPDATE SET attempts=CASE WHEN window_started_at<?3 THEN 1 ELSE attempts+1 END,window_started_at=CASE WHEN window_started_at<?3 THEN ?2 ELSE window_started_at END RETURNING attempts").bind(key,nowMs,nowMs-WINDOW_MS).first<{attempts:number}>(); return Number(row?.attempts??0); }
export async function clearRateLimit(db:D1Database,key:string) { await db.prepare("DELETE FROM auth_rate_limits WHERE key_hash=?1").bind(key).run(); }
const INSERT_PARTICIPANTS="INSERT INTO participants(id,list_id,name,reveal_token) SELECT json_extract(value,'$.id'),?1,json_extract(value,'$.name'),json_extract(value,'$.reveal_token') FROM json_each(?2)";
const INSERT_ASSIGNMENTS="INSERT INTO assignments(id,list_id,giver_id,receiver_id) SELECT json_extract(value,'$.id'),?1,json_extract(value,'$.giver_id'),json_extract(value,'$.receiver_id') FROM json_each(?2)";
export async function createList(db:D1Database,l:{id:string;adminId:string;name:string;mode:"random"|"rigged";slug:string;participants:NewParticipant[];assignments:NewAssignment[];budgetAmount?:number|null;eventDate?:string|null}) {
 await db.batch([
  db.prepare("INSERT INTO lists(id,name,admin_id,mode,public_slug,budget_amount,currency,event_date) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)").bind(l.id,l.name,l.adminId,l.mode,l.slug,l.budgetAmount??null,"ZAR",l.eventDate??null),
  db.prepare(INSERT_PARTICIPANTS).bind(l.id,JSON.stringify(l.participants)),
  db.prepare(INSERT_ASSIGNMENTS).bind(l.id,JSON.stringify(l.assignments))
 ]);
}
export async function replaceAssignments(db:D1Database,r:{listId:string;adminId:string;mode:"random"|"rigged";assignments:NewAssignment[]}) { await db.batch([db.prepare("DELETE FROM assignments WHERE list_id=?1").bind(r.listId),db.prepare(INSERT_ASSIGNMENTS).bind(r.listId,JSON.stringify(r.assignments)),db.prepare("UPDATE lists SET mode=?2 WHERE id=?1 AND admin_id=?3").bind(r.listId,r.mode,r.adminId)]); }
export async function listsForAdmin(db:D1Database,adminId:string):Promise<Row[]> { return (await db.prepare("SELECT l.id,l.name,l.mode,l.public_slug,l.created_at,l.revoked_at,(SELECT count(*) FROM participants p WHERE p.list_id=l.id) AS participant_count FROM lists l WHERE l.admin_id=?1 ORDER BY l.created_at DESC LIMIT 100").bind(adminId).all()).results; }
export function getList(db:D1Database,id:string,adminId:string) { return db.prepare("SELECT id,name,mode,public_slug,created_at,revoked_at,budget_amount,currency,event_date,wishlist_enabled,tracker_enabled FROM lists WHERE id=?1 AND admin_id=?2 LIMIT 1").bind(id,adminId).first(); }
export function getActiveListId(db:D1Database,id:string,adminId:string) { return db.prepare("SELECT id FROM lists WHERE id=?1 AND admin_id=?2 AND revoked_at IS NULL LIMIT 1").bind(id,adminId).first(); }
export async function getParticipantIds(db:D1Database,listId:string):Promise<string[]> { return (await db.prepare("SELECT id FROM participants WHERE list_id=?1 ORDER BY id ASC").bind(listId).all<{id:string}>()).results.map(row=>String(row.id)); }
export async function getAssignments(db:D1Database,listId:string):Promise<Row[]> { return (await db.prepare("SELECT g.id AS giver_id,g.name AS giver_name,r.id AS receiver_id,r.name AS receiver_name,g.reveal_token,a.gift_status,a.gift_status_updated_at,COALESCE(w.content,'') AS wishlist FROM assignments a JOIN participants g ON g.id=a.giver_id JOIN participants r ON r.id=a.receiver_id LEFT JOIN participant_wishlists w ON w.participant_id=g.id WHERE a.list_id=?1 ORDER BY g.name ASC").bind(listId).all()).results; }
export async function revokeList(db:D1Database,id:string,adminId:string,nowIso:string):Promise<boolean> { const result=await db.prepare("UPDATE lists SET revoked_at=?3 WHERE id=?1 AND admin_id=?2 AND revoked_at IS NULL").bind(id,adminId,nowIso).run(); return Number(result.meta?.changes??0)>0; }
export function findRevealToken(db:D1Database,participantId:string,slug:string) { return db.prepare("SELECT p.reveal_token FROM participants p JOIN lists l ON l.id=p.list_id WHERE p.id=?1 AND l.public_slug=?2 AND l.revoked_at IS NULL LIMIT 1").bind(participantId,slug).first<{reveal_token:string}>(); }
export function findReveal(db:D1Database,token:string) { return db.prepare("SELECT p.name AS giver_name,r.name AS receiver_name FROM participants p JOIN assignments a ON a.giver_id=p.id AND a.list_id=p.list_id JOIN participants r ON r.id=a.receiver_id AND r.list_id=p.list_id JOIN lists l ON l.id=p.list_id WHERE p.reveal_token=?1 AND l.revoked_at IS NULL LIMIT 1").bind(token).first<{giver_name:string;receiver_name:string}>(); }
export function findRevealGiver(db:D1Database,token:string) { return db.prepare("SELECT p.name AS giver_name FROM participants p JOIN assignments a ON a.giver_id=p.id AND a.list_id=p.list_id JOIN lists l ON l.id=p.list_id WHERE p.reveal_token=?1 AND l.revoked_at IS NULL LIMIT 1").bind(token).first<{giver_name:string}>(); }
export async function getParticipantExperience(db:D1Database,token:string) {
 return db.prepare("SELECT p.name AS giverName,r.name AS receiverName,'ZAR' AS currency,l.event_date AS eventDate,COALESCE(w.content,'') AS wishlist,a.gift_status AS giftStatus,l.wishlist_enabled AS wishlistEnabled FROM participants p JOIN assignments a ON a.giver_id=p.id AND a.list_id=p.list_id JOIN participants r ON r.id=a.receiver_id AND r.list_id=p.list_id JOIN lists l ON l.id=p.list_id LEFT JOIN participant_wishlists w ON w.participant_id=p.id WHERE p.reveal_token=?1 AND l.revoked_at IS NULL LIMIT 1").bind(token).first<{giverName:string;receiverName:string;budgetAmount:number|null;currency:string;eventDate:string|null;wishlist:string;giftStatus:string;wishlistEnabled:number}>();
}
export async function saveParticipantWishlist(db:D1Database,token:string,content:string):Promise<boolean> {
 const row=await db.prepare("SELECT p.id FROM participants p JOIN lists l ON l.id=p.list_id WHERE p.reveal_token=?1 AND l.revoked_at IS NULL AND l.wishlist_enabled=1 LIMIT 1").bind(token).first<{id:string}>();
 if(!row)return false;
 await db.prepare("INSERT INTO participant_wishlists(participant_id,content,updated_at) VALUES(?1,?2,?3) ON CONFLICT(participant_id) DO UPDATE SET content=excluded.content,updated_at=excluded.updated_at").bind(row.id,content,new Date().toISOString()).run();return true;
}
export async function updateGiftStatus(db:D1Database,listId:string,adminId:string,participantId:string,status:"not_started"|"shopping"|"wrapped"|"ready"):Promise<boolean> {
 const result=await db.prepare("UPDATE assignments SET gift_status=?4,gift_status_updated_at=?5 WHERE list_id=?1 AND giver_id=?2 AND EXISTS(SELECT 1 FROM lists WHERE id=?1 AND admin_id=?3 AND revoked_at IS NULL)").bind(listId,participantId,adminId,status,new Date().toISOString()).run();return Number(result.meta?.changes??0)>0;
}
export async function updateListSettings(db:D1Database,id:string,adminId:string,settings:{budgetAmount:number|null;eventDate:string|null;wishlistEnabled:boolean;trackerEnabled:boolean}):Promise<boolean> {
 const result=await db.prepare("undefined").bind(id,adminId,settings.budgetAmount,settings.eventDate,settings.wishlistEnabled?1:0,settings.trackerEnabled?1:0).run();return Number(result.meta?.changes??0)>0;
}
