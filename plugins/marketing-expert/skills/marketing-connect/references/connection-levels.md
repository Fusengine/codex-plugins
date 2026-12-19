---
name: connection-levels
description: Which Treg permission level each job needs on each platform, what each level really allows, and where a level is wider than its name
when-to-use: When the user connects an account or changes its level, and when a call is refused for a missing permission
---

# Connection Levels

Verified: 2026-12-12 | Refresh: 30d | Sources: https://github.com/superdesigndev/treg (`src/treg/oauth_providers.py`, `src/treg/catalog/*.yaml`), https://developers.facebook.com/documentation/development/permissions, https://developers.google.com/youtube/data/reference/rest/v3/comments/insert

The level is chosen on treg.to when the user connects an account. It is the strongest limit on what an agent can do, because the platform enforces it. Treg preselects the **broadest** level. Since a request is enough for the agent to act, the level should match what the user wants done, and no more.

## Levels per platform

| Platform | Levels | Note |
|---|---|---|
| YouTube | read, post, manage | |
| Facebook Pages | read, post, manage | One connection acts on one Page, chosen at connection |
| Instagram Login | read, post, manage | Professional account, no Facebook Page needed |
| Instagram, "Facebook Page tools" | page-tools, page-messages | Both can publish; there is no read level here |
| TikTok | read, draft, post | draft leaves the video in the creator's TikTok inbox, to finish by hand; discarded after 24 hours |
| LinkedIn | write only | Posts as the member |
| Meta Ads | read, manage | |
| Google Ads | manage only | Google has no read-only scope for ads |
| Google Analytics | read only | Reports; settings are changed by the user |
| Google Tag Manager | read, write, manage | read is enough for an audit; write prepares changes; manage publishes them on the live site |
| Postiz | write only | Acts on the whole Postiz workspace |

While Meta's review of Treg's Instagram Login app is incomplete, Treg offers the Facebook Page method instead. What is offered today depends on treg.to: read it on the connection screen.

## Level needed per job

| Job | YouTube | Facebook | Instagram | TikTok | LinkedIn |
|---|---|---|---|---|---|
| Own posts and counters | read | read; comment and reaction counts: manage | read | read | not available |
| Publish text or photo | - | post | post | not available | write |
| Publish video | post | **manage** | post | post (or draft) | write |
| Read comments | read | unverified which level is enough | **manage** | not available | not available |
| Reply to comments | **manage** | **manage** | **manage** | not available | not available |
| Private messages | not available | no send tool in the catalog files read | manage | not available | not available |

Meta Ads: `read` for audits; `manage` for changes made through Treg. Changes through Meta's own server use that server's sign-in instead ([official-ads-mcp.md](official-ads-mcp.md)).

On Instagram, Page tools cover publishing and comments; messages need page-messages.

## Where "read" is wider than its name

- **Facebook Pages and Meta Ads**: the read level includes `business_management`, which Meta describes as read and write access to the Business Manager API.
- **Meta Ads**: `ads_read` also lets an app send server events.

A user who wants this gap closed can add the Treg team policy of [supervised mode](supervised-mode.md).

## Changing a level

Platforms do not widen a permission already granted: the user connects the account again on treg.to with the new level. Then make one free read, and update `marketing/accounts.md`. A refusal naming a missing scope or permission means the level is too low; do not look for another route, say which level the job needs.
