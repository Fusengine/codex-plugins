/**
 * mcp-configurator.ts — Turn the plugins' mcp.json.bak definitions into static
 * [mcp_servers.<name>] blocks in ~/.codex/config.toml between idempotent markers.
 * config.toml is the single MCP source Codex loads (learn.chatgpt.com/docs/extend/mcp).
 *
 * API keys are NEVER written: `${VAR}` placeholders become references to the variable name
 * (see mcp-server-config.ts); the values stay in $CODEX_HOME/.env, which Codex loads at startup.
 * Only non-secret placeholders (url, args) are still resolved here.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as p from "@clack/prompts";
import { loadEnvFile } from "./env-file";
import { MCP_CATALOG } from "./mcp-catalog";
import { readMcpDefinitions } from "./mcp-definitions";
import { MCP_BLOCK_END, MCP_BLOCK_START, type ServerCfg, serverToToml, toReferenceCfg } from "./mcp-server-config";
import { upsertManagedBlock } from "./toml-helpers";

/** Outcome of {@link configureMcpServers}. */
export interface ConfigureResult {
	written: string[];
	/** Selected names that have no definition anywhere: nothing could be written for them. */
	unavailable: string[];
}

function resolveStr(s: string, env: Record<string, string>): string {
	return s.replace(/\$\{([A-Z_][A-Z0-9_]*)\}/g, (_, v) => env[v] ?? "");
}

function resolveCfg(srv: ServerCfg, env: Record<string, string>): ServerCfg {
	const out: ServerCfg = { ...srv };
	if (out.args) out.args = out.args.map((a) => resolveStr(a, env));
	if (out.url) out.url = resolveStr(out.url, env);
	// Optional bearer: keep the variable NAME only when a token exists. Measured on Codex 0.179: a server
	// whose bearer_token_env_var names an unset variable is never contacted, so the line would break it.
	const bearer = out.bearer_token_env_var;
	if (bearer && !env[bearer] && !process.env[bearer]) delete out.bearer_token_env_var;
	return toReferenceCfg(out);
}

/**
 * Write the selected servers into `<codexHome>/config.toml` (names only, no key value).
 *
 * @param codexHome - Codex home directory
 * @param pluginsRoot - directory holding the plugins (their mcp.json.bak)
 * @param selected - names to write; all definitions when omitted
 */
export async function configureMcpServers(codexHome: string, pluginsRoot: string, selected?: Set<string>): Promise<ConfigureResult> {
	const env = loadEnvFile(codexHome);
	const servers = new Map<string, ServerCfg>();
	for (const [name, { cfg }] of await readMcpDefinitions(pluginsRoot)) {
		if (selected && !selected.has(name)) continue;
		const resolved = resolveCfg(cfg, env);
		if (cfg.url && !resolved.url) {
			p.log.warn(`Skip MCP '${name}': url placeholder unresolved (missing env var)`);
			continue;
		}
		servers.set(name, resolved);
	}
	// Servers no plugin ships (e.g. treg) come from the catalog's built-in definition.
	for (const name of selected ?? []) {
		const builtin = MCP_CATALOG[name]?.server;
		if (builtin && !servers.has(name)) servers.set(name, resolveCfg({ ...builtin }, env));
	}
	const unavailable = [...(selected ?? [])].filter((name) => !servers.has(name));
	if (unavailable.length > 0) p.log.warn(`No definition to install for: ${unavailable.join(", ")}`);
	if (servers.size === 0) {
		p.log.info("No MCP servers selected");
		return { written: [], unavailable };
	}
	const path = join(codexHome, "config.toml");
	const current = existsSync(path) ? readFileSync(path, "utf8") : "";
	const blocks = [...servers.entries()].map(([n, c]) => serverToToml(n, c)).join("\n\n");
	const next = upsertManagedBlock(current, MCP_BLOCK_START, MCP_BLOCK_END, blocks, [...servers.keys()].map((n) => `mcp_servers.${n}`));
	writeFileSync(path, next);
	p.log.success(`Wrote ${servers.size} [mcp_servers.*] blocks → ${path}`);
	return { written: [...servers.keys()], unavailable };
}
