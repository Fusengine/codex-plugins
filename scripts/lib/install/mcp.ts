/**
 * mcp.ts — Verify plugin-scoped MCP servers are wired and report missing
 * environment variables ${API_KEY} so the user knows what to export before
 * the next Codex session. Per-plugin definitions live in mcp.json.bak (the
 * source the installer reads to write [mcp_servers.*] into config.toml — the
 * single source Codex loads); we only validate and report, no I/O writes.
 */
import * as p from "@clack/prompts";
import { readMcpDefinitions } from "./mcp-definitions";

function collectVars(value: unknown, out: Set<string>): void {
	if (typeof value === "string") {
		for (const m of value.matchAll(/\$\{([A-Z_][A-Z0-9_]*)\}/g)) out.add(m[1] as string);
	} else if (Array.isArray(value)) {
		for (const v of value) collectVars(v, out);
	} else if (value && typeof value === "object") {
		for (const v of Object.values(value)) collectVars(v, out);
	}
}

export async function reportMcp(pluginsRoot: string): Promise<void> {
	const servers = await readMcpDefinitions(pluginsRoot);
	const requiredVars = new Set<string>();
	for (const { cfg } of servers.values()) collectVars(cfg, requiredVars);
	if (servers.size === 0) {
		p.log.info("No plugin-scoped MCP servers found.");
		return;
	}
	const lines = [`${servers.size} MCP servers bundled across plugins:`];
	for (const [name, { plugins }] of servers) {
		lines.push(`  - ${name} (used by ${plugins.length} plugin${plugins.length > 1 ? "s" : ""})`);
	}
	p.log.success(lines.join("\n"));

	const missing = [...requiredVars].filter((v) => !process.env[v]);
	if (missing.length > 0) {
		p.log.warn(
			`Missing env vars for MCP servers — export these before starting Codex:\n  ${missing.map((v) => `export ${v}="..."`).join("\n  ")}`,
		);
	} else if (requiredVars.size > 0) {
		p.log.success(`All ${requiredVars.size} required MCP env vars are set.`);
	}
}
