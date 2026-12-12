import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, Search, Terminal } from "lucide-react";

import { cn } from "@/lib/cn";
import { openExternalLink } from "@/lib/app-links";
import { installCliTool, loadCliLibrary, type CliLibraryState } from "@/lib/cli-library";
import { t } from "@/lib/i18n";
import { CLI_CATEGORIES, searchCliLibrary, type CliCategory, type CliManager } from "../../shared/cli-library";

/** The CLI library: command-line tools bots use, which are on this computer, and a confirmed install for the rest. */
export function CliLibrary() {
  const [state, setState] = useState<CliLibraryState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CliCategory | "all">("all");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [installing, setInstalling] = useState<string | null>(null);
  const [message, setMessage] = useState<{ id: string; ok: boolean; text: string } | null>(null);

  const refresh = async (force = false) => {
    setLoading(true);
    setError(null);
    try { setState(await loadCliLibrary(force)); } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    setLoading(false);
  };
  useEffect(() => { void refresh(); }, []);

  const statusOf = useMemo(() => new Map((state?.statuses ?? []).map((each) => [each.id, each])), [state]);
  const results = useMemo(() => searchCliLibrary(query, category), [query, category]);
  const installedCount = state ? state.statuses.filter((each) => each.installed).length : 0;

  const install = async (id: string, manager: CliManager) => {
    setConfirming(null);
    setInstalling(id);
    setMessage(null);
    const answer = await installCliTool(id, manager);
    setInstalling(null);
    if (answer.ok) {
      setState((current) => current && { ...current, statuses: current.statuses.map((each) => each.id === id ? answer.status : each) });
      setMessage({ id, ok: true, text: t("cliLibrary.installed", { manager: answer.manager }) });
    } else {
      setMessage({ id, ok: false, text: answer.error });
    }
  };

  return (
    <section data-cli-library className="mt-8 rounded-2xl border border-hairline/60 bg-card p-4 sm:p-5" aria-labelledby="cli-library-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id="cli-library-title" className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Terminal size={16} /> {t("cliLibrary.title")}</h3>
          <p className="mt-1 max-w-[610px] text-[13px] leading-relaxed text-ink-secondary">{t("cliLibrary.subtitle")}</p>
        </div>
        <button type="button" onClick={() => void refresh(true)} disabled={loading} aria-label={t("cliLibrary.refresh")} className="rounded-lg p-2 text-ink-secondary hover:bg-raised hover:text-ink disabled:opacity-40">
          <RefreshCw size={15} className={cn(loading && "animate-spin")} />
        </button>
      </div>
      {error && <div role="alert" className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-[12px] text-danger">{error}</div>}
      {state && <p className="mt-2 text-[12px] text-ink-secondary">{t("cliLibrary.summary", { installed: installedCount, total: state.tools, managers: state.managers.join(", ") || "-" })}</p>}
      <label className="mt-3 flex items-center gap-2 rounded-lg border border-hairline/60 bg-raised px-3 py-2 focus-within:border-accent">
        <Search size={14} className="shrink-0 text-ink-secondary" aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("cliLibrary.search")} placeholder={t("cliLibrary.search")}
          className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-secondary" />
      </label>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t("mcpLibrary.categories")}>
        {[{ id: "all" as const, label: t("mcpLibrary.all") }, ...CLI_CATEGORIES].map((each) => (
          <button key={each.id} type="button" aria-pressed={category === each.id} onClick={() => setCategory(each.id)}
            className={cn("rounded-full px-2.5 py-1 text-[12px]", category === each.id ? "bg-accent text-white" : "bg-raised text-ink-secondary hover:text-ink")}>{each.label}</button>
        ))}
      </div>
      {loading && !state ? (
        <div className="flex items-center justify-center gap-2 py-10 text-[13px] text-ink-secondary"><Loader2 size={14} className="animate-spin" /> {t("cliLibrary.looking")}</div>
      ) : (
        <ul className="mt-4 grid max-h-[460px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {results.map((entry) => {
            const status = statusOf.get(entry.id);
            const manager = state?.managers.find((each) => entry.install[each]);
            return (
              <li key={entry.id} data-cli-entry={entry.id} className="flex flex-col rounded-xl border border-hairline/50 bg-raised/40 p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink">{entry.name}</span>
                  <button type="button" onClick={() => openExternalLink(entry.homepage)} aria-label={t("mcpLibrary.about", { name: entry.name })} className="shrink-0 text-ink-secondary hover:text-ink"><ExternalLink size={13} /></button>
                </div>
                <p className="mt-1 flex-1 text-[12px] leading-relaxed text-ink-secondary">{entry.description}</p>
                {status?.installed ? (
                  <p className="mt-2 flex items-center gap-1.5 truncate text-[12px] text-success"><CheckCircle2 size={13} className="shrink-0" /> <span className="truncate">{status.version ?? t("cliLibrary.onThisComputer")}</span></p>
                ) : installing === entry.id ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[12px] text-ink-secondary"><Loader2 size={13} className="animate-spin" /> {t("cliLibrary.installing")}</p>
                ) : confirming === entry.id && manager ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => void install(entry.id, manager)} className="rounded-lg bg-accent px-3 py-1.5 text-[12px] font-medium text-white hover:brightness-110">{t("cliLibrary.confirm", { manager })}</button>
                    <button type="button" onClick={() => setConfirming(null)} className="rounded-lg px-2 py-1.5 text-[12px] text-ink-secondary hover:text-ink">{t("cliLibrary.cancel")}</button>
                  </div>
                ) : manager ? (
                  <button type="button" onClick={() => setConfirming(entry.id)} className="mt-2 self-start rounded-lg bg-control/80 px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-raised-hover">{t("cliLibrary.install")}</button>
                ) : (
                  <button type="button" onClick={() => openExternalLink(entry.homepage)} className="mt-2 self-start rounded-lg px-3 py-1.5 text-[12px] text-ink-secondary hover:text-ink">{t("cliLibrary.manual")}</button>
                )}
                {message?.id === entry.id && <p role="status" className={cn("mt-2 text-[12px]", message.ok ? "text-success" : "text-danger")}>{message.text}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
