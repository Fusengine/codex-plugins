---
name: mcp
description: Laravel MCP (Model Context Protocol) for AI integration
when-to-use: Building AI-powered features, exposing Laravel to AI clients
keywords: laravel, php, mcp, ai, model context protocol
priority: medium
related: artisan.md, container.md
---

# Laravel MCP

## Overview

Laravel MCP integrates with the Model Context Protocol, allowing AI clients (Claude, ChatGPT) to interact with your application via servers, tools, resources, and prompts.

## Core Components

| Component | Purpose | Example |
|-----------|---------|---------|
| **Server** | Communication point | `WeatherServer` |
| **Tool** | Callable function | `GetWeather` |
| **Resource** | Data access | Database records |
| **Prompt** | Template | `SummarizeArticle` |

## Installation

```shell
composer require laravel/mcp
php artisan vendor:publish --tag=ai-routes
```

Require `laravel/mcp:^1.2.1` (current 1.4): earlier releases follow redirects from a remote MCP server in the MCP client, which enables SSRF ([GHSA-xm6v-m5jf-fqcc](https://github.com/laravel/mcp/security/advisories/GHSA-xm6v-m5jf-fqcc)).

## Creating Components

```shell
php artisan make:mcp-server WeatherServer
php artisan make:mcp-tool GetWeather
php artisan make:mcp-prompt SummarizeArticle
php artisan make:mcp-resource UserProfile
```

## Server Types

| Type | Use Case | Transport |
|------|----------|-----------|
| **Web** | Remote AI | HTTP/SSE |
| **Local** | CLI tools | Stdio |

## Tool Annotations

| Annotation | Meaning |
|------------|---------|
| `readOnlyHint` | Only reads data |
| `destructiveHint` | Modifies/deletes |
| `idempotentHint` | Safe to retry |
| `openWorldHint` | External services |

## Resources

| Property | Purpose |
|----------|---------|
| **URI** | Unique identifier |
| **MIME Type** | Content type |
| **Name** | Human-readable |
| **Description** | What it contains |

## Authentication

- **OAuth 2.1** for web servers
- **Sanctum** for simpler setups

Use Laravel Gate/policies for tool/resource authorization.

## Testing

```shell
npx @modelcontextprotocol/inspector
```

The Inspector needs Node.js 22.23.4+, 24.22.1+ or 26.12.1+ ([docs](https://modelcontextprotocol.io/docs/tools/inspector)). To inspect a remote HTTP server: `npx @modelcontextprotocol/inspector --server-url https://example.com/mcp --transport http`.

## Best Practices

1. **Annotate tools** - Help AI understand behavior
2. **Validate input** - Always validate arguments
3. **Authorize access** - Use policies
4. **Type resources** - Correct MIME types

## Related References

- [artisan.md](artisan.md) - Creating MCP commands
