---
name: platform-coverage
description: What Treg can and cannot do on each platform, the caps that apply, known dates, and the official route or export when Treg has none
when-to-use: When the user asks whether something is possible on a platform, or when a report must state what could not be measured
---

# Platform Coverage

Verified: 2026-12-12 | Refresh: 30d | Sources: https://github.com/superdesigndev/treg (`src/treg/catalog/`, `src/treg/mcp.py`, `src/treg/infra/upstream/relay.py`), https://developers.google.com/youtube/data/revision_history, https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol, https://developers.google.com/youtube/data/determine_quota_cost, https://developers.google.com/youtube/analytics/channel_reports, https://developers.tiktok.com/docs/en/content-sharing-guidelines, https://developers.facebook.com/documentation/instagram-platform/content-publishing, https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog, https://learn.microsoft.com/en-us/linkedin/marketing/versioning, https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview

The catalog changes. Look up the id with `catalog_search` and its inputs with `catalog_get` before using it; the ids below are starting points. Treg marks its publishing tools as unverified by any automated run: the first real publication on a platform is also its first test, so always read the result back.

## Summary

| Platform | Own figures | Publish | Ads |
|---|---|---|---|
| Facebook Pages | Posts, Page insights | Text, link, photo, video | See Meta Ads |
| Instagram | Profile, posts, insights | Yes, media on a public URL | See Meta Ads |
| Meta Ads | Accounts, campaigns, insights | - | Treg at level manage, or Meta's server |
| TikTok | Profile, videos with counters; no per-video insights | Video; photo posts are withdrawn from the catalog | Not connectable through Treg; TikTok's server |
| YouTube | Lifetime counters and per-video counters; no watch time, no revenue | Title, date, visibility; the video file needs another route (below) | Through Google Ads |
| LinkedIn | None | As the member only, never as a company page | None |
| Google Ads | Accounts, reports by query | - | Daily budget only, or Google's server; access to be tested at the first connection ([official-ads-mcp.md](official-ads-mcp.md), "Google Ads") |
| Google Analytics | Reports, real time, list of fields (`google-analytics.report`, `.realtime`, `.metadata`) | - | - |
| Google Tag Manager | Tags and live version (`google-tag-manager.tags`, `.live-version`), marked as unverified by Treg | A version of the container, live on the site: only on an explicit request | - |

Analytics and Tag Manager are used by [marketing-tracking](../../marketing-tracking/SKILL.md).

## Alone, or with the user

Treg's MCP tool returns the body of the platform's answer, not its headers. Two platforms put something essential there: YouTube the address where the file must be sent, LinkedIn the number of the post. Read in Treg's source, not observed on a real account.

| To publish on | The agent alone | What it needs from the user |
|---|---|---|
| YouTube | Everything, with a Treg token in the environment, or with a connected Postiz account and the video on a public address; otherwise title, description, date and visibility | Without either: the video dropped in YouTube Studio, as private |
| LinkedIn | The post on the member's profile | A look at the post and its link; company page by hand |
| Instagram | Post, reel, story, carousel. The "made with AI" label exists at Meta (`is_ai_generated`) but not yet in Treg's catalog: to be tried | The file on a public address, or a Treg token so that the agent hosts it; the label in the app if the call refuses it |
| Facebook Page | Text, link, photo, video, scheduling | Same for the file; AI and partnership labels in the app |
| TikTok | Video and its labels | Making it public in the app if Treg's app is not audited |

Steps for each: [marketing-organic-social](../../marketing-organic-social/SKILL.md).

## Caps and dates

| Platform | Limit |
|---|---|
| TikTok | An app that TikTok has not audited can only post privately (`SELF_ONLY`), for 5 users per 24 hours, and only to accounts set to private. Whether Treg's app is audited is **unverified**: read the options returned by `tiktok.tiktok.creator.info`, then the real visibility |
| TikTok | Around 15 direct posts a day per creator, all apps together; the exact cap varies |
| YouTube | 100 uploads a day per Google project. The project is Treg's, so other users count too. Treg's catalog still quotes an older cost |
| YouTube | Since 2026-11-02 uploads from unverified projects are no longer forced to private, and a missing visibility means **public**. Treg's catalog still says private: read the result back |
| Instagram | Meta's page gives both 100 and 50 published posts per 24 hours. Read the real allowance with `instagram.x.user-content-publishing-limit` |
| LinkedIn | Treg's catalog documents the version header `202601`, which LinkedIn retires on 2027-01-15. Use a supported version in the call's headers; the latest was `202611` |
| Meta | Treg calls version v25.0. For the Marketing API, Meta lists it as available until 2027-02-23 |

Anything that fails with a version error is a connector to update, not a permission to widen.

## When Treg has no route

| Need | Route | What it takes |
|---|---|---|
| YouTube watch time, revenue | YouTube Analytics API, or an export | Own Google project and consent; revenue needs a channel in the Partner Program |
| LinkedIn company page posts and statistics, member post statistics | LinkedIn Community Management API, or an export | Access granted by LinkedIn |
| LinkedIn ads | An export, or the Advertising API | Access granted by LinkedIn; limits unverified |
| TikTok per-video insights | An export | Made by the user in TikTok |
| Scheduling on several networks | Postiz, connected to Treg | A Postiz account; networks and limits depend on its plan, unverified here |

The export is the usual answer: the user makes it in the platform's own interface and drops the file in `marketing/imports/`. What each interface can export was not checked here. State in every report what came from an export, its date, and what could not be measured.

## Reading back a LinkedIn post

No catalogued tool reads the member's posts. LinkedIn returns the post's identifier in a response header, which the tool does not pass on: report "accepted by LinkedIn, not read back" and let the user look.

## Public data

Other people's profiles, posts and ads come from third-party scrapers, billed per call. Say "third-party data" next to those figures. The platforms' terms restrict scraping, so use these tools only when the request needs them, and not to build contact lists from profiles.
