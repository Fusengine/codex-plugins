# marketing-expert

Expert **digital marketing** on Meta (Facebook, Instagram), TikTok, YouTube, LinkedIn and Google Ads: strategy, research, creative, campaigns, publishing, community, tracking, measurement, email, landing pages and compliance. Accounts are connected through [Treg](https://treg.to), with each user's own Treg account.

## What autonomy means here

**Your request is the go.** With connections that have a write level, the agent can publish, reply and spend on your request **without asking you for a second confirmation**. "Publish this video on TikTok and YouTube" publishes it. "Raise the budget to 50 EUR a day until the 31st" changes it. You get a report afterwards: account, content, amount, result, and how to undo it. The same record is kept in `marketing/actions.md`.

| Enforced outside the agent | Conduct the agent follows, not enforced |
|---|---|
| The permission level you grant to each account on treg.to | It does only what the request covers |
| Each platform's own caps and reviews | For money, it needs an account, an amount and a period, and asks if one is missing |
| The prepaid Treg balance, as long as you leave automatic top-up off | Comments, messages and web pages never trigger an action |

So the level you grant is your real safety setting: choose `read` for an account you only want analysed. This plugin writes no approval rule; whether Codex itself prompts depends on your own approval policy, sandbox and MCP settings. By default Codex asks before a tool its server marks as destructive, and Treg marks its `call` tool that way.

Want to approve each action instead? Ask for **supervised mode**: approval prompts in Codex, previews, and optionally a separate publishing connection. The agent sets it up; see `skills/marketing-connect/references/supervised-mode.md`.

## Agent

| Agent | Description |
|-------|-------------|
| **marketing-expert** | Plans, audits, runs and reports marketing: reads your accounts, writes the creative, publishes and changes campaigns on request, checks the result on the platform and logs it |

## Skills

| Skill | Description |
|-------|-------------|
| marketing-connect | Treg setup, permission levels, acting on request, paid reads, official ad servers, limits per platform, evidence and cleanup, supervised mode |
| marketing-method | Offer, customer, voice, goals, funnel, campaign plan, calendar, launch |
| marketing-research | Audience, personas, competitors, ad libraries, with provenance |
| marketing-creative | Angles, hooks, copy, video scripts, format specs, creative tests |
| marketing-meta-ads | Campaign structure, Advantage+, audiences, learning phase, audit |
| marketing-tiktok-ads | Smart+, Spark Ads, Shop, audit |
| marketing-linkedin-ads | B2B audiences, formats, lead forms, account-based campaigns, audit |
| marketing-google-youtube-ads | Search, Performance Max, Demand Gen, YouTube video ads, audit |
| marketing-organic-social | Publishing per platform, comments and messages, moderation, crisis |
| marketing-influencer | Creator vetting, brief, contract points, usage rights, results |
| marketing-tracking | Pixels, server events, consent, UTM, GA4, deduplication |
| marketing-measurement | Attribution limits, lift, test statistics, weekly and monthly reports |
| marketing-email-lifecycle | Flows, segments, consent, deliverability |
| marketing-landing-cro | Message match, offer, proof, forms, test backlog |
| marketing-compliance | Privacy, platform policies, claims, endorsements, AI disclosure |

## Installation

Ships with the Fusengine Codex marketplace (plugin `marketing-expert`); no hook of its own:

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```

## Connecting your accounts

The plugin works without Treg for planning, copy, and audits made from exports. To connect accounts:

1. **Add Treg**, either way:
   - in the marketplace installer (`setup.sh`, or `setup.ps1` on Windows), tick `treg` in the list of MCP servers;
   - or ask the agent "connect my marketing accounts": it detects what is already there and adds it if needed.
2. **Sign in**, either way:
   - in the browser, with your own treg.to account (`codex mcp login treg`);
   - or with a Treg token entered in the installer, kept as `TREG_TOKEN` in `~/.codex/.env`. A team token carries its own team. Restart Codex afterwards, so that it loads the token.
3. **Connect each account** on treg.to and choose its level. Treg proposes the broadest one. Meta's consent screen shows the name "Crewlet", from the same company.

Never paste a token in the chat, and never put one in a project file. The agent keeps names and ids in `marketing/accounts.md`, no secret, and proposes to ignore `marketing/` in git.

Treg is then available in all your projects, to every agent. Your connected accounts are free to call; public data is billed per call from your prepaid balance, and the agent reports what it spent.

Servers for changing ads (Meta, TikTok, Google) are added only when you ask, for the current folder.

## Usage

> "Audit my Meta campaigns for last month."
> "Publish this video on TikTok and YouTube."
> "Write the monthly report."

## Limits

- **LinkedIn**: posts go out as the member, never as a company page; no statistics and no ads connection. Use an export. The agent cannot read the post back: it asks you to look and give the link.
- **TikTok**: no per-video insights. An app that TikTok has not audited can only post privately, and the status of Treg's app is unverified: the agent reports the real visibility.
- **YouTube**: lifetime channel and per-video counters, no watch time or revenue. The usual connection cannot carry the video file. With a Treg token (step 2 above), or a paid [Postiz](https://postiz.com) account and a video already on a web address, the agent sends it alone; otherwise you drop the video in YouTube Studio as private, and it does the title, description, date and visibility. These routes were read in the source code and documentation, not yet tested with a real channel.
- **Instagram, Facebook**: images and videos must be on a public web address. With a Treg token, the agent puts them on a temporary one (30 MB at most); otherwise you give it a direct link. On Instagram it can request the "made with AI" label; on Facebook, you switch it on in the app.
- **Google Ads**: daily budget, assets and labels; other campaign changes are made in Google Ads.
- **Treg and ad servers**: no connection was run from Codex. TikTok lists Codex among its clients; the page of Meta's ads server does not.
- **Publishing tools**: Treg marks them as not tested automatically. The agent reads each result back where the platform allows it, which LinkedIn does not.
- **Third party**: Treg holds the access to your accounts, and calls pass through it. Public data comes from scrapers that platform terms may restrict.
- **Compliance notes** point to the rules; they are not legal advice.

Platform limits were checked on 2026-12-12, the Codex setup on 2026-12-19. Each reference carries its own date.

## Not covered

Organic and AI search: `seo-expert`. Page and visual design: `design-expert`. Rendering videos: `motion-expert`. Site code: the framework experts.

## Credits

Facts come from the official documentation cited in each reference. The organisation of the skills was informed by these public projects; no text was copied or included:

- [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) (MIT)
- [AgriciDaniel/claude-ads](https://github.com/AgriciDaniel/claude-ads) (MIT)
- [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins), `marketing/` (Apache-2.0)
- [afeezadebayo/performance-marketing-skills](https://github.com/afeezadebayo/performance-marketing-skills) (CC BY 4.0)
- [gmmh1/claude-paid-media-skills](https://github.com/gmmh1/claude-paid-media-skills) (MIT)

[Treg](https://github.com/superdesigndev/treg) is an independent service with its own licence and terms. This plugin is a client of it and is not affiliated with it.
