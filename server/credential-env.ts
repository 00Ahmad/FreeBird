// Credential env names and the strippers that keep them out of child processes. Lives apart from
// config.ts so the lists can grow (one name per engine) without that file growing with them.

/** Workspace credential env names; spawned engine CLIs must never inherit them. */
export const WORKSPACE_CREDENTIAL_ENV = [
  "XAI_API_KEY",
  "MISTRAL_API_KEY",
  "FR_MINIMAX_API_KEY",
  "CEREBRAS_API_KEY",
  "FR_GROQ_API_KEY",
  "FR_GREENFERENCE_API_KEY",
  "FR_MODELGO_API_KEY",
  "FR_META_API_KEY",
  "FR_DEEPSEEK_API_KEY",
  "FR_ANTHROPIC_API_KEY",
  "FR_ANTHROPIC_API_URL",
  "FR_HOSTED_MODEL_TOKEN",
  "FR_HOSTED_MODELS",
  "OPENAI_COMPAT_API_KEY",
  "OPENAI_COMPAT_URL",
  "FR_OPENAI_API_KEY",
  "FR_OPENROUTER_API_KEY",
  "BOX_TOKEN", "FR_BOAT_SIGN_IN",
  "OPENCODE_API_KEY",
  "FR_TTS_KEY",
  "FR_FISH_AUDIO_API_KEY",
  "FR_GEMINI_API_KEY",
  "FR_CARTESIA_API_KEY",
  "FR_JEV_API_KEY",
  "FR_OPENROUTER_DECIDER_KEY",
  "FR_WORKERS_AI_TOKEN",
  "FR_CUSTOM_DECIDER_KEY",
  "FR_OPENAI_IMAGE_KEY",
  "FR_CUSTOM_IMAGE_KEY",
  "FR_GEMINI_IMAGE_KEY",
  "FR_OPENAI_LIVE_KEY", "FR_TREG_KEY", "FR_POSTIZ_API_KEY",
  "COMPOSIO_API_KEY",
  "FR_COMPOSIO_BROKER_TOKEN",
  "FR_CLOUD_BOAT_TOKEN",
  "FR_CLOUD_VOICE_TOKEN",
  "FR_CLOUD_DECIDER_TOKEN",
  "FR_CLOUD_AI_TOKEN", "FR_CLOUD_X_TOKEN", "FR_CLOUD_HOSTING_TOKEN", "FR_CLOUD_CONNECTED_APPS_GRANT",
  // Not credentials, but they point a shell-capable agent at app-owned state.
  "FR_BROWSER_CONNECTION", "FR_USER_DATA", "FR_BOAT_API",
] as const;

/** Operator secrets only this process reads, plus every `FR_CLOUD_` var (the underscore leaves out FR_CLOUDFLARED_PATH). */
export const CONTROL_PLANE_ENV = ["FR_LICENSE_KEY", "FR_INSTALLATION_CREDENTIAL"] as const;
export const CONTROL_PLANE_ENV_PREFIX = "FR_CLOUD_";

/** Names compare case-insensitively because Windows environments do. */
export function stripControlPlaneEnv(env: Record<string, string | undefined>): void {
  for (const key of Object.keys(env)) {
    const name = key.toUpperCase();
    if (name.startsWith(CONTROL_PLANE_ENV_PREFIX) || (CONTROL_PLANE_ENV as readonly string[]).includes(name)) delete env[key];
  }
}

export function stripWorkspaceCredentialEnv(env: Record<string, string | undefined>): void {
  stripCredentialEnv(env, WORKSPACE_CREDENTIAL_ENV);
  stripControlPlaneEnv(env);
}

/** Provider keys, whatever their spelling: for a process that may hold none of them (a configured MCP server). */
export function stripProviderCredentialEnv(env: Record<string, string | undefined>): void {
  stripCredentialEnv(env, PROVIDER_CREDENTIAL_ENV);
}

/** Deletes every spelling of the named secrets: a copied Windows environment keeps a variable's own casing
 * (`openai_api_key`), which an exact-name delete misses and the child still reads. A name in `keep` survives
 * only in exactly that spelling. */
export function stripCredentialEnv(env: Record<string, string | undefined>, names: readonly string[], keep: ReadonlySet<string> = new Set()): void {
  const secret = new Set(names.map((name) => name.toUpperCase()));
  for (const key of Object.keys(env)) if (secret.has(key.toUpperCase()) && !keep.has(key)) delete env[key];
}

const DESKTOP_STORE_KEY_ENV: ReadonlySet<string> = new Set(["MISTRAL_API_KEY", "CEREBRAS_API_KEY", "OPENAI_COMPAT_API_KEY", "FR_OPENAI_API_KEY", "FR_OPENROUTER_API_KEY"]);

/** A key an operator set on the server. Security: under the desktop app these variables hold workspace keys from its
 * encrypted store, which reach only the instances the workspace routes, never one with a URL of its own. */
export function operatorEnvKey(name: string, env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env.FR_DESKTOP_PARENT === "1" && DESKTOP_STORE_KEY_ENV.has(name) ? undefined : env[name];
}

/** A connection inherits the workspace OPENAI_COMPAT_MODEL and _PROVIDER only at the workspace server's address (or none): another server can't serve them. */
export function onWorkspaceServer(url: unknown, workspaceUrl: string | undefined): boolean {
  const bare = (value: string) => value.trim().replace(/\/+$/u, "");
  return typeof url !== "string" || !url.trim() || bare(url) === bare(workspaceUrl || "https://openrouter.ai/api/v1");
}

/** Env a provider CLI may read as its billing identity; a foreign key must never move a subscription CLI onto API billing. */
export const PROVIDER_CREDENTIAL_ENV = [
  "CLINE_API_KEY",
  "ANTHROPIC_API_KEY",
  "FACTORY_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_API_KEY",
  "KIMI_API_KEY",
  "MOONSHOT_API_KEY",
  "MINIMAX_API_KEY",
  "OPENAI_API_KEY",
  "OPENCODE_API_KEY",
  "XAI_API_KEY",
  "MISTRAL_API_KEY",
  "CEREBRAS_API_KEY",
  "GROQ_API_KEY",
  "GREENFERENCE_API_KEY",
  "MODELGO_API_KEY",
  "META_API_KEY",
  "DEEPSEEK_API_KEY",
  "CURSOR_API_KEY",
  "CURSOR_AUTH_TOKEN",
  "QODER_PERSONAL_ACCESS_TOKEN",
] as const;

/** Provider keys OpenCode reads from its environment (with ANTHROPIC_API_KEY set it lists Anthropic's models). */
export const OPENCODE_PROVIDER_ENV = [
  "CLINE_API_KEY",
  "ANTHROPIC_API_KEY",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_API_KEY",
  "KIMI_API_KEY",
  "MOONSHOT_API_KEY",
  "MINIMAX_API_KEY",
  "GROQ_API_KEY",
  "DEEPSEEK_API_KEY",
] as const;
