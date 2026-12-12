// Detects which catalog CLIs are on this computer and installs one the person picked. Only tools in the shared catalog
// can be installed, and the command is built from an argument list (shared/cli-library.ts), never from request text.
import { execFile } from "node:child_process";
import { CLI_LIBRARY, findCli, installCommand, type CliLibraryEntry, type CliManager } from "../shared/cli-library.ts";

export interface CliStatus {
  id: string;
  installed: boolean;
  version?: string;
}

const WIN = process.platform === "win32";
const DETECT_TTL_MS = 60_000;
const INSTALL_TIMEOUT_MS = 10 * 60_000;
let cache: { at: number; statuses: CliStatus[] } | null = null;

function run(command: string, args: readonly string[], timeout: number): Promise<{ ok: boolean; out: string }> {
  return new Promise((resolve) => {
    // A `.cmd` shim (npm, winget aliases) only starts through the shell on Windows. Every value here is catalog data.
    execFile(command, [...args], { timeout, windowsHide: true, shell: WIN, maxBuffer: 2_000_000, env: { ...process.env, CI: "1" } }, (error, stdout, stderr) => {
      resolve({ ok: !error, out: `${stdout}${stderr}`.trim() });
    });
  });
}

async function detectOne(entry: CliLibraryEntry): Promise<CliStatus> {
  const found = await run(WIN ? "where" : "which", [entry.bin], 5_000);
  if (!found.ok) return { id: entry.id, installed: false };
  const version = await run(entry.bin, entry.versionArgs ?? ["--version"], 6_000);
  const line = version.out.split(/\r?\n/).map((each) => each.trim()).find(Boolean);
  return { id: entry.id, installed: true, ...(line ? { version: line.slice(0, 120) } : {}) };
}

/** Looks for every catalog tool, a few at a time; the answer is kept for a minute. */
export async function detectClis(force = false): Promise<CliStatus[]> {
  if (!force && cache && Date.now() - cache.at < DETECT_TTL_MS) return cache.statuses;
  const statuses: CliStatus[] = Array.from({ length: CLI_LIBRARY.length });
  let next = 0;
  const worker = async () => {
    for (let index = next++; index < CLI_LIBRARY.length; index = next++) statuses[index] = await detectOne(CLI_LIBRARY[index]!);
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  cache = { at: Date.now(), statuses };
  return statuses;
}

/** The package managers found on this computer, best first. */
export async function availableManagers(): Promise<CliManager[]> {
  const order: CliManager[] = WIN ? ["winget", "npm", "pip", "cargo"] : process.platform === "darwin" ? ["brew", "npm", "pip", "cargo"] : ["npm", "pip", "cargo", "apt", "brew"];
  const found = await Promise.all(order.map(async (manager) => (await run(WIN ? "where" : "which", [manager === "apt" ? "apt-get" : manager], 4_000)).ok));
  return order.filter((_, index) => found[index]);
}

export type InstallResult = { ok: true; manager: CliManager; output: string; status: CliStatus } | { ok: false; error: string; output?: string };

export async function installCli(id: string, wanted?: string): Promise<InstallResult> {
  const entry = findCli(id);
  if (!entry) return { ok: false, error: "That tool is not in the library." };
  const managers = await availableManagers();
  const candidates = (wanted ? managers.filter((manager) => manager === wanted) : managers).filter((manager) => entry.install[manager]);
  const manager = candidates[0];
  if (!manager) return { ok: false, error: `No package manager on this computer can install ${entry.name}. See ${entry.homepage}.` };
  const plan = installCommand(entry, manager);
  if (!plan) return { ok: false, error: `${entry.name} cannot be installed with ${manager}.` };
  const done = await run(plan.command, plan.args, INSTALL_TIMEOUT_MS);
  cache = null;
  if (!done.ok) return { ok: false, error: `The install with ${manager} did not finish.`, output: done.out.slice(-2000) };
  const status = await detectOne(entry);
  return { ok: true, manager, output: done.out.slice(-2000), status };
}
