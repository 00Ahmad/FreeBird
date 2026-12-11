// A shell exporting FR_* / FREERAVEN_* leaks them into every child and import-time env snapshot.

const AMBIENT_PREFIXES = ["FR_", "FREERAVEN_"] as const;

export function isAmbientFrKey(key: string): boolean {
  return AMBIENT_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function stripFrEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const clean: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) {
    if (!isAmbientFrKey(key)) clean[key] = value;
  }
  return clean;
}

export function childEnv(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  return { ...stripFrEnv(process.env), ...overrides };
}
