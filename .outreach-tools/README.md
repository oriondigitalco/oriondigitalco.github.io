# ORION.DIGITAL — Outreach Sending Tool

Sends the Batch 5 outreach emails from `seo-reports/CLIENT-OUTREACH-LEADS.md` via Gmail SMTP.

**No npm dependencies** — uses only Node built-ins (`tls`). Nothing is added to the site's `package.json`.

## Setup (one-time, ~2 minutes)

### 1. Enable 2-Step Verification
App passwords require 2-Step Verification to be ON for the account.

1. Sign in to `connectwithoriondigital@gmail.com` at https://myaccount.google.com/security
2. Turn on **2-Step Verification** (Google may ask you to re-enter the password)

### 2. Create an App Password
1. Go to https://myaccount.google.com/apppasswords
2. Under "App passwords", click **Create app password**
3. Name it `ORION.DIGITAL outreach`
4. Copy the **16-character password** (it looks like `abcd efgh ijkl mnop` — spaces are ignored)

### 3. Send the test email to yourself first
```powershell
cd "C:\Users\Lenovo\Downloads\New Project\orion-digital\.claude\worktrees\great-tesla-b71129"
$env:SMTP_APP_PASSWORD = "your 16 char app password"
node .outreach-tools/send-gmail.mjs --test-to-self
```

If it prints `TEST SEND OK`, the SMTP path works and no real prospect was contacted.

## Sending for real

```powershell
$env:SMTP_APP_PASSWORD = "your 16 char app password"

# Preview first - sends nothing
node .outreach-tools/send-gmail.mjs --dry-run

# Send one specific prospect
node .outreach-tools/send-gmail.mjs --send --only 40

# Send the first 10 of the queue
node .outreach-tools/send-gmail.mjs --send --limit 10

# Send everything remaining
node .outreach-tools/send-gmail.mjs --send
```

## Safety behaviour

- **Prospects 1–39 are hard-blocked.** Only Batch 5 (numbers 40–60) can ever be sent, so nobody already contacted in batches 1–4 receives a duplicate.
- A send log at `seo-reports/outreach-send-log.json` records every attempt, so a re-run never re-sends to the same address.
- Sends are paced **45 seconds apart** to stay well under Gmail's rate limits and avoid spam flags.
- If the **first** send fails it stops immediately rather than looping on bad credentials.
- `--dry-run` is the default behaviour — nothing is sent unless `--send` is passed explicitly.

## Current queue

21 prospects, numbers **40–60**:

| # | Business | Email |
| :-- | :--- | :--- |
| 40 | CleanGreat (UK) | hello@cleangreat.co.uk |
| 41 | Kidd's Clean (UK) | enquiries@kiddsclean.co.uk |
| 42 | Step Three Construction (UK) | sarah@step3construction.co.uk |
| 43 | Bristol Plumbing & Heating (UK) | info@bristol-plumbing.com |
| 44 | Kōwhai Cleaning (NZ) | ryan@kowhaicleaning.co.nz |
| 45 | Rise Residential (NZ) | ben@riseresidential.co.nz |
| 46 | House Cleaners Wellington (NZ) | info@housecleanerswellington.co.nz |
| 47 | Adelaide Property Renovations (AU) | build@aproperty.net.au |
| 48 | Enter Constructions (AU) | nick@enterconstructions.com.au |
| 49 | Gold Coast Cleans (AU) | info@goldcoastcleans.com.au |
| 50 | MENE Real Estate (Dubai) | contact@menerealestate.com |
| 51 | Realty Force Real Estate Brokers (Dubai) | admin@realty-force.com |
| 52 | Teilmann Properties (Dubai) | info@teilmann.ae |
| 53 | Rady Interior (Dubai) | info@radyinterior.ae |
| 54 | JAR Tech Interiors (Dubai) | info@jartech.ae |
| 55 | Roots Reno (Dubai) | info@rootsreno.com |
| 56 | Alama Realty (Riyadh) | info@aalama.com |
| 57 | YOF Contracting Group (Riyadh) | info@yof.sa |
| 58 | MMT Cleaning Services (Oman) | info@mmt-om.com |
| 59 | Gracia Projects LLC (Oman) | business@graciaoman.com |
| 60 | Workingment (client backlink) | admin@workingment.com |

Note: prospect **61 (DataWithDeepankar)** has no public email — it is an Instagram DM script, not part of the SMTP queue. See `seo-reports/CLIENT-OUTREACH-LEADS.md`.

## If you'd rather use the Gmail plugin

This tool exists because the Gmail plugin is not connected. If you connect it in **Plugins Manager → Gmail**, the same emails can be sent from there instead — the copy in `CLIENT-OUTREACH-LEADS.md` is plain text and ready to paste.
