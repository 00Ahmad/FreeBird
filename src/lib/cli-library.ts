import type { CliManager } from "../../shared/cli-library";
import { api } from "@/state/store";

export interface CliStatusView { id: string; installed: boolean; version?: string }
export interface CliLibraryState { tools: number; managers: CliManager[]; statuses: CliStatusView[] }
export type CliInstallAnswer = { ok: true; manager: CliManager; output: string; status: CliStatusView } | { ok: false; error: string; output?: string };

export function loadCliLibrary(refresh = false): Promise<CliLibraryState> {
  return api<CliLibraryState>(`/api/cli-library${refresh ? "?refresh=1" : ""}`);
}

export async function installCliTool(id: string, manager?: CliManager): Promise<CliInstallAnswer> {
  try {
    return await api<CliInstallAnswer>("/api/cli-library/install", { method: "POST", body: JSON.stringify({ id, manager }) });
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause.message : String(cause) };
  }
}
