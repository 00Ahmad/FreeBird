// Side-effect import that scrubs ambient FR env before a module snapshots it (scripts/mcp-server.ts reads
// FREERAVEN_URL / FR_PORT at evaluation). Import order is the contract: keep it above the module under test.
import { isAmbientFrKey } from "./fr-env.ts";

for (const key of Object.keys(process.env)) {
  if (isAmbientFrKey(key)) delete process.env[key];
}
