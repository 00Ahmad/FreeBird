import { describe, expect, it } from "vitest";

import { cliCommand, cliPrefix } from "./cli-invocation.ts";

describe("cliPrefix", () => {
  it("prints commands the way the CLI was started", () => {
    expect(cliPrefix({}, "/home/me/.npm/_npx/1a2b/node_modules/freeraven/dist-server/freeraven.js")).toBe("npx freeraven");
    expect(cliPrefix({ npm_command: "exec" }, "/repo/node_modules/vitest/vitest.mjs"), "another tool run by npx").toBe("freeraven");
    expect(cliPrefix({ npm_lifecycle_event: "fr" }, "/repo/server/freeraven.ts")).toBe("pnpm fr");
    expect(cliPrefix({ FR_CLI_PREFIX: "docker compose exec fr freeraven" }, "/app/dist-server/freeraven.js")).toBe("docker compose exec fr freeraven");
    expect(cliPrefix({}, "/usr/lib/node_modules/freeraven/dist-server/freeraven.js")).toBe("freeraven");
    expect(cliCommand("pair", {}, "C:\\Users\\me\\AppData\\Local\\npm-cache\\_npx\\9\\node_modules\\freeraven\\x.js")).toBe("npx freeraven pair");
  });
});
