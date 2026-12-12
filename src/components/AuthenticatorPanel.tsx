import { copyText } from "../lib/copy-text";
import { useEffect, useState } from "react";
import { Check, Copy, ShieldCheck, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { decideApproval, loadAuthenticator, setAskBeforeCode, type AuthenticatorState } from "@/lib/authenticator";
import { t } from "@/lib/i18n";
import { listenLiveFrames } from "@/lib/live-events";

/** Polls the authenticator state: every second while `fast` (codes tick), and again whenever the server says it changed. */
export function useAuthenticator(fast: boolean): [AuthenticatorState | null, () => void] {
  const [state, setState] = useState<AuthenticatorState | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => { void loadAuthenticator().then((next) => { if (alive) setState(next); }).catch(() => {}); };
    load();
    const timer = fast ? setInterval(load, 1000) : undefined;
    const stop = listenLiveFrames({ onFrame: (frame) => { if (frame.kind === "authenticator.changed") load(); }, onMissedFrames: load });
    return () => { alive = false; if (timer) clearInterval(timer); stop(); };
  }, [fast, tick]);
  return [state, () => setTick((n) => n + 1)];
}

function ApprovalRow({ id, site, onDone }: { id: string; site: string; onDone(): void }) {
  const answer = (approve: boolean) => { void decideApproval(id, approve).catch(() => {}).finally(onDone); };
  return (
    <div className="flex items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
      <ShieldCheck className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{t("authenticator.approvalAsk", { site })}</span>
      <button type="button" onClick={() => answer(true)} className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-xs text-white"><Check className="size-3" />{t("authenticator.approve")}</button>
      <button type="button" onClick={() => answer(false)} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"><X className="size-3" />{t("authenticator.deny")}</button>
    </div>
  );
}

/** Authenticator: live 2FA codes for saved logins, and the "ask me before an agent uses a code" switch. */
export function AuthenticatorPanel() {
  const [state, reload] = useAuthenticator(true);
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (id: string, code: string) => {
    void copyText(code);
    setCopied(id);
    setTimeout(() => setCopied((now) => (now === id ? null : now)), 1500);
  };
  return (
    <section className="flex flex-col gap-3" data-settings-block="authenticator">
      <div>
        <h3 className="text-sm font-medium">{t("authenticator.title")}</h3>
        <p className="text-xs text-muted-foreground">{t("authenticator.hint")}</p>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={state?.askBeforeCode ?? false}
          onChange={(event) => { void setAskBeforeCode(event.target.checked).finally(reload); }} />
        {t("authenticator.askFirst")}
      </label>
      {(state?.approvals ?? []).map((each) => <ApprovalRow key={each.id} id={each.id} site={each.site} onDone={reload} />)}
      {state && state.codes.length === 0 && <p className="text-xs text-muted-foreground">{t("authenticator.none")}</p>}
      <ul className="flex flex-col gap-1.5">
        {(state?.codes ?? []).map((each) => (
          <li key={each.id} className="flex items-center gap-3 rounded-md border px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm">{each.site}</div>
              <div className="truncate text-xs text-muted-foreground">{each.username}</div>
            </div>
            <code className={cn("font-mono text-lg tabular-nums tracking-wider", each.secondsLeft <= 5 && "text-red-500")}>
              {each.code.length === 6 ? `${each.code.slice(0, 3)} ${each.code.slice(3)}` : each.code}
            </code>
            <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{each.secondsLeft}s</span>
            <button type="button" aria-label={t("authenticator.copy")} onClick={() => copy(each.id, each.code)} className="rounded-md p-1 hover:bg-accent">
              {copied === each.id ? <Check className="size-4" /> : <Copy className="size-4" />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shows a waiting approval anywhere in the app, so it is seen even when the Authenticator is not open. */
export function CodeApprovalPrompt() {
  const [state, reload] = useAuthenticator(false);
  const [, setNow] = useState(0);
  const waiting = state?.approvals ?? [];
  useEffect(() => {
    if (waiting.length === 0) return;
    const timer = setInterval(() => { setNow((n) => n + 1); reload(); }, 3000);
    return () => clearInterval(timer);
  }, [waiting.length, reload]);
  if (waiting.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-96 max-w-[90vw] flex-col gap-2" role="alertdialog">
      {waiting.map((each) => <ApprovalRow key={each.id} id={each.id} site={each.site} onDone={reload} />)}
    </div>
  );
}
