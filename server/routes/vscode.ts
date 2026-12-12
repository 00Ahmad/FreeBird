// GET /api/vscode: status. POST /api/vscode/start|stop. POST /api/vscode/clone {url}: clones a GitHub repo and answers the
// folder to open. Admin scope (request-auth's default).
import { VsCodeHost } from "../vscode.ts";
import { PASS, type RouteHandler } from "./pass.ts";

export function createVsCodeRoutes(host: VsCodeHost): RouteHandler {
  return async ({ req, res, path, method, json, readBody }) => {
    if (!path.startsWith("/api/vscode")) return PASS;
    res.setHeader("cache-control", "no-store");
    if (path === "/api/vscode" && method === "GET") return json(res, 200, await host.status());
    if (path === "/api/vscode/start" && method === "POST") return json(res, 200, await host.start());
    if (path === "/api/vscode/stop" && method === "POST") { host.stop(); return json(res, 200, await host.status()); }
    if (path === "/api/vscode/clone" && method === "POST") {
      const body = await readBody(req, 2048).catch(() => null) as { url?: unknown } | null;
      if (!body || typeof body.url !== "string") return json(res, 400, { error: "Give a GitHub link." });
      const result = await host.clone(body.url);
      return json(res, result.ok ? 200 : 422, result);
    }
    return PASS;
  };
}

const sharedHost = new VsCodeHost();
process.once("exit", () => sharedHost.stop());
export const vscodeRoutes: RouteHandler = createVsCodeRoutes(sharedHost);
