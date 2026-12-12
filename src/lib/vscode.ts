import { api } from "@/state/store";

export interface VsCodeStatusView { installed: boolean; running: boolean; starting: boolean; port?: number; error?: string }
export type CloneAnswer = { ok: true; folder: string } | { ok: false; error: string };

export const loadVsCode = () => api<VsCodeStatusView>("/api/vscode");
export const startVsCode = () => api<VsCodeStatusView>("/api/vscode/start", { method: "POST", body: "{}" });
export const stopVsCode = () => api<VsCodeStatusView>("/api/vscode/stop", { method: "POST", body: "{}" });
export async function cloneRepo(url: string): Promise<CloneAnswer> {
  try { return await api<CloneAnswer>("/api/vscode/clone", { method: "POST", body: JSON.stringify({ url }) }); }
  catch (cause) { return { ok: false, error: cause instanceof Error ? cause.message : String(cause) }; }
}
/** The address of the editor on this computer, opened on a folder when one is given. */
export const editorUrl = (port: number, folder?: string) => `http://127.0.0.1:${port}/${folder ? `?folder=${encodeURIComponent(folder)}` : ""}`;
