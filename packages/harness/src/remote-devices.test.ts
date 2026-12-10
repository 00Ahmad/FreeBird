import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PairedDevices } from "./remote";

describe("PairedDevices", () => {
  it("accepts a code just before 5 minutes and refuses it after", () => {
    let t = 1_000_000;
    const d = new PairedDevices(null, () => t);
    let p = d.startPairing();
    t += 5 * 60_000 - 1;
    expect(d.claim(p.code, "a")).not.toBeNull();
    p = d.startPairing();
    t += 5 * 60_000 + 1;
    expect(d.claim(p.code, "b")).toBeNull();
  });

  it("locks out one address without blocking another, and lifts after a minute", () => {
    let t = 1_000_000;
    const d = new PairedDevices(null, () => t);
    const p = d.startPairing();
    for (let i = 0; i < 10; i++) d.claim("999999", "x", "10.0.0.9");
    expect(d.tooManyFailures("10.0.0.9")).toBe(true);
    expect(d.claim(p.code, "locked", "10.0.0.9")).toBeNull();
    expect(d.tooManyFailures("10.0.0.5")).toBe(false);
    expect(d.claim(p.code, "phone", "10.0.0.5")).not.toBeNull();
    t += 60_001;
    expect(d.tooManyFailures("10.0.0.9")).toBe(false);
  });

  it("saves last-seen so it survives a restart", () => {
    const dir = mkdtempSync(join(tmpdir(), "fb-dev-"));
    try {
      const file = join(dir, "devices.json");
      let t = 1_000_000;
      const d = new PairedDevices(file, () => t);
      const token = d.claim(d.startPairing().code, "Phone")!.token;
      t += 61_000;
      d.verify(token);
      expect(JSON.parse(readFileSync(file, "utf8"))[0].lastSeenAt).not.toBeNull();
      expect(new PairedDevices(file, () => t).list()[0]?.lastSeenAt).not.toBeNull();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
