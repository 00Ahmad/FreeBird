import { describe, expect, it } from "vitest";
import { availableManagers, detectClis, installCli } from "./cli-library.ts";

describe("CLI detection", () => {
  it("finds node on the machine running the tests and reports a version", async () => {
    const statuses = await detectClis(true);
    const node = statuses.find((each) => each.id === "node");
    expect(node?.installed).toBe(true);
    expect(node?.version).toMatch(/v?\d+/);
    expect(statuses.length).toBeGreaterThan(50);
  }, 120_000);

  it("lists package managers without throwing", async () => {
    expect(Array.isArray(await availableManagers())).toBe(true);
  });

  it("refuses a tool that is not in the library", async () => {
    expect(await installCli("rm -rf /")).toMatchObject({ ok: false });
  });
});
