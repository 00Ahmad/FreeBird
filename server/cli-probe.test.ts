import { expect, it, vi } from "vitest";

import { testCliBinary } from "./cli-probe.ts";
import { MistralVibeAgentDriver } from "./drivers/acp/mistral-vibe.ts";
import { OpenCodeDriver } from "./drivers/acp/opencode-go.ts";

const FULL_PROCESS_TABLE_CLI = "fr-eagain-cli-for-this-test";

const PROBED_VERSIONS: Record<string, string> = {
  "fr-vibe-acp-exe": "vibe-acp.EXE 3.1.2\n",
  "fr-vibe-acp-upper": "VIBE-ACP.EXE 3.1.2\n",
  "fr-vibe-acp-other": "other-cli 1.0\n",
};

const PROBED_FAILURES: Record<string, Error> = {
  "fr-cli-test-timeout": Object.assign(new Error("fixture timeout"), { killed: true }),
  "fr-cli-test-output-limit": Object.assign(new Error("fixture maxBuffer"), { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" }),
  "fr-cli-test-exit-error": Object.assign(new Error("fixture exit"), { code: 7, stderr: "bad version detail" }),
};

vi.mock("./procs.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./procs.ts")>();
  const execCli: typeof actual.execCli = (cli, args, opts, cb) => {
    const version = PROBED_VERSIONS[cli];
    if (version !== undefined) return cb(null, version);
    const failure = PROBED_FAILURES[cli];
    if (failure) return cb(failure, "");
    if (cli !== FULL_PROCESS_TABLE_CLI) return actual.execCli(cli, args, opts, cb);
    cb(Object.assign(new Error(`spawn ${cli} EAGAIN`), { code: "EAGAIN" }), "");
  };
  return { ...actual, execCli };
});

it("offers the install steps for a CLI that is missing, without the server-only download pins", async () => {
  const result = await testCliBinary("fr-missing-cli-for-this-test", OpenCodeDriver);
  expect(result.ok).toBe(false);
  expect(result.install?.command).toEqual(OpenCodeDriver.install?.command);
  expect(result.messageCode).toEqual({ code: "cli-not-installed-recheck", params: { cli: "fr-missing-cli-for-this-test" } });
  expect(OpenCodeDriver.install?.standalone).toBeDefined();
  expect(result.install).not.toHaveProperty("standalone");
});

it.each([
  ["fr-cli-test-timeout", { code: "cli-version-timeout", params: { cli: "fr-cli-test-timeout", seconds: 10 } }],
  ["fr-cli-test-output-limit", { code: "cli-test-output-limit", params: { cli: "fr-cli-test-output-limit", kilobytes: 64 } }],
  ["fr-cli-test-exit-error", { code: "cli-test-exit-error", params: { cli: "fr-cli-test-exit-error", exitCode: "7", detail: "bad version detail" } }],
])("returns a structured reason when %s cannot report a version", async (cli, messageCode) => {
  const result = await testCliBinary(cli, OpenCodeDriver);
  expect(result.ok).toBe(false);
  expect(result.messageCode).toEqual(messageCode);
});

it("offers no install for a CLI that could not start because the machine is out of processes", async () => {
  const result = await testCliBinary(FULL_PROCESS_TABLE_CLI, OpenCodeDriver);
  expect(result.ok).toBe(false);
  expect(result.message).toContain("There is no room to start another program (EAGAIN)");
  expect(result).not.toHaveProperty("install");
});

it.each([
  ["fr-vibe-acp-exe", "vibe-acp.EXE 3.1.2"],
  ["fr-vibe-acp-upper", "VIBE-ACP.EXE 3.1.2"],
])("accepts %s answering --version as %s (Windows keeps the file name's extension and case)", async (cli, version) => {
  expect(await testCliBinary(cli, MistralVibeAgentDriver)).toEqual({ ok: true, version });
});

it("still rejects another program answering --version through vibe-acp's path", async () => {
  const result = await testCliBinary("fr-vibe-acp-other", MistralVibeAgentDriver);
  expect(result.ok).toBe(false);
  expect(result.message).toBe("`fr-vibe-acp-other` is not Mistral (Vibe)'s CLI: it answered --version as another program.");
  expect(result.messageCode).toEqual({ code: "cli-not-engine", params: { cli: "fr-vibe-acp-other", engineName: "Mistral (Vibe)" } });
});
