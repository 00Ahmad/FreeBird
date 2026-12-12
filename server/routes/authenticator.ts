// GET /api/authenticator: live 2FA codes, the "ask me first" setting and waiting requests. PUT /api/authenticator/settings
// {askBeforeCode}. POST /api/authenticator/approvals/<id> {approve}. Admin scope, and the codes are in the loopback-read guard
// (request-auth), so a bot's shell never reaches them.
import { liveCodes, type AuthenticatorAccount, type CodeApprovals } from "../authenticator.ts";
import { PASS, type RouteHandler } from "./pass.ts";

const BASE = "/api/authenticator";

export function createAuthenticatorRoutes(deps: { accounts(): AuthenticatorAccount[]; approvals: CodeApprovals }): RouteHandler {
  return async ({ req, res, path, method, json, readBody }) => {
    if (path !== BASE && !path.startsWith(`${BASE}/`)) return PASS;
    res.setHeader("cache-control", "no-store");
    if (path === BASE && method === "GET") {
      return json(res, 200, { now: Date.now(), askBeforeCode: deps.approvals.askBeforeCode(), codes: liveCodes(deps.accounts()), approvals: deps.approvals.pending() });
    }
    if (path === `${BASE}/settings` && method === "PUT") {
      const body = await readBody(req, 1024).catch(() => null) as { askBeforeCode?: unknown } | null;
      if (typeof body?.askBeforeCode !== "boolean") return json(res, 400, { error: "askBeforeCode must be true or false" });
      deps.approvals.setAskBeforeCode(body.askBeforeCode);
      return json(res, 200, { askBeforeCode: body.askBeforeCode });
    }
    const match = /^\/api\/authenticator\/approvals\/([0-9a-f-]{36})$/.exec(path);
    if (match && method === "POST") {
      const body = await readBody(req, 1024).catch(() => null) as { approve?: unknown } | null;
      if (typeof body?.approve !== "boolean") return json(res, 400, { error: "approve must be true or false" });
      return deps.approvals.decide(match[1]!, body.approve) ? json(res, 200, { ok: true }) : json(res, 404, { error: "That request has already ended." });
    }
    return PASS;
  };
}
