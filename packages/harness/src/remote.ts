import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";

import { fail, parse } from "./http";
import type { Services } from "./services";

/**
 * Opt-in remote access (MROG_REMOTE=1). Each phone or FreeRaven instance pairs once with a short-lived code and gets
 * its own revocable token. Only a hash of the token is stored. Original to FreeBird.
 */

const PAIRING_TTL_MS = 5 * 60_000;
const MAX_FAILED_CLAIMS = 10;
const FAILED_WINDOW_MS = 60_000;
const LAST_SEEN_SAVE_MS = 60_000;

export interface PairedDevice {
  id: string;
  name: string;
  tokenHash: string;
  createdAt: string;
  lastSeenAt: string | null;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function isLoopbackAddress(address: string | undefined): boolean {
  if (!address) return false;
  const a = address.replace(/^::ffff:/, "");
  return a === "127.0.0.1" || a === "::1";
}

export class PairedDevices {
  private devices: PairedDevice[] = [];
  private pairing: { code: string; expiresAt: number } | null = null;
  /** Failed claims per caller address, so one noisy device on the network cannot lock everyone else out. */
  private failures = new Map<string, number[]>();
  private lastSaved = 0;

  constructor(
    private readonly file: string | null,
    private readonly now: () => number = Date.now,
  ) {
    if (file && existsSync(file)) {
      try {
        const parsed = JSON.parse(readFileSync(file, "utf8")) as PairedDevice[];
        if (Array.isArray(parsed)) this.devices = parsed;
      } catch {
        this.devices = [];
      }
    }
  }

  private save(): void {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.devices, null, 2), { mode: 0o600 });
    renameSync(tmp, this.file);
  }

  list(): Omit<PairedDevice, "tokenHash">[] {
    return this.devices.map(({ tokenHash: _hash, ...rest }) => rest);
  }

  startPairing(): { code: string; expiresAt: string } {
    const code = String(randomBytes(4).readUInt32BE() % 1_000_000).padStart(6, "0");
    this.pairing = { code, expiresAt: this.now() + PAIRING_TTL_MS };
    return { code, expiresAt: new Date(this.pairing.expiresAt).toISOString() };
  }

  /** Spends the code (single use) and returns the new device and its token, or null. */
  claim(code: string, name: string, from = "local"): { device: Omit<PairedDevice, "tokenHash">; token: string } | null {
    const t = this.now();
    if (this.tooManyFailures(from)) return null;
    const p = this.pairing;
    const ok =
      !!p && p.expiresAt > t && p.code.length === code.length &&
      timingSafeEqual(Buffer.from(p.code), Buffer.from(code));
    if (!ok) {
      this.failures.set(from, [...this.recent(from), t]);
      return null;
    }
    this.pairing = null;
    const token = randomBytes(32).toString("hex");
    const device: PairedDevice = {
      id: `dev_${randomUUID()}`,
      name,
      tokenHash: sha256(token),
      createdAt: new Date(t).toISOString(),
      lastSeenAt: null,
    };
    this.devices.push(device);
    this.save();
    const { tokenHash: _hash, ...pub } = device;
    return { device: pub, token };
  }

  private recent(from: string): number[] {
    const t = this.now();
    const kept = (this.failures.get(from) ?? []).filter((at) => t - at < FAILED_WINDOW_MS);
    if (kept.length) this.failures.set(from, kept);
    else this.failures.delete(from);
    return kept;
  }

  tooManyFailures(from = "local"): boolean {
    return this.recent(from).length >= MAX_FAILED_CLAIMS;
  }

  verify(token: string): PairedDevice | null {
    const hash = Buffer.from(sha256(token));
    for (const d of this.devices) {
      const expected = Buffer.from(d.tokenHash);
      if (expected.length === hash.length && timingSafeEqual(expected, hash)) {
        const t = this.now();
        d.lastSeenAt = new Date(t).toISOString();
        // Saved at most once a minute so busy devices don't rewrite the file on every request.
        if (t - this.lastSaved >= LAST_SEEN_SAVE_MS) {
          this.lastSaved = t;
          this.save();
        }
        return d;
      }
    }
    return null;
  }

  revoke(id: string): boolean {
    const before = this.devices.length;
    this.devices = this.devices.filter((d) => d.id !== id);
    if (this.devices.length === before) return false;
    this.save();
    return true;
  }
}

/** Requests that authenticated with a paired-device token (never the master token). */
export const pairedRequests = new WeakSet<object>();

export function bearerOf(request: FastifyRequest): string {
  const h = request.headers.authorization;
  return h?.startsWith("Bearer ") ? h.slice(7) : "";
}

/** Management routes need the master token and a loopback caller; a paired device can never manage devices. */
export function registerRemoteRoutes(app: FastifyInstance, services: Services, devices: PairedDevices): void {
  const { config } = services;
  const masterOnly = (request: FastifyRequest): boolean =>
    isLoopbackAddress(request.ip) && !pairedRequests.has(request);

  app.get("/api/remote/status", async (request) => ({
    enabled: config.remote,
    host: config.host,
    paired: masterOnly(request) ? devices.list().length : undefined,
  }));

  app.post("/api/remote/pairing", async (request, reply) => {
    if (!config.remote) return fail(reply, 404, "remote_off", "Remote mode is off (set MROG_REMOTE=1).");
    if (!masterOnly(request)) return fail(reply, 403, "local_only", "Start pairing from this computer.");
    return devices.startPairing();
  });

  app.get("/api/remote/devices", async (request, reply) => {
    if (!masterOnly(request)) return fail(reply, 403, "local_only", "Manage devices from this computer.");
    return { devices: devices.list() };
  });

  app.delete<{ Params: { id: string } }>("/api/remote/devices/:id", async (request, reply) => {
    if (!masterOnly(request)) return fail(reply, 403, "local_only", "Manage devices from this computer.");
    if (!devices.revoke(request.params.id)) return fail(reply, 404, "not_found", "No such device.");
    return { ok: true };
  });

  // Outside /api, so it carries no bearer token: the one-time code is the credential.
  app.post("/pair/claim", async (request, reply) => {
    if (!config.remote) return fail(reply, 404, "remote_off", "Remote mode is off.");
    const body = parse(
      z.object({ code: z.string().regex(/^\d{6}$/), name: z.string().trim().min(1).max(60) }),
      request.body,
      reply,
    );
    if (!body) return;
    if (devices.tooManyFailures(request.ip)) return fail(reply, 429, "too_many_attempts", "Try again in a minute.");
    const claimed = devices.claim(body.code, body.name, request.ip);
    if (!claimed) return fail(reply, 403, "bad_code", "The code is wrong or has expired.");
    return { deviceId: claimed.device.id, token: claimed.token };
  });
}

/** null for the in-memory test data dir, so tests never touch disk. */
export const devicesFile = (dataDir: string) => (dataDir === ":memory:" ? null : join(dataDir, "remote-devices.json"));
