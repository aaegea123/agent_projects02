# Daily Email Triage Routine

A Claude Code **Routine** that runs every morning at 6am, unattended, against the
Gmail account `onlineandres1988@gmail.com`. It:

1. Moves the last 24h of **Spam** and **Promotions** to Trash (recoverable for 30
   days — nothing is permanently deleted).
2. Reads the last 24h of inbox mail, picks out the **noteworthy** items.
3. Stages **one Gmail draft** to `andres_ae88@hotmail.com` containing a summary of
   the noteworthy mail plus a record of everything it trashed.

The routine prompt itself lives in
[`daily-email-triage.prompt.md`](./daily-email-triage.prompt.md).

## Why a draft and not a sent email?

The Gmail connector exposes read, search, label, and **create-draft** tools — but
**no "send"** tool. So the routine can fully and unattended trash junk, but the
summary is left as a **draft** in Drafts for you to open and send/forward. This is
the one manual step; everything else is hands-off.

## One-time setup

You create the routine once; after that it runs on its own. Two ways:

### Option A — Web UI (recommended)
1. Go to https://claude.ai/code/routines and click **New routine**.
2. **Name**: e.g. `Daily email triage`.
3. **Prompt**: paste the block between the `PROMPT START` / `PROMPT END` markers
   in [`daily-email-triage.prompt.md`](./daily-email-triage.prompt.md).
4. **Repositories**: add this repo (only needed so the routine has a home; the work
   is all in Gmail). It will start from the default branch.
5. **Trigger**: choose **Schedule → Daily**, set the time to **6:00 AM** in your
   local timezone (times are entered in your local zone and converted
   automatically). Note: runs may start a few minutes late due to stagger.
6. **Connectors**: make sure **Gmail** is included. Remove connectors you don't
   need so the run can only touch Gmail.
7. Click **Create**. Use **Run now** to test it once before trusting the 6am
   schedule.

### Option B — CLI
From a normal (non-web) Claude Code terminal session logged in with your
claude.ai subscription:

```
/schedule daily at 6am — run the prompt in routines/daily-email-triage.prompt.md
```

`/schedule` walks through the same fields (repo, connectors, schedule). Use
`/schedule list`, `/schedule update`, and `/schedule run` to manage it.
Note: `/schedule` is hidden inside web sessions — use the web UI there instead.

## Safety notes

- **Trash is recoverable** for 30 days; the draft lists everything trashed so you
  can restore anything caught by mistake.
- The routine is scoped to **Spam + Promotions** only and explicitly avoids
  Primary/Social/Updates/Forums/Purchases, starred mail, and anything it flagged
  as noteworthy.
- There's a **200-thread/run cap** on trashing as a backstop against runaway
  deletion.
- Routine runs appear in your session list — open any run to see exactly what it
  did. A "green" run only means it executed, not that everything succeeded, so
  spot-check the first few mornings.

## Tuning later

- **More aggressive / less aggressive spam**: edit step 1 queries in the prompt
  (e.g. drop `category:promotions` to only clear the Spam folder).
- **Different summary recipient**: change the `to:` address in step 3.
- **Better "noteworthy" judgment**: the criteria live in step 2 of the prompt —
  add your own senders/keywords to always-flag or always-ignore.
