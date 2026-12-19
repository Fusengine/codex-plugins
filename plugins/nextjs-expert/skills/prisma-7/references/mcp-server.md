---
name: mcp-server
description: Prisma MCP servers (remote and local) for AI assistants
when-to-use: Codex, Claude Code or Claude Desktop integration, managing Prisma Postgres from an AI tool, running migrations through an AI tool
keywords: mcp, ai-assistants, codex, claude, prisma mcp, mcp.prisma.io
priority: high
requires: /plugins/nextjs-expert/skills/prisma-7/references/installation.md
related: /plugins/nextjs-expert/skills/prisma-7/references/prisma-ai.md, /plugins/nextjs-expert/skills/prisma-7/references/github-copilot.md
---

# Prisma MCP Servers

Prisma ships two MCP servers. There is no `@prisma/mcp-server` npm package (it returns 404 on the registry): nothing to install as a dependency.

| Server | How it runs | Scope |
|--------|-------------|-------|
| Remote | `https://mcp.prisma.io/mcp` (Streamable HTTP, sign in with a Prisma account) | Prisma Postgres databases, Compute, Object Storage, docs search |
| Local | `npx -y prisma@7 mcp` (stdio, Prisma CLI 7 only) | Migrations and Studio of the project in the given working directory |

## Setup with Codex

```bash
# Remote server (source: https://www.prisma.io/docs/ai/tools/mcp-server)
codex mcp add prisma --url https://mcp.prisma.io/mcp
codex mcp login prisma

# Local server: Prisma 7 only, removed in Prisma 8
codex mcp add prisma-local -- npx -y prisma@7 mcp
```

The same entries in `~/.codex/config.toml`:

```toml
[mcp_servers.prisma]
url = "https://mcp.prisma.io/mcp"

[mcp_servers.prisma-local]
command = "npx"
args = ["-y", "prisma@7", "mcp"]
```

## Setup with Claude Code

```bash
# Remote server
claude mcp add --transport http prisma https://mcp.prisma.io/mcp

# Local server: Prisma 7 only, removed in Prisma 8
claude mcp add prisma-local -- npx -y prisma@7 mcp
```

## Setup with a JSON configuration

Claude Desktop, Cursor and other clients that read an `mcpServers` entry:

```json
{
  "mcpServers": {
    "Prisma": { "url": "https://mcp.prisma.io/mcp" },
    "prisma-local": { "command": "npx", "args": ["-y", "prisma@7", "mcp"] }
  }
}
```

Claude Desktop reads `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows). The remote server asks you to sign in and select a workspace on first connection.

## Local server tools

Listed with a `tools/list` request against `npx -y prisma@7 mcp` (Prisma CLI 7.10.1). Each tool takes a `projectCWD` argument, the top-level directory of the project.

| Tool | Purpose |
|------|---------|
| `migrate-status` | Same as `prisma migrate status` |
| `migrate-dev` | Same as `prisma migrate dev`; takes a required `name` |
| `Prisma-Studio` | Opens Prisma Studio |

In Prisma 8, `prisma mcp` is not available (`[CLI.V7_COMMAND]`); the CLI message points to `npm install --save-dev @prisma/prisma7@7` and `prisma7 mcp` to keep the local server.

## Remote server tools

The remote server exposes tools for workspaces and databases (`list_prisma_postgres_databases`, `create_prisma_postgres_database`), connection strings, backups and point-in-time recovery, schema introspection and SQL (`introspect_database_schema`, `execute_sql_query`, `execute_prisma_postgres_schema_update`), Object Storage, Prisma Compute apps and deployments, and documentation search (`search_prisma_documentation`). Complete, current list: https://www.prisma.io/docs/ai/mcp-tools

Tools that change or delete resources can cause data loss or interrupt live traffic: check the target workspace and resources before approving an operation.

## Best Practices

1. **Review before approving** - Never auto-approve `execute_sql_query`, `execute_prisma_postgres_schema_update`, `migrate-dev` or any delete tool
2. **Use the local server on development databases only** - `migrate-dev` applies migrations to the development database
3. **Document models** - `///` comments in `schema.prisma` give the AI more context
4. **Test generated code** - Always verify before deploying

```prisma
/// User account in the system
model User {
  /// Unique identifier
  id    Int     @id @default(autoincrement())
  /// Email address (unique per user)
  email String  @unique
  /// User's display name
  name  String?
  /// User's published posts
  posts Post[]
}
```

## Troubleshooting

### Local server does not start

```bash
# Check the CLI resolves to Prisma 7 (Prisma 8 has no `mcp` command)
npx -y prisma@7 --version
```

### Schema changes not reflected in the client

```bash
npx prisma generate
```
