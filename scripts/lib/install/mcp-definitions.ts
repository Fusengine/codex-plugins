/**
 * mcp-definitions.ts — the MCP servers the installer can REALLY install: those a plugin ships in
 * its `mcp.json.bak`, plus catalogue entries carrying a built-in `server` (Treg). A server with
 * neither has nothing to write into config.toml, so it is never offered.
 */
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { MCP_CATALOG } from "./mcp-catalog";
import type { ServerCfg } from "./mcp-server-config";

/** One shipped server definition and the plugins that carry it. */
export interface McpDefinition {
	cfg: ServerCfg;
	plugins: string[];
}

/**
 * Read every plugin `mcp.json.bak`. The first definition of a name wins (as the configurator always did).
 *
 * @param pluginsRoot - directory holding one folder per plugin
 * @returns definitions keyed by server name
 */
export async function readMcpDefinitions(pluginsRoot: string): Promise<Map<string, McpDefinition>> {
	const found = new Map<string, McpDefinition>();
	for (const entry of await readdir(pluginsRoot, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const file = Bun.file(join(pluginsRoot, entry.name, "mcp.json.bak"));
		if (!(await file.exists())) continue;
		for (const [name, cfg] of Object.entries((await file.json()) as Record<string, ServerCfg>)) {
			const known = found.get(name);
			if (known) known.plugins.push(entry.name);
			else found.set(name, { cfg, plugins: [entry.name] });
		}
	}
	return found;
}

/**
 * Names offered in the MCP selection: catalogue order, only servers with a real definition.
 *
 * @param pluginsRoot - directory holding one folder per plugin
 */
export async function offeredMcpServers(pluginsRoot: string): Promise<string[]> {
	const defined = await readMcpDefinitions(pluginsRoot);
	return Object.keys(MCP_CATALOG).filter((name) => defined.has(name) || MCP_CATALOG[name]?.server !== undefined);
}
