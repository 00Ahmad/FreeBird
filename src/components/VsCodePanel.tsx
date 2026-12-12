import { useEffect, useState } from "react";
import { Code2, Loader2, X } from "lucide-react";

import { openExternalLink } from "@/lib/app-links";
import { t } from "@/lib/i18n";
import { cloneRepo, editorUrl, loadVsCode, startVsCode, stopVsCode, type VsCodeStatusView } from "@/lib/vscode";

/** VS Code inside the app: starts the editor on this computer, clones a GitHub repository into it, and shows it full size. */
export function VsCodePanel() {
  const [status, setStatus] = useState<VsCodeStatusView | null>(null);
  const [repo, setRepo] = useState("");
  const [busy, setBusy] = useState<"start" | "clone" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => { void loadVsCode().then(setStatus).catch(() => {}); }, []);

  const launch = async (folder?: string) => {
    setBusy("start");
    setError(null);
    try {
      const next = await startVsCode();
      setStatus(next);
      if (next.running && next.port) setOpen(editorUrl(next.port, folder));
      else setError(next.error ?? t("vscode.failed"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    setBusy(null);
  };
  const clone = async () => {
    setBusy("clone");
    setError(null);
    const result = await cloneRepo(repo);
    setBusy(null);
    if (result.ok) void launch(result.folder); else setError(result.error);
  };

  return (
    <section className="mt-6 flex flex-col gap-3" data-settings-block="vscode">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-medium"><Code2 className="size-4" />{t("vscode.title")}</h3>
        <p className="text-xs text-ink-secondary">{t("vscode.hint")}</p>
      </div>
      {status && !status.installed && <p className="text-xs text-amber-600">{t("vscode.notInstalled")}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy !== null || status?.installed === false} onClick={() => void launch()}
          className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-sm text-white hover:brightness-110 disabled:opacity-50">
          {busy === "start" && <Loader2 className="size-3.5 animate-spin" />}{status?.running ? t("vscode.show") : t("vscode.open")}
        </button>
        {status?.running && <button type="button" onClick={() => void stopVsCode().then(setStatus)} className="rounded-md border px-3 py-1.5 text-sm">{t("vscode.stop")}</button>}
      </div>
      <div className="flex items-center gap-2">
        <input value={repo} onChange={(event) => setRepo(event.target.value)} placeholder={t("vscode.repoPlaceholder")}
          className="min-w-0 flex-1 rounded-md border border-hairline/60 bg-inset px-3 py-1.5 text-sm" />
        <button type="button" disabled={busy !== null || !repo.trim() || status?.installed === false} onClick={() => void clone()}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm disabled:opacity-50">
          {busy === "clone" && <Loader2 className="size-3.5 animate-spin" />}{t("vscode.clone")}
        </button>
      </div>
      {busy === "start" && <p className="text-xs text-ink-secondary">{t("vscode.starting")}</p>}
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
      {open && (
        <div className="fixed inset-4 z-[70] flex flex-col overflow-hidden rounded-lg border bg-card text-ink shadow-2xl" role="dialog" aria-label={t("vscode.title")}>
          <div className="flex items-center gap-2 border-b px-3 py-1.5 text-sm">
            <span className="flex-1">{t("vscode.title")}</span>
            <button type="button" onClick={() => void openExternalLink(open)} className="rounded-md border px-2 py-0.5 text-xs">{t("vscode.inBrowser")}</button>
            <button type="button" aria-label={t("vscode.close")} onClick={() => setOpen(null)} className="rounded-md p-1 hover:bg-raised-hover"><X className="size-4" /></button>
          </div>
          <iframe title={t("vscode.title")} src={open} className="min-h-0 flex-1 border-0" allow="clipboard-read; clipboard-write" />
        </div>
      )}
    </section>
  );
}
