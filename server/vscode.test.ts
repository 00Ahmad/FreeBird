import { describe, expect, it } from "vitest";
import { repoFolderName, stripFrameAncestors } from "./vscode.ts";

describe("GitHub clone links", () => {
  it("names the folder owner-repo", () => {
    expect(repoFolderName("https://github.com/microsoft/vscode")).toBe("microsoft-vscode");
    expect(repoFolderName("https://github.com/a/b.git")).toBe("a-b");
    expect(repoFolderName(" https://github.com/a/b/ ")).toBe("a-b");
  });
  it("refuses anything that is not a plain github.com repository", () => {
    for (const bad of ["http://github.com/a/b", "https://evil.com/a/b", "https://github.com/a", "https://github.com/a/b;rm", "--upload-pack=x", "https://github.com/../b", "file:///etc"]) {
      expect(repoFolderName(bad), bad).toBeNull();
    }
  });
});

describe("framing the editor", () => {
  it("drops frame-ancestors in the form VS Code sends it, after a comma", () => {
    const sent = "default-src 'self'; manifest-src 'self';, frame-ancestors 'self'";
    expect(stripFrameAncestors(sent)).not.toMatch(/frame-ancestors/);
    expect(stripFrameAncestors(sent)).toContain("default-src 'self'");
  });
  it("drops it after a semicolon and leaves the other directives alone", () => {
    expect(stripFrameAncestors("default-src 'self'; frame-ancestors 'none'; img-src data:")).toBe("default-src 'self'; img-src data:");
  });
});
