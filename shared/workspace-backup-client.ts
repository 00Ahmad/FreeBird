// Exact app-owned browser state that belongs in an encrypted full backup.
// Never include cookies, authentication tokens, connection caches or unknown keys.
export const WORKSPACE_BACKUP_CLIENT_KEYS = [
  "fr-drafts",
  "fr-draft-attachments",
  "fr-draft-send-ids",
  "fr-draft-channel-modes",
  "fr-skin",
  "fr-show-threads",
  "fr-show-run-card",
  "fr-send-key",
  "fr-color-user-bubbles",
  "fr-chat-width",
  "freeraven.sidebarDensity",
  "freeraven.sidebarToolsLayout",
  "freeraven.sidebarCollapsedSections.v1",
  "freeraven.sidebarSectionOrder.v1",
  "fr-analytics-opt-out",
  "freeraven.remote-voice.v1",
] as const;

export type WorkspaceBackupClientState = Partial<Record<(typeof WORKSPACE_BACKUP_CLIENT_KEYS)[number], string>>;
