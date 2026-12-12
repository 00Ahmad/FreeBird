// The authenticator: live 2FA codes for the person's own screen, and the "ask me first" gate before a bot's saved code is typed.
// Security: a code leaves this module only toward the person's own Authenticator page. A bot gets "typed" or "not approved", never a code.
// The approval channel is the desktop app today. TODO (docs/TODO-mobile-approvals.md): send it to the paired phone once the mobile app exists.
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { totpCode, type TotpKey } from "./totp.ts";

export interface AuthenticatorAccount {
  id: string;
  site: string;
  username: string;
  totp: TotpKey;
}

export interface AuthenticatorCode {
  id: string;
  site: string;
  username: string;
  code: string;
  digits: number;
  period: number;
  secondsLeft: number;
}

/** Codes for every saved login that has a 2FA key. */
export function liveCodes(accounts: readonly AuthenticatorAccount[], nowMs: number = Date.now()): AuthenticatorCode[] {
  const out: AuthenticatorCode[] = [];
  for (const account of accounts) {
    try {
      const period = account.totp.period;
      out.push({
        id: account.id, site: account.site, username: account.username, code: totpCode(account.totp, nowMs),
        digits: account.totp.digits, period, secondsLeft: Math.max(1, Math.ceil((period * 1000 - (nowMs % (period * 1000))) / 1000)),
      });
    } catch { /* a key that no longer decodes shows no code */ }
  }
  return out.sort((a, b) => a.site.localeCompare(b.site) || a.username.localeCompare(b.username));
}

export interface PendingApproval {
  id: string;
  site: string;
  botId?: string;
  askedAt: number;
  expiresAt: number;
}

export const APPROVAL_WAIT_MS = 60_000;

interface Waiting extends PendingApproval { settle(approved: boolean): void }

export class CodeApprovals {
  private readonly waiting = new Map<string, Waiting>();
  private readonly options: {
    settingsFile: string;
    now?: () => number;
    wait?: number;
    /** Tells the app a request appeared or went away. */
    changed?: () => void;
  };

  constructor(options: CodeApprovals["options"]) { this.options = options; }

  private now(): number { return this.options.now?.() ?? Date.now(); }

  askBeforeCode(): boolean {
    try {
      if (!existsSync(this.options.settingsFile)) return false;
      return JSON.parse(readFileSync(this.options.settingsFile, "utf8"))?.askBeforeCode === true;
    } catch { return false; }
  }

  setAskBeforeCode(value: boolean): void {
    mkdirSync(dirname(this.options.settingsFile), { recursive: true });
    writeFileSync(this.options.settingsFile, `${JSON.stringify({ askBeforeCode: value })}\n`, { mode: 0o600 });
  }

  /** True at once when the setting is off; otherwise waits for the person's answer, and says no when they do not give one in time. */
  request(ask: { site: string; botId?: string }): Promise<boolean> {
    if (!this.askBeforeCode()) return Promise.resolve(true);
    const id = randomUUID();
    const wait = this.options.wait ?? APPROVAL_WAIT_MS;
    return new Promise<boolean>((resolve) => {
      const entry: Waiting = {
        id, site: ask.site, ...(ask.botId ? { botId: ask.botId } : {}), askedAt: this.now(), expiresAt: this.now() + wait,
        settle: (approved) => { clearTimeout(timer); this.waiting.delete(id); this.options.changed?.(); resolve(approved); },
      };
      const timer = setTimeout(() => entry.settle(false), wait);
      timer.unref?.();
      this.waiting.set(id, entry);
      this.options.changed?.();
    });
  }

  pending(): PendingApproval[] {
    return [...this.waiting.values()].map(({ settle: _settle, ...rest }) => rest);
  }

  decide(id: string, approved: boolean): boolean {
    const entry = this.waiting.get(id);
    if (!entry) return false;
    entry.settle(approved);
    return true;
  }
}

export const approvalSettingsFile = (dataDir: string): string => join(dataDir, "authenticator.json");
