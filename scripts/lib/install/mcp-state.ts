/**
 * mcp-state.ts — what config.toml says about the offered MCP servers, so the checkboxes tell the truth.
 *
 * First install: no setup table among the offered servers and no setup markers: the defaults are offered.
 * Later run: a box is checked if and only if the server's setup table is present. Our markers are kept
 * around an empty block when every box was unchecked, which is how "everything was unchecked last time"
 * differs from "first install".
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MCP_CATALOG } from "./mcp-catalog";
import { readMcpDefinitions } from "./mcp-definitions";
import { type Ownership, tableOwnership, variantsOf } from "./mcp-ownership";
import { hasMcpMarkers } from "./mcp-server-config";
import { parseConfig } from "./toml-guard";

/** State of the offered servers in `config.toml`. */
export interface McpState {
	/** False when config.toml is not valid TOML: nothing can be told, nothing may be removed. */
	valid: boolean;
	/** True once setup has already managed MCP servers in this file. */
	later: boolean;
	/** Servers whose setup table is present. */
	setup: Set<string>;
	/** Servers whose table the user wrote. */
	user: string[];
	/** Servers declared as an inline table or dotted keys (cannot be rewritten in place). */
	unreachable: string[];
}

/**
 * Read the state of `names` in `<codexHome>/config.toml`.
 *
 * @param codexHome - Codex home directory
 * @param pluginsRoot - directory holding the plugins (their mcp.json.bak)
 * @param names - servers offered in the list
 */
export async function readMcpState(codexHome: string, pluginsRoot: string, names: readonly string[]): Promise<McpState> {
	const path = join(codexHome, "config.toml");
	const src = existsSync(path) ? readFileSync(path, "utf8") : "";
	const tree = parseConfig(src);
	if (!tree) return { valid: false, later: false, setup: new Set(), user: [], unreachable: [] };
	const definitions = await readMcpDefinitions(pluginsRoot);
	const ownership = new Map(names.map((name) => [name, tableOwnership(src, tree, name, variantsOf(definitions, name), MCP_CATALOG[name]?.apiKeyEnv)]));
	const named = (kind: Ownership): string[] => names.filter((name) => ownership.get(name) === kind);
	const setup = new Set(named("setup"));
	return { valid: true, later: hasMcpMarkers(src) || setup.size > 0, setup, user: named("user"), unreachable: named("unreachable") };
}
