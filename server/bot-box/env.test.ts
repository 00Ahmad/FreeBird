import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { BOX_ENV_NAMES, BOX_ENV_NEVER, BOX_ENV_FR_NAMES, BOX_ENV_FR_PREFIXES, boxEnvironment, boxEnvironmentAllows, instanceEnvNames, spawnAllowEnv } from "./env.ts";

/** Every other `FR_` name the server's code knows: decided to stay on the server, never in a bot's environment. A name
 * ending in `_` is a family (`FR_CLOUD_*`). */
const SERVER_ONLY_FR: ReadonlySet<string> = new Set([
  // Offices run on the server; a boxed bot never reads how they are scheduled or shared.
  "FR_DEV_OFFICES", "FR_OFFICES_ONE_AT_A_TIME", "FR_OFFICE_SHARE_PROVIDERS",
  // A slow server's saved answers live in the server's data folder, which a box does not show: a boxed bot's proxies
  // wait for their servers as before (mcp-list-front.ts).
  "FR_MCP_LIST_CACHE", "FR_MCP_LIST_WAIT_MS",
  "FR_COMPOSIO_WEB", "FR_ACP_LIMIT_QUIET_MS", "FR_ACP_NO_SIGNS_STOP_MS", "FR_ACP_PLAN_LINES", "FR_ACP_QUIET_NOTICE_MS",
  "FR_ACP_QUIET_TICK_MS", "FR_TASK_WORKSPACE_RETENTION", "FR_CONVERSATION_FOLDER_CLEANUP", "FR_ORPHAN_SWEEP", "FR_ORPHAN_SWEEP_MAX_SHARE", "FR_IDLE_RECLAIM", "FR_CLOUD_TURN_CAP", "FR_ACP_SESSION_IDLE_", "FR_ACP_SHARED_RECYCLE_MS", "FR_ADMIN_", "FR_ADMIN_MEMBERSHIP",
  "FR_ADMIN_URL", "FR_ADMIN_WORKSPACE", "FR_AGENT_BROWSER_PATH", "FR_AGY_RUNTIMES", "FR_AGY_STOP", "FR_AI_CHECKS", "FR_ANTHROPIC_API_KEY", "FR_ANTIGRAVITY_NATIVE_CLI",
  "FR_ANTHROPIC_API_URL", "FR_APP_VERSION", "FR_GROK_BUILD_DIR", "FR_GROK_BUILD_TEST_SDK", "FR_ATTACHMENTS_MAX_BYTES", "FR_AZURE_OPENAI_LIVE_DEPLOYMENT",
  "FR_AZURE_OPENAI_LIVE_ENDPOINT", "FR_BACKGROUND_TEXT_MAX", "FR_BENCH", "FR_BOAT_API", "FR_BOAT_SIGN_IN", "FR_CLOUD_FOCUS_WAKE", "FR_ENGINE_PRESTART", "FR_BOTS_FULL_SAVE", "FR_BOTS_SAVE_CHECK", "FR_THREAD_ROWS", "FR_THREAD_ROWS_CHECK", "FR_REGISTRY_RECOVERY", "FR_BOT_BOX", "FR_BOX_SELF_CHECK_MUTATE", "FR_SERVER_IMAGE", "FR_BOT_MEMORY_MAX_MB", "FR_BOX_CANARY", "FR_BRAND_FILE",
  "FR_BROWSER_CGROUP", "FR_BROWSER_CONNECTION", "FR_BROWSER_HOLD_IDLE_MS", "FR_BROWSER_IDLE_HANDOVER_MS", "FR_BROWSER_LANG", "FR_BROWSER_LEGACY_SHELL", "FR_HOST_LOCALE",
  "FR_BROWSER_MAX_RUNNING", "FR_BROWSER_MEMORY_MAX", "FR_BROWSER_SANDBOX", "FR_BROWSER_SCREEN", "FR_BROWSER_TIMEZONE", "FR_BROWSER_TIMING",
  "FR_BUG_REPORT_URL", "FR_CACHE_CAP_APP", "FR_CACHE_CAP_TOOLS", "FR_CACHE_ROOT", "FR_CACHE_SWEEP", "FR_CADDY_PATH", "FR_CARTESIA_API_KEY", "FR_CHECKPOINT_GIT_MAX", "FR_CHROME_PATH", "FR_CLAUDE_AUTOCOMPACT",
  "FR_CLAUDE_INHERIT_USER_CONFIG", "FR_CLAUDE_SESSION_IDLE_", "FR_CLAUDE_USER_HOOKS", "FR_CLI_OWNER_STDIN", "FR_CLI_PREFIX", "FR_CLINE_PROVIDER",
  "FR_CLOUDFLARED_PATH", "FR_CLOUD_", "FR_CLOUD_ADMIN_URL", "FR_CLOUD_AI_TOKEN", "FR_CLOUD_AI_URL",
  "FR_CLOUD_BOAT_TOKEN", "FR_CLOUD_BOAT_URL", "FR_CLOUD_BROWSER", "FR_CLOUD_BROWSER_RUNNER", "FR_CLOUD_BOOTSTRAP_SECRET", "FR_CLOUD_CAPS_DROPPED",
  "FR_CLOUD_CLIENT_IP_HEADER", "FR_CLOUD_COMPUTER_AUTO_REPLACE", "FR_CLOUD_COMPUTER_DEAD_CONFIRM_MS", "FR_CLOUD_COMPUTER_IDLE_MS", "FR_CLOUD_COMPUTER_START_BUDGET_MS",
  "FR_CLOUD_CONNECTED_APPS_GRANT", "FR_CLOUD_DECIDER_TOKEN", "FR_CLOUD_DECIDER_URL", "FR_CLOUD_EDGE_ACME_EMAIL",
  "FR_CLOUD_EDGE_ACME_FALLBACK_ONLY", "FR_CLOUD_EDGE_BIN", "FR_CLOUD_EDGE_CERT_ISSUERS",
  "FR_CLOUD_EDGE_CLIENT_IP_HEADER", "FR_CLOUD_EDGE_CONFIG", "FR_CLOUD_EDGE_HOLD", "FR_CLOUD_EDGE_STORAGE",
  "FR_CLOUD_EDGE_TLS", "FR_CLOUD_EDGE_TRUSTED_PROXIES", "FR_CLOUD_EXPORT_ONLY", "FR_CLOUD_HARDEN", "FR_CLOUD_HOSTING_TOKEN", "FR_CLOUD_HOSTING_URL",
  "FR_CLOUD_HOME", "FR_CLOUD_IMAGE", "FR_CLOUD_LEGACY_ORIGINS", "FR_CLOUD_MACHINE_ID", "FR_CLOUD_MOVES",
  "FR_CLOUD_PUBLIC_HOST", "FR_CLOUD_ROLE", "FR_CLOUD_SECRETS_FD", "FR_CLOUD_CLOCK_FD", "FR_CLOUD_STAGING",
  "FR_CLOUD_STOPPED_HOLD_DAYS", "FR_CLOUD_TEAM_ID", "FR_CLOUD_TEAM_LANGUAGE", "FR_CLOUD_TEAM_NAME",
  "FR_CLOUD_TRUSTED_PROXIES", "FR_CLOUD_TUNNEL_BIN", "FR_CLOUD_TUNNEL_TOKEN", "FR_CLOUD_VOICE_TOKEN",
  "FR_CLOUD_VOICE_URL", "FR_CLOUD_X_TOKEN", "FR_CLOUD_X_URL", "FR_CODEX_LAUNCH_SLOTS", "FR_CODEX_SESSION_IDLE_", "FR_CODEX_SESSION_KEEP", "FR_COMPANION_DIR", "FR_PI_SESSION_KEEP",
  "FR_COMPANION_HOSTED_URL", "FR_COMPANION_INTERNAL_ORIGIN", "FR_COMPANION_PORT", "FR_COMPANION_ROUTES",
  "FR_COMPANION_TAILNET_NAME", "FR_COMPOSIO_API", "FR_COMPOSIO_BROKER", "FR_COMPOSIO_BROKER_TOKEN",
  "FR_COMPOSIO_BROKER_URL", "FR_COMPOSIO_TOOLKITS_API", "FR_COMPOSIO_WEB", "FR_COMPUTER_CALL_ACT_WITHIN_MS",
  "FR_COMPUTER_CALL_WAIT_MS", "FR_COMPUTER_WAIT_MAX_MS", "FR_CONTROL_PLANE_URL", "FR_CONTROL_PORT",
  "FR_CREDENTIAL_STORE", "FR_CUSTOM_DECIDER_KEY", "FR_CUSTOM_IMAGE_KEY", "FR_CUSTOM_LIVE_ENDPOINT", "FR_CUSTOM_LIVE_MODEL", "FR_DATA_DIR", "FR_DECISION_RETENTION_DAYS",
  "FR_DEEPSEEK_API_KEY", "FR_DEEPSEEK_SPEECH_API", "FR_DESKTOP_LAUNCH_ID", "FR_DESKTOP_PARENT", "FR_DEVS_STATUS_MS",
  "FR_CLAUDE_SIGN_IN", "FR_DEV_TRUST_LOCAL_BROWSER", "FR_DISABLE_ANNOUNCEMENTS", "FR_UPGRADE_PROMPTS", "FR_DISABLE_MODEL_CATALOG_FETCH", "FR_DISABLE_MODEL_MANIFEST_FETCH", "FR_DUCKDB_DIR", "FR_DUCKDB_MAX_TEMP_SIZE",
  "FR_DUCKDB_MEMORY_LIMIT", "FR_ELEVENLABS_API", "FR_ENGINE_SESSION_SWEEP", "FR_ENGINE_TAG", "FR_ENTERPRISE_DIR",
  "FR_ENVIRONMENT_LABEL", "FR_EOF", "FR_EXTENSION_IDS", "FR_EVENT_LOG_BATCH_LINES", "FR_EVENT_LOG_DRAIN_THREADS", "FR_EVENT_LOG_QUEUE_BYTES", "FR_EVENT_LOG_QUEUE_EVENTS",
  "FR_FIRST_REPLY_NOTICE_MS", "FR_FISH_AUDIO_API", "FR_FISH_AUDIO_API_KEY", "FR_FISH_LIVE_AGENT_ID", "FR_FISH_LIVE_URL", "FR_FLEET_SOCKET", "FR_GATE_",
  "FR_GEMINI_API_KEY", "FR_GEMINI_IMAGE_KEY", "FR_GEMINI_LIVE_MODEL", "FR_GEMINI_LIVE_URL", "FR_GEMINI_TTS_API", "FR_GOAL_WAIT_MAX_MS",
  "FR_GREENFERENCE_API_KEY", "FR_GROQ_API_KEY", "FR_HANDOFF_MAX_FAILURES", "FR_HANDOFF_MAX_TURNS", "FR_HELPER_INSTANCE", "FR_HELPER_MODEL", "FR_HOOKS", "FR_HOOK_",
  "FR_HOSTED_", "FR_HOSTED_MODELS", "FR_HOSTED_MODEL_TOKEN", "FR_HOSTED_MODEL_URL", "FR_IDLE_ENGINES_MAX", "FR_IMAGE", "FR_IMAGE_ENGINES", "FR_INSTALLED_BY", "FR_INSTALLATION_CREDENTIAL",
  "FR_JEV_API_KEY", "FR_LAN", "FR_LAUNCHER_PATH", "FR_LAUNCHER_SOURCE", "FR_LICENSE_KEY", "FR_LINUX_GPU", "FR_LIVE_PROVIDER", "FR_LOCAL_VM_UPDATE_WAIT_MS", "FR_LOCAL_VM_PATH_MAP",
  "FR_LOOPBACK_TRUST", "FR_LOOP_GUARD", "FR_LOOP_GUARD_STOP_AT", "FR_LOOP_GUARD_UNATTENDED_STOP_AT", "FR_META_API_KEY", "FR_MINIMAX_API_KEY", "FR_MODELGO_API_KEY", "FR_NETLIFY_API_URL", "FR_OPENAI_API_KEY",
  "FR_OPENAI_IMAGE_KEY", "FR_OPENAI_LIVE_KEY", "FR_OPENAI_LIVE_URL", "FR_OPENROUTER_API_KEY",
  "FR_OPENROUTER_DECIDER_KEY", "FR_OWN_MCP_HTTP", "FR_SESSION_TOOL_BUDGET", "FR_PERSON_FIRST_MS", "FR_PHONE_PUSH", "FR_PHONE_RELAY", "FR_PHONE_RELAY_URL", "FR_PHONE_SECRET_PUBLIC_KEY", "FR_PODMAN_SERVICE", "FR_PORT", "FR_SERVES_TUNNEL", "FR_POSTIZ_API_KEY",
  "FR_POSTIZ_CLOUD_URL", "FR_PROCESS_ID", "FR_PUBLIC_IPV4", "FR_PUBLIC_URL", "FR_PUSH_CREDENTIAL", "FR_QUOTA_SWITCH",
  "FR_REPLAY_TOOL_HISTORY", "FR_ROOM_SESSIONS", "FR_SAFETY_FLOOR", "FR_SERVE_READY_TIMEOUT_MS", "FR_SERVER_COMPILE_CACHE", "FR_SERVER_NAME",
  "FR_SERVER_UPDATE_DIR",
  "FR_SESSION_IDLE_MIN_MS", "FR_SESSION_IDLE_MS", "FR_SESSION_MAX_DAYS", "FR_SESSION_TTL_DAYS",
  "FR_SHARED_WORKSPACE_FULL_ACCESS", "FR_SIGNIN_EMAILS", "FR_SIGNIN_MEMBER_EMAILS", "FR_SIGNIN_SMTP_FROM",
  "FR_SIGNIN_SMTP_URL", "FR_SKILLS_DIR", "FR_SMOKE_BUNDLED_CUA", "FR_SMOKE_CUA", "FR_SMOKE_KEEP_OPEN",
  "FR_SMOKE_TEST", "FR_SSE_HEARTBEAT_MS", "FR_STATIC_DIR", "FR_SYNC_ROOT", "FR_TAILNET_ADDRESSES", "FR_TAILNET_CUSTOM_DOMAIN", "FR_TAILNET_NAME", "FR_TAILNET_SERVED", "FR_TEAM_AWAY_WINDOW_MS", "FR_TOOL_RESULTS_SWEEP",
  "FR_TEAM_PRESENCE_GRACE_MS", "FR_TEST_COOKIE_KEY", "FR_TEST_INTERNAL_CAPABILITY_KEY", "FR_TEST_LOOPBACK_CLOUD", "FR_TEST_ORG_LIBRARY_KEY",
  "FR_TEST_PLAN_USAGE_FILE", "FR_TEST_TAILNET_STAND_IN", "FR_THREAD_CACHE_MB", "FR_THREAD_LOG_CAP", "FR_THREAD_LOG_CUT", "FR_THREAD_LOG_SWEEP", "FR_TOOL_STALL_MS", "FR_TREG_KEY", "FR_TREG_URL", "FR_TTS_DEFAULT_VOICE",
  "FR_TTS_KEY", "FR_TUNNEL_ORIGIN_PORT", "FR_TUNNEL_SOCKET", "FR_TURNS_MAX_RUNNING", "FR_TURN_STALL_MS", "FR_UNATTENDED_TURN_MAX_DENIALS", "FR_UNATTENDED_TURN_MAX_MS", "FR_UNATTENDED_TURN_MAX_REQUESTS", "FR_UNDER_IMAGE_INIT", "FR_UPDATE_CHANNEL", "FR_UPDATE_INSTALL",
  "FR_USAGE_CAP_DAILY_TOKENS", "FR_USAGE_CAP_DAILY_USD", "FR_USAGE_CAP_MONTHLY_TOKENS", "FR_USAGE_CAP_MONTHLY_USD",
  "FR_USAGE_CAP_STOPS", "FR_USAGE_DATA_OPTED_OUT", "FR_TELEMETRY", "FR_DAILY_CHECKIN", "FR_OFF_THE_GRID", "FR_USER_DATA", "FR_WARM_SUMMARY", "FR_WARM_SUMMARY_TIME_SCALE", "FR_BOARD_TIME_SCALE", "FR_WEBHOOK_PORT", "FR_WEBHOOK_PUBLIC_URL", "FR_WEBHOOK_SOCKET",
  "FR_WORKERS_AI_TOKEN", "FR_XAI_TTS_API",
  "FR_BURST_PART_MAX_RESTARTS", "FR_CHIEF_INCIDENT_TURNS_PER_HOUR", "FR_ROUTINE_FAILURES_BEFORE_SPACING", "FR_ROUTINE_FAILURE_SPACING_MAX_MS",
  "FR_ROUTINE_FAILURE_SPACING_MS", "FR_ROUTINE_GOAL_RUN_LIMIT_HOURS", "FR_ROUTINE_RESTART_STAGGER_MS", "FR_ROUTINE_RUN_LIMIT_HOURS",
  "FR_STARTUP_ROUTINE_GAP_MS",
]);

