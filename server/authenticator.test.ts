import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CodeApprovals, liveCodes } from "./authenticator.ts";

const dirs: string[] = [];
const fresh = () => { const dir = mkdtempSync(join(tmpdir(), "auth-")); dirs.push(dir); return join(dir, "authenticator.json"); };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); vi.useRealTimers(); });

const key = { secret: "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", algorithm: "SHA1" as const, digits: 6, period: 30 };

describe("live codes", () => {
  it("matches the RFC 6238 test vector and counts down", () => {
    const [one] = liveCodes([{ id: "a", site: "example.com", username: "me", totp: key }], 59_000);
    expect(one).toMatchObject({ code: "287082", digits: 6, period: 30, secondsLeft: 1 });
    expect(liveCodes([{ id: "a", site: "example.com", username: "me", totp: key }], 30_000)[0]!.secondsLeft).toBe(30);
  });
});

describe("approving a 2FA code", () => {
  it("lets the code through at once when the setting is off", async () => {
    const approvals = new CodeApprovals({ settingsFile: fresh() });
    expect(await approvals.request({ site: "example.com" })).toBe(true);
  });

  it("waits for the person when it is on, and honours yes and no", async () => {
    const approvals = new CodeApprovals({ settingsFile: fresh() });
    approvals.setAskBeforeCode(true);
    const yes = approvals.request({ site: "example.com", botId: "b1" });
    expect(approvals.pending()).toHaveLength(1);
    expect(approvals.decide(approvals.pending()[0]!.id, true)).toBe(true);
    expect(await yes).toBe(true);
    const no = approvals.request({ site: "example.com" });
    approvals.decide(approvals.pending()[0]!.id, false);
    expect(await no).toBe(false);
    expect(approvals.pending()).toHaveLength(0);
    expect(approvals.decide("missing", true)).toBe(false);
  });

  it("says no when nobody answers in time", async () => {
    vi.useFakeTimers();
    const approvals = new CodeApprovals({ settingsFile: fresh(), wait: 1000 });
    approvals.setAskBeforeCode(true);
    const answer = approvals.request({ site: "example.com" });
    await vi.advanceTimersByTimeAsync(1001);
    expect(await answer).toBe(false);
  });
});
