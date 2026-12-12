import { describe, expect, it } from "vitest";
import { CLI_CATEGORIES, CLI_LIBRARY, SAFE_PACKAGE_ID, findCli, installCommand, searchCliLibrary } from "./cli-library";

describe("CLI library", () => {
  it("has unique ids, known categories and an install route for each tool", () => {
    expect(new Set(CLI_LIBRARY.map((entry) => entry.id)).size).toBe(CLI_LIBRARY.length);
    const categories = new Set(CLI_CATEGORIES.map((category) => category.id));
    for (const entry of CLI_LIBRARY) {
      expect(categories.has(entry.category), entry.id).toBe(true);
      expect(Object.keys(entry.install).length, entry.id).toBeGreaterThan(0);
      for (const pkg of Object.values(entry.install)) expect(SAFE_PACKAGE_ID.test(pkg), `${entry.id}:${pkg}`).toBe(true);
    }
  });

  it("builds argument lists, never shell text", () => {
    expect(installCommand(findCli("gh")!, "winget")).toEqual({ command: "winget", args: expect.arrayContaining(["--id", "GitHub.cli"]) });
    expect(installCommand(findCli("vercel")!, "npm")).toEqual({ command: "npm", args: ["install", "-g", "vercel"] });
    expect(installCommand(findCli("vercel")!, "brew")).toBeNull();
  });

  it("rejects package ids that carry shell syntax", () => {
    for (const bad of ["a; rm -rf /", "$(x)", "a b", "`x`", "-rf", "a&&b"]) expect(SAFE_PACKAGE_ID.test(bad), bad).toBe(false);
  });

  it("searches", () => {
    expect(searchCliLibrary("github").map((entry) => entry.id)).toContain("gh");
    expect(searchCliLibrary("", "ai").every((entry) => entry.category === "ai")).toBe(true);
  });
});
