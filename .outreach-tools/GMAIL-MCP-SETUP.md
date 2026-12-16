# ORION.DIGITAL — Gmail MCP Connection Setup

**Status (2026-12-17):** Everything is built. Only the final sign-in approval is outstanding.

| Step | Status |
| :--- | :--- |
| Gmail MCP server installed | ✅ `@artymclabin/gmail-mcp` via `npx` (no global install, no site dependency) |
| Registered in app config | ✅ `mcpServers.gmail` in `C:\Users\Lenovo\AppData\Roaming\Claude\claude_desktop_config.json` |
| Google Cloud project | ✅ `round-logic-511905-e1` — "ORION DIGITAL Gmail" |
| Gmail API enabled | ✅ |
| OAuth consent screen | ✅ External audience, app name `ORION.DIGITAL` |
| OAuth client created | ✅ Desktop app — `ORION DIGITAL Gmail MCP` |
| OAuth keys installed | ✅ `C:\Users\Lenovo\.gmail-mcp\gcp-oauth.keys.json` (redirect fixed to `http://localhost:3000/oauth2callback`) |
| **Authorisation** | ⏳ **Waiting on you — sign in and click Allow** |

### The one remaining step

The auth page is open in your default browser. Sign in as **`connectwithoriondigital@gmail.com`** and click **Allow**.

The callback server is listening on `http://localhost:3000/oauth2callback` and will capture the token automatically. Once approved, `C:\Users\Lenovo\.gmail-mcp\credentials.json` appears (with a refresh token, so it will not ask again hourly).

If the browser did not open, run:

```powershell
cd C:\Users\Lenovo
npx @artymclabin/gmail-mcp auth
```

It prints a "Please visit this URL to authenticate" link — open it, sign in as `connectwithoriondigital@gmail.com`, Allow.

### Then restart the app

Fully quit and reopen the Claude desktop app so it loads the new `gmail` MCP server. The tools (`send_email`, `list_emails`, `read_email`, `search_emails`, `create_draft`, `send_draft`, `get_thread`, ...) become available.

---

## After it connects

Batch 5 outreach becomes sendable. The emails are already written in `seo-reports/CLIENT-OUTREACH-LEADS.md` — prospects **40–60** (21 emails). Prospects 1–39 were already contacted and must not be re-sent.

Two sending options:

| Option | How | Notes |
| :--- | :--- | :--- |
| **MCP tools** | `send_email` with subject + body | Read each block from the markdown |
| **SMTP script** | `node .outreach-tools/send-gmail.mjs --send` | Already built and tested; needs a 16-char Google **app password** instead of OAuth |

The MCP route is preferable — it needs no app password and also lets us **read replies** from the inbox, which the SMTP script cannot do.

## Notes

- The **original** upstream repo (`GongRzhe/Gmail-MCP-Server`) is deleted/404. The fork used here is MIT licensed, 261 stars, actively maintained, and on the official MCP Registry.
- Google has retired viewing/downloading client secrets in the console UI. The secret was captured at creation time via the "Download JSON" button, so it never needed to be read back.
- The OAuth consent screen's developer contact is `saqlainkhan364@gmail.com` (the Cloud project's account). That is separate from the sending account `connectwithoriondigital@gmail.com` — authorisation happens as the latter.
- Scopes requested: `gmail.modify` and `gmail.settings.basic`. Use `--scopes=gmail.send,gmail.readonly` for least privilege if you only need sending and reading.

## Alternative: app password only (no MCP)

If you would rather skip OAuth entirely, create a 16-character app password at
https://myaccount.google.com/apppasswords (needs 2-Step Verification on) and use the SMTP script:

```powershell
$env:SMTP_APP_PASSWORD = "abcd efgh ijkl mnop"
node .outreach-tools/send-gmail.mjs --test-to-self
```

That path sends only — it cannot read replies.

