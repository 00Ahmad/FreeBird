import { useEffect } from "react";
import { X } from "lucide-react";

import { t } from "@/lib/i18n";
import { showToolsOverlay, useToolsOverlay } from "@/lib/tools-overlay";
import { AuthenticatorPanel } from "./AuthenticatorPanel";
import { McpServersPanel } from "./McpServersPanel";
import { VaultSettings } from "./VaultSettings";
import { VsCodePanel } from "./VsCodePanel";

/** The left rail's Library, VS Code and Keychain icons open one of these full-size panels. */
export function ToolsOverlayHost() {
  const open = useToolsOverlay();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") showToolsOverlay(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  const title = t(open === "library" ? "tools.library" : open === "vscode" ? "tools.vscode" : "tools.keychain");
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]" role="dialog" aria-label={title}
      onMouseDown={(event) => { if (event.target === event.currentTarget) showToolsOverlay(null); }}>
      <div className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-ink/10 bg-card text-ink shadow-2xl">
        <div className="flex items-center gap-2 border-b px-4 py-2.5">
          <h2 className="flex-1 text-sm font-medium">{title}</h2>
          <button type="button" aria-label={t("tools.close")} onClick={() => showToolsOverlay(null)} className="rounded-md p-1 hover:bg-raised-hover"><X className="size-4" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {open === "library" && <McpServersPanel embedded />}
          {open === "vscode" && <VsCodePanel />}
          {open === "keychain" && <div className="flex flex-col gap-6"><VaultSettings /><AuthenticatorPanel /></div>}
        </div>
      </div>
    </div>
  );
}
