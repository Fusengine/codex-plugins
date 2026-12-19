---
name: evidence-residue
description: Where captures and downloads go, how they are listed, and how exactly that list is moved to the Trash once the user validates the result
when-to-use: When taking a capture or downloading a file as proof, and when the user validates or rejects a result
---

# Evidence and Residue

Verified: 2026-12-12 | Refresh: 90d | Sources: rule of this plugin, no external source

Captures prove a result, so they stay until the user has judged it. After that they are clutter, and often hold personal data, so they go.

## While working

- One folder per request: `marketing/evidence/<request>/`, for example `marketing/evidence/2026-12-meta-audit/`.
- Everything temporary goes there: captures of ads, posts and platform screens, downloaded pages, intermediate files.
- Add each item to `residue.md` in that folder **when it is created**, one exact path per line. An item missing from the list will not be cleaned up.
- A capture never shows a token, an upload address or another person's private message. Crop or retake it.

```text
# residue.md
marketing/evidence/2026-12-meta-audit/campaigns-screen.png
marketing/evidence/2026-12-meta-audit/insights.json
```

## Not residue

Reports, audits, `accounts.md`, campaign files, anything in `marketing/imports/`, and every file the user made or asked for. These stay.

## After the user validates

Validation is explicit: the user accepts the result. Moving on to another subject is not validation.

1. Read `residue.md` and check each path: it exists and is inside `marketing/evidence/<request>/`. Leave anything else alone and mention it.
2. Move those paths, one by one, to the system Trash (`~/.Trash` on macOS). If a file of the same name is already there, rename the moved one; never overwrite. No `rm`, no glob, no path built by a command.
3. Where no Trash is available, show the list and ask.
4. Move `residue.md` last. If files that were not listed remain, leave the folder and name them.
5. Show the listing of `marketing/evidence/` as proof.

If the user rejects the result, keep everything: the captures show what went wrong.

## In the final report

A "Residue" line with the exact paths and their state: waiting for validation, moved to the Trash, or none.
