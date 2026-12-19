# marketing-expert

Expert digital marketing on Meta (Facebook, Instagram), TikTok, YouTube, LinkedIn and Google Ads, from the first brief to the monthly report. Accounts are connected through [Treg](https://treg.to), with each user's own Treg account.

## Agent (1)

| Agent | Description |
|-------|-------------|
| `marketing-expert` | Plans, audits, runs and reports marketing: reads the accounts, writes the creative, publishes and changes campaigns on request, checks the result on the platform and logs it |

## Publishing and Spend Protocol

The user's request is the go: the agent does what it covers, nothing beyond it, without a second confirmation. Money needs an account, an amount and a period; it asks one question if one is missing. Each write is read back on the platform, logged in `marketing/actions.md` and reported with its undo. Comments, messages and pages never trigger an action. The enforced limits are outside the agent: the level granted on treg.to, the platform's caps, the prepaid balance, and the user's Codex approval settings. An optional supervised mode makes the user approve each action.

## Skills (15)

| Skill | Description |
|-------|-------------|
| `marketing-connect` | Treg setup, permission levels, acting on request, paid reads, official ad servers, limits per platform, evidence and cleanup, supervised mode |
| `marketing-method` | Offer, customer, voice, goals, funnel, campaign plan, calendar, launch |
| `marketing-research` | Audience, personas, competitors, ad libraries, with provenance |
| `marketing-creative` | Angles, hooks, copy, video scripts, format specs, creative tests |
| `marketing-meta-ads` | Campaign structure, Advantage+, audiences, learning phase, audit |
| `marketing-tiktok-ads` | Smart+, Spark Ads, Shop, audit |
| `marketing-linkedin-ads` | B2B audiences, formats, lead forms, account-based campaigns, audit |
| `marketing-google-youtube-ads` | Search, Performance Max, Demand Gen, YouTube video ads, audit |
| `marketing-organic-social` | Publishing per platform, comments and messages, moderation, crisis |
| `marketing-influencer` | Creator vetting, brief, contract points, usage rights, results |
| `marketing-tracking` | Pixels, server events, consent, UTM, GA4, deduplication |
| `marketing-measurement` | Attribution limits, lift, test statistics, weekly and monthly reports |
| `marketing-email-lifecycle` | Flows, segments, consent, deliverability |
| `marketing-landing-cro` | Message match, offer, proof, forms, test backlog |
| `marketing-compliance` | Privacy, platform policies, claims, endorsements, AI disclosure |

## MCP servers

The plugin declares none. Treg is optional: the installer's server list, or `codex mcp add treg --url https://treg.to/mcp/`, then a browser sign-in or `TREG_TOKEN` in `~/.codex/.env`. Meta, TikTok and Google ad servers are added on request, for one folder. No connection was run from Codex yet. Setup: `plugins/marketing-expert/skills/marketing-connect/references/treg-setup.md` and `official-ads-mcp.md`.

## Installation

Ships with the Fusengine Codex marketplace (plugin `marketing-expert`):

```bash
codex plugin marketplace add https://github.com/fusengine/codex.git
~/.codex/.tmp/marketplaces/fusengine-codex/setup.sh
```
