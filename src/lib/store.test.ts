import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getPlatformProxy } from "wrangler";
import type { D1Database } from "./db";
import * as store from "./store";
import { completeRiggedAssignments, createRandomAssignments } from "./assignments";

let db: D1Database;
let dispose: () => Promise<void>;

before(async () => {
  const proxy = await getPlatformProxy<{ DB: D1Database }>({ configPath: "wrangler.jsonc", persist: false });
  db = proxy.env.DB; dispose = proxy.dispose;
  const sql = readFileSync("migrations/0001_initial_schema.sql", "utf8").replace(/^--.*$/gm, "");
  for (const statement of sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await db.prepare(statement).run();
  const featuresSql = readFileSync("migrations/0002_christmas_features.sql", "utf8").replace(/^--.*$/gm, "");
  for (const statement of featuresSql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await db.prepare(statement).run();
});
after(async () => { await dispose(); });

const uid = () => crypto.randomUUID();
function people(names: string[]) { return names.map((name) => ({ id: uid(), name, reveal_token: uid().replace(/-/g, "") + uid().replace(/-/g, "") })); }

test("only one organiser can ever be created", async () => {
  assert.equal(await store.hasAdmin(db), false);
  assert.equal(await store.insertAdmin(db, { id: uid(), email: "a@x.com", passwordHash: "h" }), true);
  assert.equal(await store.insertAdmin(db, { id: uid(), email: "b@x.com", passwordHash: "h" }), false);
  assert.equal(await store.hasAdmin(db), true);
  assert.equal((await store.findAdminByEmail(db, "A@X.com"))?.email, "a@x.com");
});

test("sessions are found until they expire", async () => {
  const admin = (await store.findAdminByEmail(db, "a@x.com"))!;
  await store.insertSession(db, { id: uid(), adminId: admin.id, tokenHash: "tok1", expiresAtMs: 2_000 });
  assert.equal((await store.findAdminBySession(db, "tok1", 1_000))?.id, admin.id);
  assert.equal(await store.findAdminBySession(db, "tok1", 3_000), null);
  await store.deleteSession(db, "tok1");
  assert.equal(await store.findAdminBySession(db, "tok1", 1_000), null);
});

test("login rate limit counts, then resets after 15 minutes", async () => {
  const t0 = 1_000_000;
  for (let i = 1; i <= 6; i += 1) assert.equal(await store.hitRateLimit(db, "k", t0 + i), i);
  assert.equal(await store.hitRateLimit(db, "k", t0 + 16 * 60 * 1000), 1);
  await store.clearRateLimit(db, "k");
  assert.equal(await store.hitRateLimit(db, "k", t0), 1);
});

test("rigged draw: pinned pairs kept, rest random, stored and revealed per person", async () => {
  const admin = (await store.findAdminByEmail(db, "a@x.com"))!;
  const ps = people(["Jamal", "Logan", "Kurt", "Candice", "Sam", "Alex"]);
  const ids = ps.map((p) => p.id);
  const pairs = completeRiggedAssignments(ids, [{ giverId: ids[0], receiverId: ids[1] }, { giverId: ids[2], receiverId: ids[3] }]);
  const listId = uid(); const slug = "s".repeat(48);
  await store.createList(db, { id: listId, adminId: admin.id, name: "Family", mode: "rigged", slug, participants: ps, assignments: pairs.map((p) => ({ id: uid(), giver_id: p.giverId, receiver_id: p.receiverId })) });

  const rows = await store.getAssignments(db, listId);
  assert.equal(rows.length, 6);
  assert.equal(rows.find((r) => r.giver_name === "Jamal")?.receiver_name, "Logan");
  assert.equal(rows.find((r) => r.giver_name === "Kurt")?.receiver_name, "Candice");
  assert.ok(rows.every((r) => r.giver_name !== r.receiver_name));
  assert.equal(new Set(rows.map((r) => r.receiver_name)).size, 6);

  const jamal = ps[0];
  const reveal = await store.findReveal(db, jamal.reveal_token);
  assert.equal(reveal?.giver_name, "Jamal"); assert.equal(reveal?.receiver_name, "Logan");
  assert.equal((await store.findRevealToken(db, jamal.id, slug))?.reveal_token, jamal.reveal_token);
  const listed = await store.listsForAdmin(db, admin.id);
  assert.equal(Number(listed.find((l) => l.id === listId)?.participant_count), 6);

  assert.equal(await store.revokeList(db, listId, admin.id, new Date().toISOString()), true);
  assert.equal(await store.revokeList(db, listId, admin.id, new Date().toISOString()), false);
  assert.equal(await store.findReveal(db, jamal.reveal_token), null);
  assert.equal(await store.findRevealToken(db, jamal.id, slug), null);
});

test("regenerate replaces assignments and mode", async () => {
  const admin = (await store.findAdminByEmail(db, "a@x.com"))!;
  const ps = people(["A1", "B1", "C1", "D1"]); const ids = ps.map((p) => p.id);
  const listId = uid();
  const first = createRandomAssignments(ids);
  await store.createList(db, { id: listId, adminId: admin.id, name: "Regen", mode: "random", slug: "r".repeat(48), participants: ps, assignments: first.map((p) => ({ id: uid(), giver_id: p.giverId, receiver_id: p.receiverId })) });
  assert.deepEqual(await store.getParticipantIds(db, listId), [...ids].sort());
  const next = completeRiggedAssignments(ids, [{ giverId: ids[0], receiverId: ids[1] }]);
  await store.replaceAssignments(db, { listId, adminId: admin.id, mode: "rigged", assignments: next.map((p) => ({ id: uid(), giver_id: p.giverId, receiver_id: p.receiverId })) });
  const rows = await store.getAssignments(db, listId);
  assert.equal(rows.length, 4);
  assert.equal(rows.find((r) => r.giver_name === "A1")?.receiver_name, "B1");
  assert.equal((await store.getList(db, listId, admin.id))?.mode, "rigged");
});

test("a failed save leaves nothing behind (atomic)", async () => {
  const admin = (await store.findAdminByEmail(db, "a@x.com"))!;
  const ps = people(["X1", "Y1"]); const listId = uid();
  await assert.rejects(store.createList(db, { id: listId, adminId: admin.id, name: "Bad", mode: "random", slug: "b".repeat(48), participants: ps, assignments: [{ id: uid(), giver_id: ps[0].id, receiver_id: ps[0].id }] }));
  assert.equal(await store.getList(db, listId, admin.id), null);
  assert.deepEqual(await store.getParticipantIds(db, listId), []);
});

test("duplicate names (case-insensitive) in one list are rejected", async () => {
  const admin = (await store.findAdminByEmail(db, "a@x.com"))!;
  const ps = people(["Dup", "dup"]); const listId = uid();
  await assert.rejects(store.createList(db, { id: listId, adminId: admin.id, name: "Dups", mode: "random", slug: "d".repeat(48), participants: ps, assignments: [{ id: uid(), giver_id: ps[0].id, receiver_id: ps[1].id }, { id: uid(), giver_id: ps[1].id, receiver_id: ps[0].id }] }));
  assert.equal(await store.getList(db, listId, admin.id), null);
});
