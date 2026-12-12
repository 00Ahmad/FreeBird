# Libraries, keychain, authenticator and VS Code

## MCP library
`shared/mcp-library.ts` holds about 70 MCP servers in 11 categories. Library button in Apps > MCP servers: pick one and it
fills the Add box with its `claude mcp add ...` line (keys it needs become blanks to fill). Some third-party endpoints are
unverified; the Add flow's connection test is the check.

## CLI library
`shared/cli-library.ts` lists about 65 command-line tools. `GET /api/cli-library` says which are installed here and their
version; `POST /api/cli-library/install` installs a catalog tool through winget/brew/apt/npm/pip/cargo, only after the person
confirms in the panel. Package ids are validated and never built into shell text.

## Browser
The in-app browser (`electron/browser-pane-main.mjs`) already existed: one tab view per bot profile, driven by the bots' browser tools.

## Keychain
Saved logins (Settings > Saved logins) are the keychain. Agents use them through `fill_login`: the app types the password and
any 2FA code into the page itself. The model never reads a password or code.

## Authenticator
Saved logins with a 2FA key show live codes (Settings > Saved logins > Authenticator) with a countdown and copy button.
"Ask me before an agent uses a 2FA code" (off by default) makes `fill_login` wait for Approve or Deny: 60 seconds, then
denied. Approvals are on the desktop for now; the phone version is in `docs/TODO-mobile-approvals.md`.
Limitation: only logins that already have a password can hold a 2FA key; there are no authenticator-only entries yet.

## VS Code
Apps > MCP servers > VS Code runs the official `code serve-web` on a loopback port (VS Code must be installed; the CLI
library can install it) and shows it full size. Paste a `https://github.com/owner/repo` link to clone it to
`~/FreeRaven/code/owner-repo` using the git credentials already on this computer, then open it.
