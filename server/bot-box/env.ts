// The environment a boxed process gets: an allow-list, never the server's whole environment. The drivers already strip
// the workspace credentials and every FR_CLOUD_ setting before a spawn (server/config.ts stripWorkspaceCredentialEnv);
// this is the second gate, applied at the box boundary, so a name a driver forgot never reaches a bot's shell.

/** Names a bot's engine, its tools and the proxies FreeRaven starts inside the box may read. */
export const BOX_ENV_NAMES: ReadonlySet<string> = new Set([
  "PATH", "HOME", "USER", "LOGNAME", "SHELL", "HOSTNAME", "PWD",
  "LANG", "LANGUAGE", "TZ", "TERM", "COLORTERM", "TMPDIR", "NO_COLOR", "FORCE_COLOR", "CI", "DEBUG",
  "NODE_ENV", "NODE_OPTIONS", "NODE_EXTRA_CA_CERTS", "NODE_USE_ENV_PROXY", "SSL_CERT_FILE", "SSL_CERT_DIR", "CURL_CA_BUNDLE",
  "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "no_proxy", "all_proxy",
  "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "XDG_RUNTIME_DIR", "DISPLAY", "WAYLAND_DISPLAY",
  "AGENT_BROWSER_EXECUTABLE_PATH", "BROWSER", "BASH_MAX_TIMEOUT_MS", "ELECTRON_RUN_AS_NODE", "PYTHONUNBUFFERED", "PYTHONDONTWRITEBYTECODE",
  "GIT_AUTHOR_NAME", "GIT_AUTHOR_EMAIL", "GIT_COMMITTER_NAME", "GIT_COMMITTER_EMAIL",
  // Antigravity's native CLI keeps each profile's Google sign-in in that profile's own file only while this is set
  // (server/drivers/antigravity-acp.ts sets a fixed value); without it, it waits on an OS keyring the box does not have.
  "SSH_CONNECTION",
  // The engines' own telemetry opt-outs, set while usage data is off.
  "QWEN_TELEMETRY_ENABLED", "QWEN_USAGE_STATISTICS_ENABLED",
]);

/** The one SSH_CONNECTION value a box may see (server/drivers/antigravity-acp.ts starts the native CLI with it). */
export const BOX_SSH_CONNECTION = "127.0.0.1 0 127.0.0.1 0";

/** FreeRaven's own variables a boxed process reads: what the harness sets for a bot's engine, its hooks and the MCP
 * proxies it starts. Security: no other `FR_` name passes, whatever the operator set on the server (an SMTP URL, a
 * token); env.test.ts lists every `FR_` name the server knows, so a new one needs a decision. */
export const BOX_ENV_FR_NAMES: ReadonlySet<string> = new Set([
  "FR_HARNESS_URL", "FR_BOT_ID", "FR_THREAD_ID", "FR_COMMS_TOKEN", "FR_EXTERNAL_RUNTIME",
  "FR_CHIEF_OF_STAFF", "FR_FREERAVEN", "FR_SKILL_AUTHORING_ENABLED", "FR_SKILL_BURGER", "FR_MEMORY_ENABLED", "FR_SHARED_COMPUTERS_ENABLED",
  "FR_VOICE_NOTES", "FR_SPEECH", "FR_X_RESEARCH", "FR_RESEARCH", "FR_TEAM_PEOPLE", "FR_TEAM_BOARD", "FR_COMPUTER_SELECTION", "FR_ROOM",
  "FR_IMAGE_GENERATION", "FR_VIDEO_GENERATION", "FR_MEETINGS", "FR_APP_HOSTING", "FR_TOOLS_OFF", "FR_LOCAL_VM", "FR_TEAMMATE_SKILLS", "FR_AGENTS_TOOL_BRIDGE", "FR_AGENTS_DEFER_TOOLS", "FR_TOOL_LIMIT", "FR_TOOL_SCHEMA_PROFILE",
  "FR_TOOL_LIST_SHARE", "FR_TOOL_LIST_RECORD", "FR_MCP_TEXT_ONLY", "FR_MCP_CLOCK_DIR",
  "FR_MCP_CONFIG", "FR_MCP_RESTART", "FR_MCP_RESULT_BUDGET",
  "FR_HOOK_URL", "FR_HOOK_TOKEN_FILE", "FR_HOOK_TIMEOUT_MS", "FR_PERMISSION_TOOL_SCOPE",
  "FR_CONNECTOR_UPSTREAM_URL", "FR_CONNECTOR_UPSTREAM_HEADERS", "FR_CONNECTOR_TOKEN", "FR_CONNECTOR_ALLOWED_TOOLS",
  "FR_CONNECTOR_SERVICE_SLUGS", "FR_CONNECTOR_APP_TOOLS", "FR_CONNECTOR_APP_TOOL_NAMES",
  "FR_GATE_NAME", "FR_GATE_UPSTREAM", "FR_GATE_BUDGET", "FR_GATE_SPILL_DIR", "FR_GATE_SPILL_HINT", "FR_GATE_TOOL_SCOPE",
  "FR_GATE_DIRECTORY", "FR_GATE_SEARCH", "FR_GATE_RECORD", "FR_GATE_APPS", "FR_REMOTE_MCP_SERVER", "FR_REMOTE_MCP_DIRECTORY", "FR_REMOTE_MCP_APPS",
  "FR_CONTROL_URL", "FR_CONTROL_TOKEN", "FR_COMPUTER_JOURNAL", "FR_CUA_ARGS", "FR_CUA_COMMAND", "FR_CUA_PLATFORM", "FR_HOST_FILES",
  "FR_PHONE_TOKEN", "FR_ADB_PATH", "FR_RESOURCES_PATH", "FR_CODEX_AUTH_SOCKET", "FR_CODEX_AUTH_SECRET",
  "FR_COPILOT_MCP_CONFIG", "FR_BROWSER_PROFILE", "FR_BOX_PROBE", "FR_EXTRA_PATH", "FR_TEST_SEALED_PATH",
]);
/** Families of the same, one variable per server or kind: a harness MCP server's token, a gated or remote server's config,
 * and a saved Skill Burger's inputs, which its shell steps read as FR_ARG_<NAME> (set per step, never from the server's own environment). */
