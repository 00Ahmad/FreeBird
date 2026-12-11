import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test from "node:test";
import { createParkedServers, freeOfficePort } from "./parked-servers.mjs";

const proc = () => new EventEmitter();
const lease = () => ({ released: 0, release() { this.released++; } });

test("a parked server is kept with its port, and taking it hands it back", () => {
  const parked = createParkedServers();
  const p = proc(), l = lease();
  parked.park("/a", { proc: p, port: 19000, lease: l });
  assert.equal(parked.has("/a"), true);
  assert.deepEqual([...parked.ports()].sort(), [19000, 19001]);
  const entry = parked.take("/a");
  assert.equal(entry.proc, p);
  assert.equal(entry.port, 19000);
  assert.equal(parked.has("/a"), false);
  assert.equal(l.released, 0, "taking it keeps the lease: the caller owns it");
});

test("a parked server that exits by itself drops out and gives its lease back", () => {
  const parked = createParkedServers();
  const p = proc(), l = lease();
  parked.park("/a", { proc: p, port: 19000, lease: l });
  p.emit("exit", 1);
  assert.equal(parked.has("/a"), false);
  assert.equal(l.released, 1);
});

test("a server taken out is not dropped when the old process exits later", () => {
  const parked = createParkedServers();
  const p = proc(), l = lease();
  parked.park("/a", { proc: p, port: 19000, lease: l });
  parked.take("/a");
  p.emit("exit", 0);
  assert.equal(l.released, 0);
});

test("stop gives the lease back only once the server stopped", async () => {
  const parked = createParkedServers();
  const l = lease();
  parked.park("/a", { proc: proc(), port: 19000, lease: l });
  assert.equal(await parked.stop("/a", async () => false), false);
  assert.equal(parked.has("/a"), true);
  assert.equal(l.released, 0);
  assert.equal(await parked.stop("/a", async () => true), true);
  assert.equal(parked.has("/a"), false);
  assert.equal(l.released, 1);
  assert.equal(await parked.stop("/gone", async () => false), true, "nothing parked is nothing to stop");
});

test("stopAll stops every parked server", async () => {
  const parked = createParkedServers();
  const a = lease(), b = lease();
  parked.park("/a", { proc: proc(), port: 19000, lease: a });
  parked.park("/b", { proc: proc(), port: 19002, lease: b });
  assert.equal(await parked.stopAll(async () => true), true);
  assert.deepEqual(parked.dirs(), []);
  assert.equal(a.released + b.released, 2);
});

test("a free port skips the parked ones and any with a busy neighbour", async () => {
  const busy = new Set([19004]);
  const port = await freeOfficePort({ taken: new Set([19000, 19001, 19002, 19003]), probe: async (p) => !busy.has(p) });
  assert.equal(port, 19006);
});

test("no free port is an error, not a guess", async () => {
  await assert.rejects(freeOfficePort({ probe: async () => false, limit: 3 }), /no free port/);
});
