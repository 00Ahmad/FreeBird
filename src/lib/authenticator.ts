import { api } from "@/state/store";

export interface AuthCodeView { id: string; site: string; username: string; code: string; digits: number; period: number; secondsLeft: number }
export interface AuthApprovalView { id: string; site: string; botId?: string; askedAt: number; expiresAt: number }
export interface AuthenticatorState { now: number; askBeforeCode: boolean; codes: AuthCodeView[]; approvals: AuthApprovalView[] }

export const loadAuthenticator = () => api<AuthenticatorState>("/api/authenticator");
export const setAskBeforeCode = (askBeforeCode: boolean) =>
  api<{ askBeforeCode: boolean }>("/api/authenticator/settings", { method: "PUT", body: JSON.stringify({ askBeforeCode }) });
export const decideApproval = (id: string, approve: boolean) =>
  api<{ ok: boolean }>(`/api/authenticator/approvals/${id}`, { method: "POST", body: JSON.stringify({ approve }) });
