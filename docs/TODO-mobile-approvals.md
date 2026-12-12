# TODO: approve secret use from the mobile app

**Status: not built. Do this when the FreeRaven mobile app exists.**

Today, when an agent wants a login, an API key or a 2FA (authenticator) code from the keychain, the approval prompt
appears on the desktop app only. Once the mobile app ships:

1. Send the approval request as a push to the paired phone: who asked (bot name), what for (site or secret name), and
   Approve / Deny, with a short expiry (60 seconds).
2. Require approval on the phone for every **authenticator code** and for any secret marked "ask me first".
   Deny by default if the phone does not answer in time.
3. Keep the rule that the model never sees the secret: the app uses it on the agent's behalf (types it into the page,
   passes it to the tool) and only reports success or failure.
4. Log each approval (bot, secret name, time, decision) with no secret values.

Related code: the vault in `server/bot-logins.ts`, `server/login-fill.ts`, and the phone push design in
`docs/phone-push.md` and `docs/ios-companion.md`.
