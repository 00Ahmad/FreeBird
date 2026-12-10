import { afterEach, describe, expect, it } from "vitest";

import { auth, makeHarness, type TestHarness } from "./testing";

let harness: TestHarness | undefined;
afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

const LAN = { remoteAddress: "192.168.1.50", headers: { host: "192.168.1.10:8790" } };

async function pair(app: TestHarness["app"]) {
  const code = (await app.inject({ method: "POST", url: "/api/remote/pairing", headers: auth })).json().code;
  const res = await app.inject({ method: "POST", url: "/pair/claim", payload: { code, name: "Phone" }, ...LAN });
  return { res, code };
}

describe("remote mode", () => {
  it("is off by default: pairing is unavailable and LAN hosts are refused", async () => {
    harness = await makeHarness();
    const { app } = harness;
    expect((await app.inject({ method: "POST", url: "/api/remote/pairing", headers: auth })).statusCode).toBe(404);
    expect((await app.inject({ url: "/api/health", ...LAN })).statusCode).toBe(403);
  });

  it("pairs a device with a one-time code and lets it use the API", async () => {
    harness = await makeHarness({ config: { remote: true } });
    const { app } = harness;
    const { res, code } = await pair(app);
    expect(res.statusCode).toBe(200);
    const { token } = res.json();
    const bots = await app.inject({ url: "/api/bots", ...LAN, headers: { ...LAN.headers, authorization: `Bearer ${token}` } });
    expect(bots.statusCode).toBe(200);
    // The code is single use.
    const again = await app.inject({ method: "POST", url: "/pair/claim", payload: { code, name: "X" }, ...LAN });
    expect(again.statusCode).toBe(403);
  });

  it("refuses the master token and unknown tokens from other addresses", async () => {
    harness = await makeHarness({ config: { remote: true } });
    const { app } = harness;
    const h = { ...LAN.headers, ...auth };
    expect((await app.inject({ url: "/api/bots", remoteAddress: LAN.remoteAddress, headers: h })).statusCode).toBe(401);
    expect(
      (await app.inject({ url: "/api/bots", remoteAddress: LAN.remoteAddress, headers: { ...LAN.headers, authorization: "Bearer nope" } })).statusCode,
    ).toBe(401);
  });

  it("keeps device management local and lets the owner revoke a device", async () => {
    harness = await makeHarness({ config: { remote: true } });
    const { app } = harness;
    const { res } = await pair(app);
    const { token, deviceId } = res.json();
    const asDevice = { ...LAN.headers, authorization: `Bearer ${token}` };
    expect((await app.inject({ url: "/api/remote/devices", remoteAddress: LAN.remoteAddress, headers: asDevice })).statusCode).toBe(403);
    const list = await app.inject({ url: "/api/remote/devices", headers: auth });
    expect(list.json().devices).toHaveLength(1);
    expect(JSON.stringify(list.json())).not.toContain(token);
    expect((await app.inject({ method: "DELETE", url: `/api/remote/devices/${deviceId}`, headers: auth })).statusCode).toBe(200);
    expect((await app.inject({ url: "/api/bots", remoteAddress: LAN.remoteAddress, headers: asDevice })).statusCode).toBe(401);
  });

  it("rate-limits wrong codes", async () => {
    harness = await makeHarness({ config: { remote: true } });
    const { app } = harness;
    await app.inject({ method: "POST", url: "/api/remote/pairing", headers: auth });
    let last = 0;
    for (let i = 0; i < 12; i++) {
      last = (await app.inject({ method: "POST", url: "/pair/claim", payload: { code: "000000", name: "A" }, ...LAN })).statusCode;
    }
    expect(last).toBe(429);
  });
});
