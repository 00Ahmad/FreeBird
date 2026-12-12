import { useSyncExternalStore } from "react";

export type ToolsOverlay = "library" | "vscode" | "keychain";

let current: ToolsOverlay | null = null;
const listeners = new Set<() => void>();

/** Which full-size tools panel (Library, VS Code, Keychain) is open from the left rail, if any. */
export function showToolsOverlay(next: ToolsOverlay | null): void {
  if (current === next) return;
  current = next;
  for (const listener of listeners) listener();
}

export function useToolsOverlay(): ToolsOverlay | null {
  return useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => current, () => null);
}
