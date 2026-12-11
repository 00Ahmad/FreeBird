import { TOOL_BRIDGE_ENV } from "./agents-bridge.ts";
import { TOOL_LIMIT_ENV } from "../tool-count-limit.ts";
import { TOOL_SCHEMA_PROFILE_ENV } from "../tool-schema-profile.ts";
import { DEFER_TOOLS_ENV } from "./agents-claude-defer.ts";

/** The settings the harness gives the agents MCP server, and the only ones a request may carry over HTTP. */
export const AGENTS_MCP_ENV = ["FR_BOT_ID", "FR_THREAD_ID", "FR_EXTERNAL_RUNTIME", "FR_CHIEF_OF_STAFF",
  "FR_SKILL_AUTHORING_ENABLED", "FR_SKILL_BURGER", "FR_MEMORY_ENABLED", "FR_SHARED_COMPUTERS_ENABLED", "FR_CLOUD_HOME", "FR_VOICE_NOTES", "FR_SPEECH",
  "FR_X_RESEARCH", "FR_RESEARCH", "FR_TEAM_PEOPLE", "FR_TEAM_BOARD", "FR_FREERAVEN", "FR_COMPUTER_SELECTION", "FR_ROOM", "FR_IMAGE_GENERATION", "FR_VIDEO_GENERATION", "FR_MEETINGS", "FR_APP_HOSTING", "FR_TOOLS_OFF", "FR_LOCAL_VM", "FR_TEAMMATE_SKILLS", TOOL_BRIDGE_ENV, TOOL_LIMIT_ENV,
  // The engine's schema profile: the URL form carries it as the stdio proxy's environment does.
  TOOL_SCHEMA_PROFILE_ENV,
  // Claude's deferred catalog: the URL form carries it as the stdio proxy's environment does.
  DEFER_TOOLS_ENV] as const;
