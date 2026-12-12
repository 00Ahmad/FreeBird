import { describe, expect, it } from "vitest";
import { MCP_LIBRARY, MCP_LIBRARY_CATEGORIES, searchMcpLibrary } from "./mcp-library";
import { readMcpPaste } from "../src/lib/mcp-paste";

describe("MCP library", () => {
  it("has unique ids and known categories", () => {
    const ids = MCP_LIBRARY.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    const categories = new Set(MCP_LIBRARY_CATEGORIES.map((category) => category.id));
    for (const entry of MCP_LIBRARY) expect(categories.has(entry.category)).toBe(true);
  });

  it("every entry's setup line is understood by the Add box", () => {
    for (const entry of MCP_LIBRARY) {
      const read = readMcpPaste(entry.paste, []);
      expect(read?.ok, entry.id).toBe(true);
    }
  });

  it("searches by name, description and category", () => {
    expect(searchMcpLibrary("github").map((entry) => entry.id)).toContain("github");
    expect(searchMcpLibrary("", "data").every((entry) => entry.category === "data")).toBe(true);
    expect(searchMcpLibrary("zzzz-nothing")).toEqual([]);
  });
});
