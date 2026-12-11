import net from "node:net";

/** First port tried for an office's server: clear of the desktop's own three (desktop-ports.mjs). */
export const OFFICE_PORT_FROM = 19_000;

/**
 * The servers of offices the window has moved away from. Each keeps running on its own port with its folder's lease held, so
 * its bots go on with their work; the window shows one office at a time (main.mjs `switchLocalEnvironmentTo`).
 * A parked server that exits by itself drops out and gives its lease back.
 * @param {{ log?(line: string): void }} [deps]
 */
export function createParkedServers({ log = () => {} } = {}) {
  /** @type {Map<string, { proc: any, port: number, lease: any }>} */
  const parked = new Map();
  const give = (lease) => { try { lease?.release?.(); } catch (error) { log(`parked server: lease release failed (${error?.message ?? error})`); } };
  return {
    has: (dir) => parked.has(dir),
    dirs: () => [...parked.keys()],
    /** Each parked server and the port it answers on. */
    entries: () => [...parked].map(([dir, entry]) => ({ dir, port: entry.port })),
    /** Every port a parked server holds, and the one above it (its webhooks). */
    ports: () => new Set([...parked.values()].flatMap((entry) => [entry.port, entry.port + 1])),
    park(dir, { proc, port, lease }) {
      parked.set(dir, { proc, port, lease });
      log(`parked server: ${dir} keeps running on port ${port}`);
      proc.once("exit", () => {
        if (parked.get(dir)?.proc !== proc) return;
        parked.delete(dir);
        give(lease);
        log(`parked server: ${dir} exited by itself`);
      });
    },
    /** The parked entry for `dir`, removed from the list: the caller owns the server again. */
    take(dir) {
      const entry = parked.get(dir) ?? null;
      parked.delete(dir);
      return entry;
    },
    /** True once the server for `dir` is stopped (or none was parked), its lease given back. */
    async stop(dir, stopProc) {
      const entry = parked.get(dir);
      if (!entry) return true;
      const stopped = await stopProc(entry.proc);
      if (!stopped) { log(`parked server: ${dir} did not stop`); return false; }
      if (parked.get(dir) === entry) parked.delete(dir);
      give(entry.lease);
      return true;
    },
    async stopAll(stopProc) {
      const results = await Promise.all(this.dirs().map((dir) => this.stop(dir, stopProc)));
      return results.every(Boolean);
    },
  };
}

const listensOn = (port) => new Promise((resolve) => {
  const server = net.createServer();
  server.once("error", () => resolve(false));
  server.listen(port, "127.0.0.1", () => server.close(() => resolve(true)));
});

/** A port for an office's server: not one a parked server holds, and free here along with the one above it. */
export async function freeOfficePort({ taken = new Set(), from = OFFICE_PORT_FROM, probe = listensOn, limit = 500 } = {}) {
  for (let port = from; port < from + limit * 2; port += 2) {
    if (taken.has(port) || taken.has(port + 1)) continue;
    if ((await probe(port)) && (await probe(port + 1))) return port;
  }
  throw new Error("no free port for another office");
}
