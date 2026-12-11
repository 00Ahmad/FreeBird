// What crosses from the launching shell into a fixture server: only what a
// test scripted on purpose. A real OpenAI key must never reach a fixture that
// could send it to OpenAI.
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { verificationServerEnvironment } from "./control-fr.ts";

const childEnv = (parentEnv: NodeJS.ProcessEnv) => verificationServerEnvironment(parentEnv, join(tmpdir(), "fr-fixture-env"), 9100);

describe("a fixture driven from a real browser", () => {
  it("trusts this machine's browsers as `pnpm dev` does, unless the caller tests the sign-in", () => {
    expect(childEnv({}).FR_DEV_TRUST_LOCAL_BROWSER).toBe("1");
    expect(childEnv({ FR_DEV_TRUST_LOCAL_BROWSER: "0" })).not.toHaveProperty("FR_DEV_TRUST_LOCAL_BROWSER");
  });

  it("boots on the bundled model list, never the one published on main", () => {
    expect(childEnv({}).FR_DISABLE_MODEL_MANIFEST_FETCH).toBe("1");
    expect(childEnv({ FR_DISABLE_MODEL_MANIFEST_FETCH: "0" }).FR_DISABLE_MODEL_MANIFEST_FETCH).toBe("1");
  });

  it("checks every narrowed save of bots.json against the whole serialization", () => {
    expect(childEnv({}).FR_BOTS_SAVE_CHECK).toBe("1");
  });
});

describe("the fixture's fake engine knobs", () => {
  it("lets the Claude fake's knobs and the Codex fake's background-call knobs cross, and nothing else", () => {
    const env = childEnv({
      FAKE_CLAUDE_TEXT_ROUTES: "/tmp/routes.json", FAKE_CODEX_TEXT_ROUTES: "/tmp/codex-routes.json", FAKE_CODEX_TEXT_LOG: "/tmp/codex.jsonl",
      FAKE_CODEX_MODE: "approval", FAKE_CODEX_DUMP: "/tmp/codex-dump.json", SOME_SECRET: "x",
    });
    expect(env).toMatchObject({ FAKE_CLAUDE_TEXT_ROUTES: "/tmp/routes.json", FAKE_CODEX_TEXT_ROUTES: "/tmp/codex-routes.json", FAKE_CODEX_TEXT_LOG: "/tmp/codex.jsonl" });
    for (const key of ["FAKE_CODEX_MODE", "FAKE_CODEX_DUMP", "SOME_SECRET"]) expect(env, key).not.toHaveProperty(key);
  });

  it("lets every fake's scripted stream cross, for a reply that arrives in pieces", () => {
    const env = childEnv({ FAKE_STREAM_SCRIPT: "/tmp/script.json", FAKE_STREAM_CADENCE: "3:90", FAKE_ACP_DUMP: "/tmp/acp.json" });
    expect(env).toMatchObject({ FAKE_STREAM_SCRIPT: "/tmp/script.json", FAKE_STREAM_CADENCE: "3:90" });
    expect(env).not.toHaveProperty("FAKE_ACP_DUMP");
  });
});

describe("the fixture's connected-apps service", () => {
  it("is a loopback one only, with or without a token", () => {
    expect(childEnv({ FR_COMPOSIO_BROKER_URL: "http://127.0.0.1:4010" })).toMatchObject({ FR_COMPOSIO_BROKER_URL: "http://127.0.0.1:4010" });
    expect(childEnv({ FR_COMPOSIO_BROKER_URL: "http://127.0.0.1:4010" })).not.toHaveProperty("FR_COMPOSIO_BROKER_TOKEN");
    expect(childEnv({ FR_COMPOSIO_BROKER_URL: "http://127.0.0.1:4010", FR_COMPOSIO_BROKER_TOKEN: "t" }).FR_COMPOSIO_BROKER_TOKEN).toBe("t");
    expect(childEnv({ FR_COMPOSIO_BROKER_URL: "https://broker.example", FR_COMPOSIO_BROKER_TOKEN: "t" })).not.toHaveProperty("FR_COMPOSIO_BROKER_URL");
  });
});

describe("the fixture's Netlify stand-in", () => {
  it("lets only a loopback stand-in's API address cross, so a fixture never lists or deletes on Netlify", () => {
    expect(childEnv({ FR_NETLIFY_API_URL: " http://127.0.0.1:4010/api/v1 " }).FR_NETLIFY_API_URL).toBe("http://127.0.0.1:4010/api/v1");
    for (const url of ["https://api.netlify.com/api/v1", "http://localhost:4010/api/v1", "http://127.0.0.1:4010", "http://127.0.0.1:4010/api/v1@evil.test", "http://192.0.2.1:4010/api/v1", ""]) {
      expect(childEnv({ FR_NETLIFY_API_URL: url }), url).not.toHaveProperty("FR_NETLIFY_API_URL");
    }
  });
});

