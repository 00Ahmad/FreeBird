// @vitest-environment happy-dom
import { expect, it } from "vitest";

it("reads a key written on localStorage back through window.localStorage", () => {
  localStorage.setItem("fr", "kept");
  expect(window.localStorage.getItem("fr")).toBe("kept");
  localStorage.removeItem("fr");
  expect(window.localStorage.getItem("fr")).toBeNull();
});
