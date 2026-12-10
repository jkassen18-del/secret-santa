import test from "node:test";
import assert from "node:assert/strict";
import { createRandomAssignments,validateRiggedAssignments,completeRiggedAssignments } from "./assignments";

test("random assignments form a complete derangement",()=>{
  const ids=["a","b","c","d","e"];const pairs=createRandomAssignments(ids);
  assert.equal(pairs.length,ids.length);
  assert.deepEqual(new Set(pairs.map(pair=>pair.giverId)),new Set(ids));
  assert.deepEqual(new Set(pairs.map(pair=>pair.receiverId)),new Set(ids));
  assert.ok(pairs.every(pair=>pair.giverId!==pair.receiverId));
});
test("random assignment supports two participants",()=>{
  const pairs=createRandomAssignments(["a","b"]);
  assert.deepEqual(pairs.map(pair=>pair.giverId!==pair.receiverId),[true,true]);
});
test("manual assignments reject self-assignment",()=>{
  assert.throws(()=>validateRiggedAssignments(["a","b"],[{giverId:"a",receiverId:"a"},{giverId:"b",receiverId:"b"}]),/cannot be assigned to themselves/);
});
test("manual assignments reject duplicate recipients",()=>{
  assert.throws(()=>validateRiggedAssignments(["a","b","c"],[{giverId:"a",receiverId:"b"},{giverId:"b",receiverId:"a"},{giverId:"c",receiverId:"a"}]),/receive exactly once/);
});
test("manual assignments accept a complete derangement",()=>{
  const pairs=validateRiggedAssignments(["a","b","c"],[{giverId:"a",receiverId:"c"},{giverId:"b",receiverId:"a"},{giverId:"c",receiverId:"b"}]);
  assert.equal(pairs.length,3);
});

test("pinned matches are kept and the rest are randomised",()=>{
  const ids=["a","b","c","d","e"];
  for(let run=0;run<200;run+=1){
    const pairs=completeRiggedAssignments(ids,[{giverId:"a",receiverId:"b"},{giverId:"c",receiverId:"d"}]);
    assert.equal(pairs.length,5);
    assert.deepEqual(pairs.find(p=>p.giverId==="a")?.receiverId,"b");
    assert.deepEqual(pairs.find(p=>p.giverId==="c")?.receiverId,"d");
    assert.ok(pairs.every(p=>p.giverId!==p.receiverId));
    assert.equal(new Set(pairs.map(p=>p.receiverId)).size,5);
    assert.equal(new Set(pairs.map(p=>p.giverId)).size,5);
  }
});
test("no pins behaves like a random draw",()=>{
  const pairs=completeRiggedAssignments(["a","b","c"],[]);
  assert.equal(pairs.length,3);assert.ok(pairs.every(p=>p.giverId!==p.receiverId));
});
test("fully pinned list is accepted as is",()=>{
  const pairs=completeRiggedAssignments(["a","b","c"],[{giverId:"a",receiverId:"c"},{giverId:"b",receiverId:"a"},{giverId:"c",receiverId:"b"}]);
  assert.equal(pairs.length,3);
});
test("pins reject self, duplicate giver and duplicate receiver",()=>{
  const ids=["a","b","c"];
  assert.throws(()=>completeRiggedAssignments(ids,[{giverId:"a",receiverId:"a"}]),/themselves/);
  assert.throws(()=>completeRiggedAssignments(ids,[{giverId:"a",receiverId:"b"},{giverId:"a",receiverId:"c"}]),/give once/);
  assert.throws(()=>completeRiggedAssignments(ids,[{giverId:"a",receiverId:"c"},{giverId:"b",receiverId:"c"}]),/receive once/);
});
test("pins that strand the last person are rejected",()=>{
  assert.throws(()=>completeRiggedAssignments(["a","b","c"],[{giverId:"a",receiverId:"c"},{giverId:"c",receiverId:"a"}]),/give to themselves/);
});
