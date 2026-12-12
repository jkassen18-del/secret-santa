import test from "node:test";
import assert from "node:assert/strict";
import { createListSchema, listSettingsSchema } from "./validation";

test("creating a draw without a gift budget is valid", () => {
  const result = createListSchema.safeParse({
    name: "Family Secret Santa",
    participants: ["Jamal", "Logan"],
    mode: "random",
    eventDate: "2026-12-25",
  });
  assert.equal(result.success, true);
});

test("creating a draw with no budget stores no budget", () => {
  const result = createListSchema.safeParse({
    name: "Family Secret Santa",
    participants: ["Jamal", "Logan"],
    mode: "random",
    budgetAmount: null,
  });
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.budgetAmount, null);
});

test("draw settings do not require or accept a currency selector", () => {
  const result = listSettingsSchema.safeParse({
    budgetAmount: null,
    eventDate: null,
    wishlistEnabled: false,
    trackerEnabled: false,
  });
  assert.equal(result.success, true);
});
