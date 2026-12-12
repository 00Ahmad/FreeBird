// VS Code in the app: runs the official `code serve-web` on a loopback port (it needs VS Code installed here) and clones
// GitHub repositories into a workspaces folder. Everything runs on this computer, and the page it serves is loopback only.
import { execFile, spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createServer as createHttpServer, request as httpRequest, type Server } from "node:http";
import { connect, createServer } from "node:net";
import { join } from "node:path";
import { homedir } from "node:os";

export const GITHUB_REPO = /^https:\/\/github\.com\/([A-Za-z0-9._-]{1,100})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/;

export interface VsCodeStatus { installed: boolean; running: boolean; starting: boolean; port?: number; error?: string }

/** The folder name for a GitHub clone URL, or null when the URL is not a plain github.com repository. */
export function repoFolderName(url: string): string | null {
  const match = GITHUB_REPO.exec(url.trim());
  if (!match) return null;
  const name = `${match[1]}-${match[2]}`;
  return name.startsWith(".") || name.includes("..") ? null : name;
}

export const workspacesDir = (): string => join(homedir(), "FreeRaven", "code");

const WIN = process.platform === "win32";

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => (port ? resolve(port) : reject(new Error("No free port."))));
    });
  });
}

/** Drops the frame-ancestors directive from a Content-Security-Policy value, whether it follows ";" or the ", " VS Code's server emits. */
export function stripFrameAncestors(csp: string): string {
  return csp.replace(/\s*[;,]?\s*frame-ancestors\b[^;,]*/gi, "").replace(/[;,]\s*$/, "");
}

/** VS Code's server refuses to be framed by another origin (X-Frame-Options and CSP frame-ancestors). This loopback-only proxy passes
 * everything through, WebSockets included, except those two headers, so the app can show the editor inside its own panel. */
export function frameProxy(targetPort: number, listenPort: number): Promise<Server> {
  const server = createHttpServer((req, res) => {
    const headers = { ...req.headers };
    delete headers.origin;
    const upstream = httpRequest({ host: "127.0.0.1", port: targetPort, method: req.method, path: req.url, headers }, (reply) => {
      const out = { ...reply.headers };
      delete out["x-frame-options"];
      const csp = out["content-security-policy"];
      if (csp) out["content-security-policy"] = ([] as string[]).concat(csp).map((value) => stripFrameAncestors(value)).filter((value) => value.trim() !== "");
      res.writeHead(reply.statusCode ?? 502, out);
      reply.pipe(res);
    });
    upstream.once("error", () => { if (!res.headersSent) res.writeHead(502); res.end(); });
    req.pipe(upstream);
  });
  server.on("upgrade", (req, socket, head) => {
    const upstream = connect(targetPort, "127.0.0.1", () => {
      const lines = [`${req.method} ${req.url} HTTP/1.1`];
      for (let i = 0; i < req.rawHeaders.length; i += 2) {
        const name = req.rawHeaders[i];
        if (name.toLowerCase() === "origin") continue;
        lines.push(`${name}: ${req.rawHeaders[i + 1]}`);
      }
      upstream.write(`${lines.join("\r\n")}\r\n\r\n`);
      if (head.length) upstream.write(head);
      socket.pipe(upstream).pipe(socket);
    });
    upstream.once("error", () => socket.destroy());
    socket.once("error", () => upstream.destroy());
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(listenPort, "127.0.0.1", () => resolve(server));
  });
}

/** Editors that ship a `code` command of their own but have no `serve-web`, so they must never be picked for it. */
const NOT_VS_CODE = /cursor|windsurf|codium|trae|kiro|antigravity/i;

function knownCodeCommands(): string[] {
  if (process.platform === "win32") {
    const local = process.env.LOCALAPPDATA ?? "";
    return [join(local, "Programs", "Microsoft VS Code", "bin", "code.cmd"), join(process.env.ProgramFiles ?? "C:\\Program Files", "Microsoft VS Code", "bin", "code.cmd")];
  }
  if (process.platform === "darwin") return ["/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code", join(homedir(), "Applications", "Visual Studio Code.app", "Contents", "Resources", "app", "bin", "code")];
  return ["/usr/bin/code", "/usr/local/bin/code", "/snap/bin/code"];
}

