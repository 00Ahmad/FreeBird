import { useMemo, useState } from "react";
import { ExternalLink, Library, Search, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { openExternalLink } from "@/lib/app-links";
import { t } from "@/lib/i18n";
import {
  MCP_LIBRARY_CATEGORIES,
  searchMcpLibrary,
  type McpLibraryCategory,
  type McpLibraryEntry,
} from "../../shared/mcp-library";

/** A browsable catalog of MCP servers. Picking one hands its setup line to the Add box, which fills the form. */
export function McpLibrary({ installed, onPick, onClose }: {
  /** Names of servers already added, so their cards say so. */
  installed: readonly string[];
  onPick: (entry: McpLibraryEntry) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<McpLibraryCategory | "all">("all");
  const results = useMemo(() => searchMcpLibrary(query, category), [query, category]);
  const have = new Set(installed.map((name) => name.toLowerCase()));

  return (
    <div data-mcp-library className="mt-4 rounded-2xl border border-hairline/60 bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[14px] font-medium text-ink"><Library size={16} /> {t("mcpLibrary.title")}</div>
        <button type="button" onClick={onClose} aria-label={t("mcpLibrary.close")} className="rounded-lg p-2 text-ink-secondary hover:bg-raised hover:text-ink"><X size={14} /></button>
      </div>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">{t("mcpLibrary.hint", { count: results.length })}</p>
      <label className="mt-3 flex items-center gap-2 rounded-lg border border-hairline/60 bg-raised px-3 py-2 focus-within:border-accent">
        <Search size={14} className="shrink-0 text-ink-secondary" aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("mcpLibrary.search")} placeholder={t("mcpLibrary.search")}
          className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-secondary" />
      </label>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t("mcpLibrary.categories")}>
        {[{ id: "all" as const, label: t("mcpLibrary.all") }, ...MCP_LIBRARY_CATEGORIES].map((each) => (
          <button key={each.id} type="button" aria-pressed={category === each.id} onClick={() => setCategory(each.id)}
            className={cn("rounded-full px-2.5 py-1 text-[12px]", category === each.id ? "bg-accent text-white" : "bg-raised text-ink-secondary hover:text-ink")}>{each.label}</button>
        ))}
      </div>
      {results.length === 0 ? (
        <p className="mt-4 text-[13px] text-ink-secondary">{t("mcpLibrary.none")}</p>
      ) : (
        <ul className="mt-4 grid max-h-[420px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {results.map((entry) => (
            <li key={entry.id} data-library-entry={entry.id} className="flex flex-col rounded-xl border border-hairline/50 bg-raised/40 p-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] font-medium text-ink">{entry.name}</span>
                <button type="button" onClick={() => openExternalLink(entry.homepage)} aria-label={t("mcpLibrary.about", { name: entry.name })} className="shrink-0 text-ink-secondary hover:text-ink"><ExternalLink size={13} /></button>
              </div>
              <p className="mt-1 flex-1 text-[12px] leading-relaxed text-ink-secondary">{entry.description}</p>
              {entry.needs?.length ? <p className="mt-1 truncate text-[11px] text-ink-secondary">{t("mcpLibrary.needs", { keys: entry.needs.join(", ") })}</p> : null}
              <button type="button" disabled={have.has(entry.id)} onClick={() => onPick(entry)}
                className="mt-2 self-start rounded-lg bg-control/80 px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-raised-hover disabled:opacity-40">
                {have.has(entry.id) ? t("mcpLibrary.added") : t("mcpLibrary.add")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
