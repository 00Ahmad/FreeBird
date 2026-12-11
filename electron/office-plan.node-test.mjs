import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createProfileRegistry } from "./local-profiles.mjs";

const make = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fr-plan-"));
  const registry = createProfileRegistry({ dataDir: () => dir, random: (() => { let n = 0; return () => `r${n++}`; })() });
  const a = registry.create({ name: "Game" }), b = registry.create({ name: "Retail" });
  return { registry, a: a.profile.id, b: b.profile.id };
};

test("an office can borrow another's plan, and go back to its own", () => {
  const { registry, a, b } = make();
  assert.equal(registry.setPlan(b, a).ok, true);
  assert.equal(registry.get(b).shareFrom, a);
  assert.equal(registry.setPlan(b, null).ok, true);
  assert.equal(registry.get(b).shareFrom, undefined);
});
test("no chains and no borrowing from itself", () => {
  const { registry, a, b } = make();
  assert.equal(registry.setPlan(a, a).ok, false);
  registry.setPlan(b, a);
  assert.equal(registry.setPlan(a, b).ok, false);
});
test("removing the lender returns borrowers to their own plan", () => {
  const { registry, a, b } = make();
  registry.setPlan(b, a);
  registry.remove(a);
  assert.equal(registry.get(b).shareFrom, undefined);
});