function pathCodeCommands(): Promise<string[]> {
  return new Promise((resolve) => {
    execFile(WIN ? "where" : "which", WIN ? ["code"] : ["-a", "code"], { timeout: 8000, windowsHide: true }, (error, stdout) => resolve(error ? [] : String(stdout).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)));
  });
}

/** The real VS Code's `code` command, or null. `code` on the PATH is often another editor (Cursor, for one), which has no serve-web. */
export async function findCodeCommand(): Promise<string | null> {
  for (const candidate of knownCodeCommands()) if (existsSync(candidate)) return candidate;
  for (const candidate of await pathCodeCommands()) if (!NOT_VS_CODE.test(candidate)) return candidate;
  return null;
}

export async function vscodeInstalled(): Promise<boolean> {
  return (await findCodeCommand()) !== null;
}

export class VsCodeHost {
  private child: ChildProcess | null = null;
  private port: number | null = null;
  private proxy: Server | null = null;
  private starting = false;
  private error: string | undefined;

  async status(): Promise<VsCodeStatus> {
    return { installed: await vscodeInstalled(), running: this.port !== null && this.child !== null, starting: this.starting, ...(this.port ? { port: this.port } : {}), ...(this.error ? { error: this.error } : {}) };
  }

  async start(): Promise<VsCodeStatus> {
    if (this.child && this.port) return this.status();
    const codeCommand = await findCodeCommand();
    if (!codeCommand) {
      this.error = "VS Code is not installed. Install it from the CLI library, then try again.";
      return this.status();
    }
    this.starting = true;
    this.error = undefined;
    const port = await freePort();
    // The only values in this command line are the located VS Code command, fixed flags and a number, so running it through the shell (needed for code.cmd) is safe.
    const child = spawn(`"${codeCommand}" serve-web --host 127.0.0.1 --port ${port} --without-connection-token --accept-server-license-terms`, { shell: true, windowsHide: true, stdio: "ignore" });
    this.child = child;
    child.once("exit", () => { if (this.child === child) { this.child = null; this.port = null; this.proxy?.close(); this.proxy = null; this.starting = false; } });
    child.once("error", (cause) => { this.error = cause.message; });
    const ready = await waitForPort(port, 120_000, () => this.child === child);
    this.starting = false;
    if (!ready) {
      this.stop();
      this.error = "VS Code did not start. The first start downloads its web server, so check the connection and try again.";
      return this.status();
    }
    try {
      const shown = await freePort();
      this.proxy = await frameProxy(port, shown);
      this.port = shown;
    } catch {
      this.stop();
      this.error = "VS Code started but could not be opened inside the app.";
    }
    return this.status();
  }

  stop(): void {
    const child = this.child;
    this.child = null;
    this.port = null;
    this.proxy?.close();
    this.proxy?.closeAllConnections();
    this.proxy = null;
    if (!child?.pid) return;
    if (WIN) execFile("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true }, () => {});
    else child.kill("SIGTERM");
  }

  /** Clones a github.com repository into the workspaces folder (existing clone: reused). Returns the folder. */
  async clone(url: string): Promise<{ ok: true; folder: string } | { ok: false; error: string }> {
    const name = repoFolderName(url);
    if (!name) return { ok: false, error: "Use a plain https://github.com/owner/repo link." };
    const root = workspacesDir();
    mkdirSync(root, { recursive: true });
    const folder = join(root, name);
    if (existsSync(join(folder, ".git"))) return { ok: true, folder };
    return new Promise((resolve) => {
      execFile("git", ["clone", "--", url.trim(), folder], { timeout: 600_000, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }, (error, _out, stderr) => {
        if (error) resolve({ ok: false, error: (String(stderr).trim() || error.message).slice(0, 400) });
        else resolve({ ok: true, folder });
      });
    });
  }
}

function waitForPort(port: number, timeoutMs: number, alive: () => boolean): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const attempt = async () => {
      if (!alive()) return resolve(false);
      try {
        const answer = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(2000) });
        if (answer.status < 500) return resolve(true);
      } catch { /* not up yet */ }
      if (Date.now() > deadline) return resolve(false);
      setTimeout(attempt, 1000);
    };
    void attempt();
  });
}
