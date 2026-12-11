import { describe, expect, it } from "vitest";

import { defaultSentinelOut, isInside } from "./paths.ts";

describe("sentinel paths", () => {
  it("keeps Sentinel's files in the platform's state folder, outside the data dir", () => {
    expect(defaultSentinelOut("/Users/raven/.freeraven", "darwin", "/Users/raven", {})).toBe("/Users/raven/Library/Application Support/freeraven-sentinel");
    expect(defaultSentinelOut("/home/raven/.freeraven", "linux", "/home/raven", {})).toBe("/home/raven/.local/state/freeraven-sentinel");
    expect(defaultSentinelOut("/home/raven/.freeraven", "linux", "/home/raven", { XDG_STATE_HOME: "/var/state/raven" })).toBe("/var/state/raven/freeraven-sentinel");
    // a relative XDG_STATE_HOME is invalid by the spec and ignored
    expect(defaultSentinelOut("/home/raven/.freeraven", "linux", "/home/raven", { XDG_STATE_HOME: "state" })).toBe("/home/raven/.local/state/freeraven-sentinel");
    expect(defaultSentinelOut("C:\\Users\\raven\\.freeraven", "win32", "C:\\Users\\raven", { LOCALAPPDATA: "D:\\Local" })).toBe("D:\\Local\\freeraven-sentinel");
  });

  it("gives any other data dir its own subfolder, the same one every time", () => {
    const other = defaultSentinelOut("/srv/fr-data", "linux", "/home/raven", {});
    expect(other).toMatch(/^\/home\/raven\/\.local\/state\/freeraven-sentinel\/data-[0-9a-f]{12}$/);
    expect(defaultSentinelOut("/srv/fr-data", "linux", "/home/raven", {})).toBe(other);
    expect(defaultSentinelOut("/srv/fr-data-2", "linux", "/home/raven", {})).not.toBe(other);
  });

  it("knows when a folder is inside another", () => {
    expect(isInside("/d/fr/sentinel", "/d/fr", "linux")).toBe(true);
    expect(isInside("/d/fr", "/d/fr", "linux")).toBe(true);
    expect(isInside("/d/fr-sentinel", "/d/fr", "linux")).toBe(false);
    expect(isInside("/d", "/d/fr", "linux")).toBe(false);
    expect(isInside("C:\\d\\fr\\x", "C:\\d\\fr", "win32")).toBe(true);
    // A name that merely begins with two dots is a child; only ".." itself, or a step through it, leaves the folder.
    expect(isInside("/d/fr/..notes", "/d/fr", "linux")).toBe(true);
    expect(isInside("C:\\d\\fr\\..notes", "C:\\d\\fr", "win32")).toBe(true);
    expect(isInside("/d/fr/..", "/d/fr", "linux")).toBe(false);
    expect(isInside("/d/fr/../fr-other/x", "/d/fr", "linux")).toBe(false);
    expect(isInside("C:\\d\\fr\\..\\x", "C:\\d\\fr", "win32")).toBe(false);
  });
});
