import { describe, expect, it } from "vitest";
import { applyWorkspaceClientState, collectWorkspaceClientState } from "./workspace-backup-client";
import { SEND_KEY_KEY } from "./send-key";

function memory(values: Record<string, string>) {
  const entries = new Map(Object.entries(values));
  return { entries, getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); }, removeItem: (key: string) => { entries.delete(key); } };
}

describe("full-backup browser state", () => {
  it("exports exact app drafts/preferences, never saved webhook credentials or auth/cache keys", () => {
    const storage = memory({ "fr-drafts": "draft", "fr-webhook-credentials": "private URL", "fr-skin": "daylight", "auth-token": "secret", "fr-connected-apps": "cached accounts", "fr-email-gate": "identity", "fr-pending-workspace-restore": "old" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "fr-drafts": "draft", "fr-skin": "daylight" });
  });

  it("replaces only allowlisted keys and clears old drafts absent from the backup", () => {
    const storage = memory({ "fr-drafts": "old", "fr-draft-attachments": "old attachment", "auth-token": "keep", "fr-webhook-credentials": "destination URL" });
    applyWorkspaceClientState({ "fr-drafts": "restored", "fr-show-threads": "false" }, storage);
    expect(Object.fromEntries(storage.entries)).toEqual({ "fr-drafts": "restored", "fr-show-threads": "false", "auth-token": "keep", "fr-webhook-credentials": "destination URL" });
  });

  it("carries the run card visibility choice in a workspace backup", () => {
    const storage = memory({ "fr-show-run-card": "0" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "fr-show-run-card": "0" });
    applyWorkspaceClientState({ "fr-show-run-card": "1" }, storage);
    expect(storage.getItem("fr-show-run-card")).toBe("1");
  });

  it("carries the send key choice in a workspace backup", () => {
    const storage = memory({ [SEND_KEY_KEY]: "mod-enter" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "fr-send-key": "mod-enter" });
    applyWorkspaceClientState({ "fr-send-key": "enter" }, storage);
    expect(storage.getItem(SEND_KEY_KEY)).toBe("enter");
  });

  it("carries the message color choice and leaves older backups opted out", () => {
    const storage = memory({ "fr-color-user-bubbles": "1" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "fr-color-user-bubbles": "1" });
    applyWorkspaceClientState({ "fr-color-user-bubbles": "0" }, storage);
    expect(storage.getItem("fr-color-user-bubbles")).toBe("0");
    applyWorkspaceClientState({}, storage);
    expect(storage.getItem("fr-color-user-bubbles")).toBeNull();
  });

  it("carries the chat width choice and clears it for older backups", () => {
    const storage = memory({ "fr-chat-width": "full" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "fr-chat-width": "full" });
    applyWorkspaceClientState({ "fr-chat-width": "wide" }, storage);
    expect(storage.getItem("fr-chat-width")).toBe("wide");
    applyWorkspaceClientState({}, storage);
    expect(storage.getItem("fr-chat-width")).toBeNull();
  });

  it.each([null, [], { "auth-token": "injected" }, { "fr-webhook-credentials": "source URL" }, { "fr-drafts": 1 }])("rejects invalid client state before clearing anything (%j)", (value) => {
    const storage = memory({ "fr-drafts": "old", "auth-token": "keep" });
    expect(() => applyWorkspaceClientState(value, storage)).toThrow("Invalid backup browser state");
    expect(Object.fromEntries(storage.entries)).toEqual({ "fr-drafts": "old", "auth-token": "keep" });
  });

  it("rolls browser state back if restored values exceed storage quota", () => {
    const storage = memory({ "fr-drafts": "old", "fr-skin": "daylight", "auth-token": "keep" });
    const original = storage.setItem;
    storage.setItem = (key, value) => { if (value === "too large") throw new Error("quota"); original(key, value); };
    expect(() => applyWorkspaceClientState({ "fr-drafts": "too large" }, storage)).toThrow("quota");
    expect(Object.fromEntries(storage.entries)).toEqual({ "fr-drafts": "old", "fr-skin": "daylight", "auth-token": "keep" });
  });
});
