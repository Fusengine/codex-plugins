# MCP Servers

The setup lists 24 Model Context Protocol servers (`scripts/lib/install/mcp-catalog.ts`).
For 13 of them it writes the server into `~/.codex/config.toml`; the 11 marked
"manual" have no shipped definition, so add them with `codex mcp add`.

## Installation

During setup, select MCP servers to install globally:

```
◆  Select MCP servers to enable in ~/.codex/config.toml:
│  ◻ sequential-thinking [no key needed]
│  ◻ context7 [✓ key]
│  ◻ exa [⚠ no key]
│  ◻ treg [optional key]
```

`[✓ key]` means the API key is already stored; `[⚠ no key]` means setup will ask for it.

## No API Key Required

| Server | Description | Definition |
|--------|-------------|------------|
| sequential-thinking | Dynamic problem-solving with step-by-step reasoning | shipped |
| memory | Knowledge graph-based persistent memory system | shipped |
| shadcn | shadcn/ui component registry | shipped |
| next-devtools | Next.js development tools and debugging | shipped |
| XcodeBuildMCP | Xcode build, run and test automation | shipped |
| apple-docs | Apple developer documentation and WWDC | shipped |
| fuse-browser | Browser automation, SERP, visual diff and screenshots | shipped |
| astro-docs | Search official Astro framework documentation | manual |
| filesystem | Secure local file operations with configurable access | manual |
| postgres | PostgreSQL database operations and queries | manual |

## API Key Optional

| Server | Description | Env Variable | Definition |
|--------|-------------|--------------|------------|
| treg | Paid tool and data catalog, used by `marketing-expert` | `TREG_TOKEN` | shipped |

Treg is never preselected. Left without a token, you sign in with a treg.to
account from Codex. With one, `config.toml` holds the variable name
(`bearer_token_env_var`), never the token.

## API Key Required

| Server | Description | Env Variable | Definition |
|--------|-------------|--------------|------------|
| context7 | Up-to-date documentation for any library | `CONTEXT7_API_KEY` | shipped |
| exa | Advanced AI-powered web search and research | `EXA_API_KEY` | shipped |
| serper-search | Google Search and page scraping via Serper | `SERPER_API_KEY` | shipped |
| magic | AI-powered UI component generation (21st.dev) | `MAGIC_API_KEY` | shipped |
| gemini-design | Google Gemini for frontend generation | `GEMINI_DESIGN_API_KEY` | shipped |
| github | GitHub repository operations | `GITHUB_TOKEN` | manual |
| brave-search | Privacy-focused web search engine | `BRAVE_API_KEY` | manual |
| supabase | Supabase backend-as-a-service | `SUPABASE_ACCESS_TOKEN` | manual |
| notion | Notion workspace and page management | `NOTION_TOKEN` | manual |
| slack | Slack workspace messaging | `SLACK_TOKEN` | manual |
| stripe | Stripe payment processing | `STRIPE_SECRET_KEY` | manual |
| sentry | Sentry error tracking and monitoring | `SENTRY_AUTH_TOKEN` | manual |
| replicate | Replicate AI model hosting | `REPLICATE_API_TOKEN` | manual |

## API Key URLs

| Service | Get API Key |
|---------|-------------|
| Context7 | https://context7.com |
| Exa | https://exa.ai |
| Serper | https://serper.dev |
| Treg | https://treg.to |
| Magic | https://21st.dev |
| Gemini Design | https://ai.google.dev |
| GitHub | https://github.com/settings/tokens |
| Brave | https://brave.com/search/api |
| Supabase | https://supabase.com/dashboard |
| Notion | https://developers.notion.com |
| Slack | https://api.slack.com/apps |
| Stripe | https://dashboard.stripe.com/apikeys |
| Sentry | https://sentry.io/settings/account/api/auth-tokens |
| Replicate | https://replicate.com/account/api-tokens |

## Configuration

API keys are stored in the shell environment or a Codex-managed env file under
`${CODEX_HOME:-~/.codex}`:

```bash
# Core (used by plugins)
export CONTEXT7_API_KEY="ctx7sk-xxx"
export EXA_API_KEY="xxx"
export MAGIC_API_KEY="xxx"
export GEMINI_DESIGN_API_KEY="xxx"

# Optional
export GITHUB_TOKEN="ghp_xxx"
export BRAVE_API_KEY="xxx"
export SUPABASE_ACCESS_TOKEN="xxx"
export NOTION_TOKEN="xxx"
export SLACK_TOKEN="xoxb-xxx"
export STRIPE_SECRET_KEY="sk_xxx"
export SENTRY_AUTH_TOKEN="xxx"
export REPLICATE_API_TOKEN="xxx"
```

## Manual Installation

Install a specific MCP server manually:

```bash
codex plugin marketplace add <path-or-repo>; configure MCP in ~/.codex/config.toml # sequential-thinking '{"command":"npx","args":["-y","@modelcontextprotocol/server-sequential-thinking"],"type":"stdio"}'
```

List installed MCP servers:

```bash
codex mcp list
```

Remove an MCP server:

```bash
edit ~/.codex/config.toml and remove the sequential-thinking server
```
