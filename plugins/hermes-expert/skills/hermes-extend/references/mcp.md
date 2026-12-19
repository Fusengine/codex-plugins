# MCP servers

Hermes reads MCP servers from `mcp_servers.<name>` in the profile's
`config.yaml`, discovers their tools and registers them beside the built-ins.

## Adding a server

```bash
hermes mcp add <name> --url <URL> [--auth oauth|header]       # remote server
hermes mcp add <name> --command <CMD> [--env KEY=VALUE] --args <args...>   # stdio server; --args goes last
hermes mcp list | test <name> | configure <name> | remove <name>
hermes mcp login <name>        # force re-authentication of an OAuth server
hermes mcp reauth <name>       # or: hermes mcp reauth --all
```

**The MCP catalog was removed.** `hermes mcp install`, `hermes mcp catalog` and
`hermes mcp picker` now only print the `hermes mcp add` command to use instead
(`install` exits 1); servers installed from the old catalog stay ordinary
`mcp_servers` entries. So there is no manifest to read first: read the command or
URL you are about to add, and keep `trust: untrusted` plus a short `tools.include`
on anything you did not write. `hermes mcp serve` (Hermes as an MCP server) became
`hermes plugins install mcp-serve` then `hermes mcp-serve`.

**One screen for every server (v1.0.0).** In the CLI, `/mcp` opens an interactive
picker: pick a server, then view and toggle its tools live (no reconnect),
reconnect, enable or disable it, or sign in or out, including servers bundled
inside plugins (Desktop's Connections page does the same). A bare `hermes mcp` opens
it too on a terminal (otherwise it lists the servers and prints usage), and
`hermes mcp enable|disable <name>` exist (v1.0.0 notes; source
`hermes_cli/mcp_config.py` and `hermes_cli/subcommands/mcp.py`, checked at v1.0.2 and v1.0.7) even
though the 1.0.7 CLI reference page still describes a bare `hermes mcp` as a list
and has no `enable|disable` row. Restarted
servers reconnect on their own; a server that cannot start backs off from 5
minutes up to hourly; a server that rejects its configured token stops retrying
until the token changes. MCP and plugin tools whose schema lists the allowed
arguments refuse a misspelled or wrapped argument and name the valid ones.
MCP servers may also ask you to fill in a form (elicitation); the answers are
checked against the server's schema.

## Keys (common)

| Key | Meaning |
|-----|---------|
| `command`, `args`, `env`, `cwd` | stdio server |
| `url`, `headers` | HTTP server (`client_cert` / `client_key` for mTLS) |
| `enabled: false` | skip the server entirely |
| `tools.include` / `tools.exclude` | whitelist / blacklist tool names (globs allowed) |
| `timeout`, `connect_timeout` | call / connect timeouts |
| `lazy`, `idle_timeout_seconds`, `max_lifetime_seconds` | start on demand, recycle heavy stdio servers |
| `trust` | `full` (default) or `untrusted` |
| `tool_costs`, `spend_limit`, `cost_unit` | per-tool price and per-chat budget (v0.23.0) |
| `supports_parallel_tool_calls` | allow concurrent calls |

## Safety model

- **Env isolation:** a stdio server gets only `PATH, HOME, USER, LANG, LC_ALL,
  TERM, SHELL, TMPDIR`, `XDG_*` and its own `env:` block - never your shell
  secrets. `terminal.env_passthrough` does not apply to MCP.
- **`trust: untrusted`:** every write-capable call (any tool without
  `readOnlyHint: true`) asks through the normal approval surface: Allow Once,
  Session, or Always (Always is written to `command_allowlist` as
  `mcp:<server>/<tool>`). YOLO and `approvals.mode: off` skip this prompt.
  Unrecognized trust values are treated as untrusted (fail-closed).
- **`spend_limit`:** a costed call that would pass the per-chat budget asks
  first even on `trust: full` and in YOLO; it is refused where nobody can
  answer (cron, `hermes chat -q`).
- **Exposure:** prefer a short `tools.include` list over exposing everything;
  `exclude` destructive tools you never want the model to see.
- **Per profile:** each profile connects its own servers with its own
  credentials; two profiles share a connection only when the entry and
  credentials are identical. `auth: oauth` servers are never shared.
- Changes: `/reload mcp` (was `/reload-mcp` before v1.0.0; asks first,
  `approvals.mcp_reload_confirm`, because it invalidates the prompt cache);
  a running gateway also notices removed entries within about a minute.
  A 401 on a tool call tells the agent to ask you to run `hermes mcp login`.
  `trust: untrusted` servers need approval even when a tool claims to be
  read-only.

## Example

```yaml
mcp_servers:
  issues:
    command: "npx"
    args: ["-y", "<mcp-server-package>"]
    env:
      SERVICE_TOKEN: "${SERVICE_TOKEN}"
    trust: untrusted
    tools:
      include: [list_issues, create_issue]
```

## Sources

- https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp
- https://hermes-agent.nousresearch.com/docs/reference/mcp-config-reference (`trust`, `tool_costs`, `spend_limit`)
- https://hermes-agent.nousresearch.com/docs/reference/cli-commands (`hermes mcp`: "install, catalog, picker removed with the MCP catalog")
- https://hermes-agent.nousresearch.com/docs/reference/slash-commands (`/mcp`, `/reload mcp`)
- https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0 (Plugins, Skills & MCP: "New /mcp picker", "One /reload command", "Connections heal themselves")
- https://hermes-agent.nousresearch.com/docs/user-guide/security (MCP Credential Handling, YOLO exceptions)
- https://hermes-agent.nousresearch.com/docs/user-guide/multi-profile-gateways (per-profile MCP connections)
- https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.0