const ROOT = new URL("../../", import.meta.url);

/** The `FR_` names in the code the server runs, and in what starts it (the desktop app). */
function knownFrNames(): string[] {
  const files = execFileSync("git", ["ls-files", "server", "shared", "packages", "enterprise/server", "electron"], { cwd: ROOT, encoding: "utf8" })
    .split("\n").filter((file) => /\.(?:ts|mts|mjs|cjs|js)$/.test(file) && !/\.test\.|\/testing\/|node-test/.test(file));
  const names = new Set<string>();
  for (const file of files) for (const match of readFileSync(new URL(file, ROOT), "utf8").matchAll(/\bFR_[A-Z0-9_]+\b/g)) names.add(match[0]);
  return [...names].sort();
}

describe("the box's environment allow-list", () => {
  it("keeps what an engine needs and drops the server's own settings and the control plane", () => {
    const kept = boxEnvironment({
      PATH: "/usr/bin", HOME: "/data", LANG: "C.UTF-8", TZ: "Europe/Berlin", LC_ALL: "C", TERM: "xterm",
      ANTHROPIC_API_KEY: "sk-ant-1", ANTHROPIC_BASE_URL: "http://127.0.0.1:18080/b/t/anthropic", CLAUDE_CONFIG_DIR: "/data/.claude",
      OPENAI_API_KEY: "sk-1", CODEX_HOME: "/data/.codex", FR_HOOK_URL: "http://127.0.0.1:8799/api/internal/hook", FR_COMMS_TOKEN: "cap",
      HTTPS_PROXY: "http://127.0.0.1:3128", NO_PROXY: "127.0.0.1", NPM_CONFIG_LOGLEVEL: "error", ELECTRON_RUN_AS_NODE: "1",
      FR_CLOUD_BOOTSTRAP_SECRET: "s", FR_CLOUD_MACHINE_ID: "m", FR_CLOUD_ADMIN_URL: "https://a", FR_LICENSE_KEY: "k",
      FR_DATA_DIR: "/data/.freeraven", FR_PORT: "8799", FR_LOOPBACK_TRUST: "owner", AWS_SECRET_ACCESS_KEY: "aws", SSH_AUTH_SOCK: "/x",
      SOME_RANDOM_NAME: "x", EMPTY: undefined,
    });
    expect(Object.keys(kept).sort()).toEqual([
      "ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "CLAUDE_CONFIG_DIR", "CODEX_HOME", "ELECTRON_RUN_AS_NODE", "FR_COMMS_TOKEN", "FR_HOOK_URL", "HOME", "HTTPS_PROXY", "LANG", "LC_ALL",
      "NO_PROXY", "NPM_CONFIG_LOGLEVEL", "OPENAI_API_KEY", "PATH", "TERM", "TZ",
    ]);
  });

  it("a denied name loses even against an allowing list or prefix, and the never-list beats everything", () => {
    expect(boxEnvironmentAllows("FR_COMMS_TOKEN")).toBe(true);
    expect(boxEnvironmentAllows("FR_COMMS_TOKEN", new Set(["FR_COMMS_TOKEN"]))).toBe(false);
    expect(boxEnvironmentAllows("ANTHROPIC_API_KEY", new Set(["ANTHROPIC_API_KEY"]))).toBe(false);
    expect(boxEnvironmentAllows("FR_COMPOSIO_BROKER_TOKEN")).toBe(false);
    for (const name of BOX_ENV_NEVER) expect(boxEnvironmentAllows(name), name).toBe(false);
    expect(boxEnvironmentAllows("FR_CLOUD_ANYTHING")).toBe(false);
    expect(boxEnvironmentAllows("FR_CLOUDFLARED_PATH")).toBe(false);
    expect(BOX_ENV_NAMES.has("PATH")).toBe(true);
  });

  // The CLI's session token and server address (server/headless/client.ts, scripts/mcp-server.ts): an operator may put
  // them in the server's environment, and nothing that runs in a box reads them. The engines' own FREERAVEN_ keys
  // (FREERAVEN_CODEX_API_KEY, FREERAVEN_CHATGPT_TOKEN) still pass, and a spawn's allowEnv never lifts these two.
  it("keeps the CLI's session token and server address on the server, and the engines' FREERAVEN_ keys in the box", () => {
    const kept = boxEnvironment(
      { FREERAVEN_TOKEN: "fr_sess_x", FREERAVEN_URL: "http://127.0.0.1:8799", FREERAVEN_CODEX_API_KEY: "k", FREERAVEN_CHATGPT_TOKEN: "t" },
      new Set(), new Set(["FREERAVEN_TOKEN", "FREERAVEN_URL"]),
    );
    expect(Object.keys(kept).sort()).toEqual(["FREERAVEN_CHATGPT_TOKEN", "FREERAVEN_CODEX_API_KEY"]);
  });

  it("keeps what Antigravity's runtime is started with: its harness, its file storage switch and the browser hook", () => {
    for (const name of ["ANTIGRAVITY_HARNESS_PATH", "AGY_ACP_FORCE_FILE_STORAGE", "BROWSER", "GEMINI_HOME"]) expect(boxEnvironmentAllows(name), name).toBe(true);
  });

  it("keeps Qoder's inherited sign-in and config folders, so a boxed qodercli finds the account the server sees", () => {
    for (const name of ["QODER_CONFIG_DIR", "QODER_CLI_HOME"]) expect(boxEnvironmentAllows(name), name).toBe(true);
    expect(boxEnvironmentAllows("QODER_PERSONAL_ACCESS_TOKEN", new Set(), new Set(["QODER_PERSONAL_ACCESS_TOKEN"]))).toBe(true);
  });

  it("passes Qoder's inherited token only into a spawn that vouches for it, never into another engine's box", () => {
    expect(boxEnvironmentAllows("QODER_PERSONAL_ACCESS_TOKEN")).toBe(false);
    expect(boxEnvironment({ QODER_PERSONAL_ACCESS_TOKEN: "t", QODER_CONFIG_DIR: "/q" })).toEqual({ QODER_CONFIG_DIR: "/q" });
    expect(spawnAllowEnv({ K: "k" }, { K: "k", QODER_PERSONAL_ACCESS_TOKEN: "t", CLINE_API_KEY: "c" }, ["QODER_PERSONAL_ACCESS_TOKEN", "CLINE_API_KEY"])).toEqual(["K", "QODER_PERSONAL_ACCESS_TOKEN"]);
    expect(spawnAllowEnv({}, {}, ["QODER_PERSONAL_ACCESS_TOKEN"])).toEqual([]);
  });

  it("keeps what Antigravity's native CLI is started with: no self-update, and the SSH_CONNECTION that keeps its sign-in in the profile", () => {
    for (const name of ["AGY_CLI_DISABLE_AUTO_UPDATE", "SSH_CONNECTION"]) expect(boxEnvironmentAllows(name), name).toBe(true);
    expect(boxEnvironment({ SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "1" })).toEqual({ SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "1" });
    // A server started over SSH: its own session's addresses never reach a box.
    expect(boxEnvironment({ SSH_CONNECTION: "203.0.113.7 51234 10.0.0.5 22", PATH: "/usr/bin" })).toEqual({ PATH: "/usr/bin" });
  });

  it("keeps the keys one spawn vouches for, under any name, past the allow-list and the deny, never past the never-list or FR_", () => {
    const deny = new Set(["OPENCODE_API_KEY", "FR_COMPOSIO_BROKER_TOKEN"]);
    const allow = new Set(["NANO_GPT_API_KEY", "OPENCODE_API_KEY", "FR_LICENSE_KEY", "FR_CLOUD_AI_TOKEN", "FR_COMPOSIO_BROKER_TOKEN"]);
    const env = { NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o", FR_LICENSE_KEY: "l", FR_CLOUD_AI_TOKEN: "c", FR_COMPOSIO_BROKER_TOKEN: "b", DEEPSEEK_API_KEY: "d" };
    expect(boxEnvironment(env, deny, allow)).toEqual({ NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o" });
    expect(boxEnvironment(env, deny)).toEqual({});
  });

  it("vouches only for the names the engine instance's own environment set, with its own value", () => {
    expect(instanceEnvNames({ NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o", GONE: "g" }, { NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "server's", PATH: "/usr/bin" }))
      .toEqual(["NANO_GPT_API_KEY"]);
  });

  it("passes only the FR_ names a boxed process reads; an operator's own settings stay on the server", () => {
    const kept = boxEnvironment({
      FR_SIGNIN_SMTP_URL: "smtp://user:pass@mail.example.com", FR_SIGNIN_EMAILS: "a@example.com", FR_PHONE_SECRET_PUBLIC_KEY: "k",
      FR_TEST_INTERNAL_CAPABILITY_KEY: "k", FR_PUBLIC_URL: "https://x", FR_SOMETHING_NEW: "x", FR_EXTRA_PATH: "/opt/tools/bin",
      FR_MCP_TOKEN_BROWSER: "t", FR_GATE_CONFIG_ab12: "{}", FR_REMOTE_MCP_CONFIG_cd34: "{}", FR_HARNESS_URL: "http://127.0.0.1:8799",
    });
    expect(Object.keys(kept).sort()).toEqual(["FR_EXTRA_PATH", "FR_GATE_CONFIG_ab12", "FR_HARNESS_URL", "FR_MCP_TOKEN_BROWSER", "FR_REMOTE_MCP_CONFIG_cd34"]);
  });

  it("every FR_ name the server knows has a decision: passed to a bot's box or kept on the server", () => {
    // A name written out in full under a passed prefix (one MCP server's token) is passed with that prefix.
    const passed = (name: string) => BOX_ENV_FR_NAMES.has(name) || BOX_ENV_FR_PREFIXES.some((prefix) => name.startsWith(prefix));
    const undecided = knownFrNames().filter((name) => !passed(name) && !SERVER_ONLY_FR.has(name));
    expect(undecided, "add each to BOX_ENV_FR_NAMES in env.ts if a bot's engine, hook or MCP proxy reads it, else to SERVER_ONLY_FR here").toEqual([]);
    expect([...BOX_ENV_FR_NAMES].filter((name) => SERVER_ONLY_FR.has(name))).toEqual([]);
    for (const name of SERVER_ONLY_FR) if (!name.endsWith("_")) expect(boxEnvironmentAllows(name), name).toBe(false);
  });

  it("returns a fresh object, never the caller's", () => {
    const source = { PATH: "/usr/bin" };
    const kept = boxEnvironment(source);
    kept.PATH = "/changed";
    expect(source.PATH).toBe("/usr/bin");
  });
});