export const BOX_ENV_FR_PREFIXES: readonly string[] = ["FR_MCP_TOKEN_", "FR_GATE_CONFIG_", "FR_REMOTE_MCP_CONFIG_", "FR_ARG_"];

/** Prefixes of the engines' own settings and keys (T0b replaces the keys with per-turn broker tokens). */
export const BOX_ENV_PREFIXES: readonly string[] = [
  "LC_", "FREERAVEN_", "NPM_CONFIG_", "npm_config_",
  "ANTHROPIC_", "CLAUDE_", "CODEX_", "OPENAI_", "OPENCODE_", "OPENROUTER_", "GEMINI_", "GOOGLE_", "GROK_", "XAI_",
  "MISTRAL_", "CEREBRAS_", "GROQ_", "GREENFERENCE_", "MODELGO_", "META_", "MINIMAX_", "KIMI_", "MOONSHOT_", "CURSOR_", "FACTORY_", "CLINE_", "HERMES_",
  "QODER_", "MUSE_", "PI_", "DWEB_", "UNSLOTH_", "FAKE_CLAUDE_", "MCP_", "ANTIGRAVITY_", "AGY_",
];

/** Never, whatever the allow-list says: the control plane's settings and secrets, and the server's own placement. The
 * CLI's session token and server address (server/headless/client.ts) too: nothing in a box reads them, and one an
 * operator set on the server would otherwise pass under the engines' FREERAVEN_ prefix. */
export const BOX_ENV_NEVER: ReadonlySet<string> = new Set([
  "FR_LICENSE_KEY", "FR_INSTALLATION_CREDENTIAL", "FR_LOOPBACK_TRUST", "FR_CLOUD_SECRETS_FD", "FR_CLOUD_CLOCK_FD",
  "FR_DATA_DIR", "FR_STATIC_DIR", "FR_DUCKDB_DIR", "FR_PORT", "FR_WEBHOOK_PORT",
  "FREERAVEN_TOKEN", "FREERAVEN_URL",
]);
export const BOX_ENV_NEVER_PREFIXES: readonly string[] = ["FR_CLOUD_"];

/** Inherited keys an engine prefix admits, but which belong to that one engine: they pass only into a spawn that lists
 * them in `allow` (its driver's credentialEnv), so a boxed Codex never gets Qoder's token. */
export const BOX_ENV_OWN_ENGINE_ONLY: ReadonlySet<string> = new Set(["QODER_PERSONAL_ACCESS_TOKEN"]);


/** `allow` is what one spawn vouches for: the keys the person saved for its engine, under whatever name that engine reads
 * (NANO_GPT_API_KEY, OPENCODE_API_KEY). Security: it lifts the allow-list and `deny` for that process only, and never for
 * a name of FreeRaven's own (`FR_`) or one on the never-list. */
export function boxEnvironmentAllows(name: string, deny: ReadonlySet<string> = new Set(), allow: ReadonlySet<string> = new Set()): boolean {
  if (BOX_ENV_NEVER.has(name) || BOX_ENV_NEVER_PREFIXES.some((prefix) => name.startsWith(prefix))) return false;
  if (allow.has(name) && !name.startsWith("FR_")) return true;
  if (deny.has(name) || BOX_ENV_OWN_ENGINE_ONLY.has(name)) return false;
  if (name.startsWith("FR_")) return BOX_ENV_FR_NAMES.has(name) || BOX_ENV_FR_PREFIXES.some((prefix) => name.startsWith(prefix));
  return BOX_ENV_NAMES.has(name) || BOX_ENV_PREFIXES.some((prefix) => name.startsWith(prefix));
}

/** The box's environment: the allowed names of `env` with a value, in a fresh object. `deny` adds names (the workspace
 * credentials) that are refused even when a prefix would allow them. */
export function boxEnvironment(
  env: Record<string, string | undefined>,
  deny: ReadonlySet<string> = new Set(),
  allow: ReadonlySet<string> = new Set(),
): Record<string, string> {
  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(env)) {
    if (value === undefined || !boxEnvironmentAllows(name, deny, allow)) continue;
    // Security: only the fixed value an engine is started with passes, never the server's own SSH session (its addresses).
    if (name === "SSH_CONNECTION" && value !== BOX_SSH_CONNECTION) continue;
    kept[name] = value;
  }
  return kept;
}

/** The names of `env` that hold the value `instance` gave them: what the environment configured for one engine instance
 * (its saved keys) put in a spawn, for that spawn's `allowEnv`. */
export function instanceEnvNames(instance: Readonly<Record<string, string>>, env: Record<string, string | undefined>): string[] {
  return Object.keys(instance).filter((name) => env[name] !== undefined && env[name] === instance[name]);
}

/** One engine spawn's `allowEnv`: the instance's saved keys, and those of the driver's own keys (`credentialEnv`) that are
 * set in `env` and pass only where that engine vouches for them. */
export function spawnAllowEnv(instance: Readonly<Record<string, string>>, env: Record<string, string | undefined>, credentialEnv: readonly string[] = []): string[] {
  return [...instanceEnvNames(instance, env), ...credentialEnv.filter((name) => BOX_ENV_OWN_ENGINE_ONLY.has(name) && env[name] !== undefined)];
}
