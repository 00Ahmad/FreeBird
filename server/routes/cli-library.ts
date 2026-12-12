// GET /api/cli-library: the catalog with what is installed here. POST /api/cli-library/install {id, manager?}: installs one
// catalog tool. Admin scope (request-auth's default), so a bot's shell never reaches either.
import { CLI_LIBRARY } from "../../shared/cli-library.ts";
import { availableManagers, detectClis, installCli } from "../cli-library.ts";
import { PASS, type RouteHandler } from "./pass.ts";

export const CLI_LIBRARY_PATH = "/api/cli-library";
export const CLI_LIBRARY_INSTALL_PATH = "/api/cli-library/install";

export const cliLibraryRoutes: RouteHandler = async ({ req, res, path, method, url, json, readBody }) => {
  if (path === CLI_LIBRARY_PATH && method === "GET") {
    res.setHeader("cache-control", "no-store");
    const [statuses, managers] = await Promise.all([detectClis(url.searchParams.get("refresh") === "1"), availableManagers()]);
    return json(res, 200, { tools: CLI_LIBRARY.length, managers, statuses });
  }
  if (path === CLI_LIBRARY_INSTALL_PATH && method === "POST") {
    const body = await readBody(req, 4096).catch(() => null) as { id?: unknown; manager?: unknown } | null;
    if (!body || typeof body.id !== "string") return json(res, 400, { error: "Say which tool to install." });
    const result = await installCli(body.id, typeof body.manager === "string" ? body.manager : undefined);
    return json(res, result.ok ? 200 : 422, result);
  }
  return PASS;
};
