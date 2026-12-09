export type AssignmentPair = { giverId: string; receiverId: string };
function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1) throw new Error("max must be a positive integer");
  const range = 0x1_0000_0000; const limit = range - (range % max); const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return value[0] % max;
}
function shuffled<T>(values: readonly T[], randomInt: (max: number) => number): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) { const other = randomInt(index + 1); [result[index], result[other]] = [result[other], result[index]]; }
  return result;
}
export function createRandomAssignments(participantIds: readonly string[], randomInt: (max: number) => number = secureRandomInt): AssignmentPair[] {
  if (participantIds.length < 2) throw new Error("At least two participants are required.");
  if (new Set(participantIds).size !== participantIds.length) throw new Error("Participant IDs must be unique.");
  for (let attempt = 0; attempt < 128; attempt += 1) {
    const receivers = shuffled(participantIds, randomInt);
    if (receivers.every((receiver, index) => receiver !== participantIds[index])) return participantIds.map((giverId, index) => ({ giverId, receiverId: receivers[index] }));
  }
  const cycle = shuffled(participantIds, randomInt);
  return cycle.map((giverId, index) => ({ giverId, receiverId: cycle[(index + 1) % cycle.length] }));
}
export function validateRiggedAssignments(participantIds: readonly string[], pairs: readonly AssignmentPair[]): AssignmentPair[] {
  if (participantIds.length < 2) throw new Error("At least two participants are required.");
  const expected = new Set(participantIds);
  if (expected.size !== participantIds.length) throw new Error("Participant IDs must be unique.");
  if (pairs.length !== participantIds.length) throw new Error("Every participant must be assigned exactly once.");
  const givers = new Set<string>(); const receivers = new Set<string>();
  for (const pair of pairs) {
    if (!expected.has(pair.giverId) || !expected.has(pair.receiverId)) throw new Error("Assignments must only reference participants in this list.");
    if (pair.giverId === pair.receiverId) throw new Error("A participant cannot be assigned to themselves.");
    if (givers.has(pair.giverId)) throw new Error("Each participant must give exactly once.");
    if (receivers.has(pair.receiverId)) throw new Error("Each participant must receive exactly once.");
    givers.add(pair.giverId); receivers.add(pair.receiverId);
  }
  if (givers.size !== expected.size || receivers.size !== expected.size) throw new Error("Every participant must give and receive exactly once.");
  return pairs.map((pair) => ({ giverId: pair.giverId, receiverId: pair.receiverId }));
}

// Pins some giver->receiver pairs and randomises everyone else (no self-matches, one gift in, one gift out each).
export function completeRiggedAssignments(participantIds: readonly string[], pinned: readonly AssignmentPair[], randomInt: (max: number) => number = secureRandomInt): AssignmentPair[] {
  if (participantIds.length < 2) throw new Error("At least two participants are required.");
  const expected = new Set(participantIds);
  if (expected.size !== participantIds.length) throw new Error("Participant IDs must be unique.");
  const givers = new Set<string>(); const receivers = new Set<string>();
  for (const pair of pinned) {
    if (!expected.has(pair.giverId) || !expected.has(pair.receiverId)) throw new Error("Assignments must only reference participants in this list.");
    if (pair.giverId === pair.receiverId) throw new Error("A participant cannot be assigned to themselves.");
    if (givers.has(pair.giverId)) throw new Error("Each participant can only be pinned to give once.");
    if (receivers.has(pair.receiverId)) throw new Error("Each participant can only be pinned to receive once.");
    givers.add(pair.giverId); receivers.add(pair.receiverId);
  }
  const fixed = pinned.map((pair) => ({ giverId: pair.giverId, receiverId: pair.receiverId }));
  const freeGivers = participantIds.filter((id) => !givers.has(id));
  const freeReceivers = participantIds.filter((id) => !receivers.has(id));
  if (freeGivers.length === 0) return validateRiggedAssignments(participantIds, fixed);
  if (freeGivers.length === 1 && freeGivers[0] === freeReceivers[0]) throw new Error("With these pinned matches the last person would have to give to themselves. Change one pinned match.");
  for (let attempt = 0; attempt < 256; attempt += 1) {
    const receiversShuffled = shuffled(freeReceivers, randomInt);
    if (receiversShuffled.every((receiver, index) => receiver !== freeGivers[index])) {
      return validateRiggedAssignments(participantIds, [...fixed, ...freeGivers.map((giverId, index) => ({ giverId, receiverId: receiversShuffled[index] }))]);
    }
  }
  throw new Error("Could not complete the draw with these pinned matches. Change one pinned match.");
}
