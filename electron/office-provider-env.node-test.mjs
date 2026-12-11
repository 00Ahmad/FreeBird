import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { officeProviderEnv } from "./office-provider-env.mjs";

const main = path.resolve("/data/main");
test("the main workspace keeps the person's own provider folders", () => {
  assert.deepEqual(officeProviderEnv({ dataDir: main, defaultDataDir: main, env: {} }), {});
});
test("an office gets its own Claude and Codex folders inside its data folder", () => {
  const env = officeProviderEnv({ dataDir: path.resolve("/data/game"), defaultDataDir: main, env: {} });
  assert.equal(env.CLAUDE_CONFIG_DIR, path.resolve("/data/game/providers/claude"));
  assert.equal(env.CODEX_HOME, path.resolve("/data/game/providers/codex"));
});
test("two offices never share a folder", () => {
  const a = officeProviderEnv({ dataDir: path.resolve("/data/a"), defaultDataDir: main, env: {} });
  const b = officeProviderEnv({ dataDir: path.resolve("/data/b"), defaultDataDir: main, env: {} });
  assert.notEqual(a.CLAUDE_CONFIG_DIR, b.CLAUDE_CONFIG_DIR);
});
test("sharing switched on leaves the person's home folders alone", () => {
  assert.deepEqual(officeProviderEnv({ dataDir: path.resolve("/data/game"), defaultDataDir: main, env: { FR_OFFICE_SHARE_PROVIDERS: "1" } }), {});
});
test("a folder the person already set wins", () => {
  const env = officeProviderEnv({ dataDir: path.resolve("/data/game"), defaultDataDir: main, env: { CLAUDE_CONFIG_DIR: "/mine" } });
  assert.equal(env.CLAUDE_CONFIG_DIR, undefined);
  assert.equal(env.CODEX_HOME, path.resolve("/data/game/providers/codex"));
});
test("an office that borrows another's plan uses that office's folders", () => {
  const env = officeProviderEnv({ dataDir: path.resolve("/data/retail"), defaultDataDir: main, shareFrom: "game", env: {} });
  assert.equal(env.CLAUDE_CONFIG_DIR, path.join(`${main}-profiles`, "game", "providers", "claude"));
  assert.equal(env.CODEX_HOME, path.join(`${main}-profiles`, "game", "providers", "codex"));
});
test("borrowing This computer's plan leaves the person's home folders alone", () => {
  assert.deepEqual(officeProviderEnv({ dataDir: path.resolve("/data/retail"), defaultDataDir: main, shareFrom: "main", env: {} }), {});
});
test("the folders are created for the CLI when a maker is given", () => {
  const made = [];
  officeProviderEnv({ dataDir: path.resolve("/data/game"), defaultDataDir: main, env: {}, mkdir: (d) => made.push(d) });
  assert.deepEqual(made, [path.resolve("/data/game/providers/claude"), path.resolve("/data/game/providers/codex")]);
  const none = [];
  officeProviderEnv({ dataDir: main, defaultDataDir: main, env: {}, mkdir: (d) => none.push(d) });
  assert.deepEqual(none, [], "the main workspace makes nothing");
});
