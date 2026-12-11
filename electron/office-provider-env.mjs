// An office is a workspace with its own data folder. Its provider CLIs (Claude Code, Codex) keep their sign-in in a
// config folder that defaults to the person's home, so every office would share one login. For an office the server
// is started with those folders inside the office's own data folder, so each office signs in on its own plan.
// The main workspace keeps the person's home folders, and a folder the person already set in the environment wins.
// An office may instead borrow a plan (`shareFrom`): another office's folders, or "main" for the person's home ones.
import path from "node:path";

const folders = (home) => ({ CLAUDE_CONFIG_DIR: path.join(home, "claude"), CODEX_HOME: path.join(home, "codex") });

/** The environment a server for `dataDir` gets so its provider sign-ins stay in that office (or in the one it borrows from). */
export function officeProviderEnv({ dataDir, defaultDataDir, shareFrom = null, env = process.env, mkdir = null }) {
  if (!dataDir || path.resolve(dataDir) === path.resolve(defaultDataDir)) return {};
  if (env.FR_OFFICE_SHARE_PROVIDERS || shareFrom === "main") return {};
  const own = shareFrom ? path.join(`${defaultDataDir}-profiles`, shareFrom, "providers") : path.join(dataDir, "providers");
  const out = {};
  for (const [key, value] of Object.entries(folders(own))) if (!env[key]) out[key] = value;
  // Codex refuses a CODEX_HOME that doesn't exist yet, so the folders are made before the server starts.
  if (mkdir) for (const value of Object.values(out)) { try { mkdir(value); } catch { /* the CLI reports it */ } }
  return out;
}
