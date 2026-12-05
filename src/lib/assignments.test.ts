import test from "node:test";
import assert from "node:assert/strict";
import { createRandomAssignments, validateRiggedAssignments } from "./assignments";

test("random assignments form a complete derangement", () => {
  const ids = ["a", "b", "c", "d", "e"]; const pairs = createRandomAssignments(ids);
  assert.equal(pairs.length, ids.length);
  assert.deepEqual(new Set(pairs.map((pair) => pair.giverId)), new Set(ids));
  assert.deepEqual(new Set(pairs.map((pair) => pair.receiverId)), new Set(ids));
  assert.ok(pairs.every((pair) => pair.giverId !== pair.receiverId));
});
test("random assignment supports two participants", () => {
  const pairs = createRandomAssignments(["a", "b"]);
  assert.deepEqual(pairs.map((pair) => pair.giverId !== pair.receiverId), [true, true]);
});
test("manual assignments reject self-assignment", () => {
  assert.throws(() => validateRiggedAssignments(["a", "b"], [{ giverId: "a", receiverId: "a" }, { giverId: "b", receiverId: "b" }]), /cannot be assigned to themselves/);
});
test("manual assignments reject duplicate recipients", () => {
  assert.throws(() => validateRiggedAssignments(["a", "b", "c"], [{ giverId: "a", receiverId: "b" }, { giverId: "b", receiverId: "b" }, { giverId: "c", receiverId: "a" }]), /receive exactly once/);
});
test("manual assignments accept a complete derangement", () => {
  const pairs = validateRiggedAssignments(["a", "b", "c"], [{ giverId: "a", receiverId: "c" }, { giverId: "b", receiverId: "a" }, { giverId: "c", receiverId: "b" }]);
  assert.equal(pairs.length, 3);
});