describe("the fixture's Live call environment", () => {
  it("passes a loopback fake GPT-Live and its key through", () => {
    expect(childEnv({ FR_OPENAI_LIVE_URL: " http://127.0.0.1:4100 ", FR_OPENAI_LIVE_KEY: "sk-fake" }))
      .toMatchObject({ FR_OPENAI_LIVE_URL: "http://127.0.0.1:4100", FR_OPENAI_LIVE_KEY: "sk-fake" });
    const noKey = childEnv({ FR_OPENAI_LIVE_URL: "http://127.0.0.1:4100" });
    expect(noKey.FR_OPENAI_LIVE_URL).toBe("http://127.0.0.1:4100");
    expect(noKey).not.toHaveProperty("FR_OPENAI_LIVE_KEY");
  });

  it("drops any other Live URL, and never lets the key cross without the fake", () => {
    for (const url of ["https://api.openai.com", "http://localhost:4100", "http://127.0.0.1:4100/v1", "http://192.0.2.1:4100", "http://127.0.0.1", ""]) {
      const env = childEnv({ FR_OPENAI_LIVE_URL: url, FR_OPENAI_LIVE_KEY: "sk-real" });
      expect(env, url).not.toHaveProperty("FR_OPENAI_LIVE_URL");
      expect(env, url).not.toHaveProperty("FR_OPENAI_LIVE_KEY");
    }
    expect(childEnv({ FR_OPENAI_LIVE_KEY: "sk-real" })).not.toHaveProperty("FR_OPENAI_LIVE_KEY");
  });
});

describe("the fixture's included app hosting relay", () => {
  it("passes a loopback stand-in and its token through together, and neither for any other address", () => {
    expect(childEnv({ FR_CLOUD_HOSTING_URL: " http://127.0.0.1:4400/api/cloud/services/hosting/v1 ", FR_CLOUD_HOSTING_TOKEN: "fr_host_fixture" }))
      .toMatchObject({ FR_CLOUD_HOSTING_URL: "http://127.0.0.1:4400/api/cloud/services/hosting/v1", FR_CLOUD_HOSTING_TOKEN: "fr_host_fixture" });
    for (const url of ["https://cloud.freeraven.com/api/cloud/services/hosting/v1", "http://localhost:4400/api/cloud/services/hosting/v1", "http://192.0.2.1:4400", "http://127.0.0.1:4400/../x?y", ""]) {
      const env = childEnv({ FR_CLOUD_HOSTING_URL: url, FR_CLOUD_HOSTING_TOKEN: "fr_host_real" });
      expect(env, url).not.toHaveProperty("FR_CLOUD_HOSTING_URL");
      expect(env, url).not.toHaveProperty("FR_CLOUD_HOSTING_TOKEN");
    }
    expect(childEnv({ FR_CLOUD_HOSTING_URL: "http://127.0.0.1:4400/api/cloud/services/hosting/v1" })).not.toHaveProperty("FR_CLOUD_HOSTING_URL");
  });
});

describe("the fixture's X research relay", () => {
  it("passes a loopback relay stub and its token through, the token only with the stub", () => {
    expect(childEnv({ FR_CLOUD_X_URL: " http://127.0.0.1:4200/api/cloud/services/x ", FR_CLOUD_X_TOKEN: "fr_x_fixture" }))
      .toMatchObject({ FR_CLOUD_X_URL: "http://127.0.0.1:4200/api/cloud/services/x", FR_CLOUD_X_TOKEN: "fr_x_fixture" });
    for (const url of ["https://cloud.freeraven.com/api/cloud/services/x", "http://localhost:4200/api/cloud/services/x", "http://192.0.2.1:4200", "http://127.0.0.1:4200/../x?y", ""]) {
      const env = childEnv({ FR_CLOUD_X_URL: url, FR_CLOUD_X_TOKEN: "fr_x_real" });
      expect(env, url).not.toHaveProperty("FR_CLOUD_X_URL");
      expect(env, url).not.toHaveProperty("FR_CLOUD_X_TOKEN");
    }
    expect(childEnv({ FR_TREG_URL: " http://127.0.0.1:4300 " })).toMatchObject({ FR_TREG_URL: "http://127.0.0.1:4300" });
    for (const url of ["https://treg.to", "http://localhost:4300", "http://127.0.0.1:4300/x", ""]) expect(childEnv({ FR_TREG_URL: url }), url).not.toHaveProperty("FR_TREG_URL");
  });
});

describe("the fixture's @devs reports", () => {
  it("go to a loopback fake endpoint, else to a closed port: never to the FreeRaven team", () => {
    const closed = "http://127.0.0.1:9/api/bug-reports";
    expect(childEnv({ FR_BUG_REPORT_URL: " http://127.0.0.1:4400/api/bug-reports " }).FR_BUG_REPORT_URL).toBe("http://127.0.0.1:4400/api/bug-reports");
    for (const url of ["https://cloud.freeraven.com/api/bug-reports", "http://localhost:4400/api/bug-reports", "http://192.0.2.1:4400/x", "http://127.0.0.1:4400/../x?y", ""]) {
      expect(childEnv({ FR_BUG_REPORT_URL: url }).FR_BUG_REPORT_URL, url).toBe(closed);
    }
    expect(childEnv({}).FR_BUG_REPORT_URL).toBe(closed);
  });
});
