/**
 * mcp-deselect.ts — which unchecked servers lose their table.
 *
 * An unchecked box means "absent from config.toml", for every table setup wrote, whatever key it still
 * holds: the backup taken before the write holds that key (see mcp-config-write.ts), and the warning names
 * the server, the variable and the file. A table the user wrote (or an inline / dotted one) is never touched.
 */
import { MCP_CATALOG } from "./mcp-catalog";
import type { McpDefinition } from "./mcp-definitions";
import { type Rec, isRec } from "./mcp-extras";
import { keyState } from "./mcp-key-state";
import { tableOwnership, variantsOf } from "./mcp-ownership";

/** Outcome of {@link planRemovals}. */
export interface RemovalPlan {
	/** Setup tables to drop. */
	remove: string[];
	/** Dropped tables whose clear key is not (or not the same) in .env: it survives only in the backup. Names and variables, never values. */
	lossy: Array<{ name: string; variable: string }>;
}

/**
 * Decide, for every unchecked server, whether its table goes.
 *
 * @param current - config.toml text
 * @param tree - `current` parsed
 * @param deselect - servers offered and left unchecked
 * @param definitions - definitions read from the plugins
 * @param env - parsed `.env`
 * @param unreliable - names whose .env line Codex reads differently
 * @returns the tables to drop, and the drops that take a key out of config.toml without it being in .env
 */
export function planRemovals(current: string, tree: Rec, deselect: ReadonlySet<string>, definitions: ReadonlyMap<string, McpDefinition>, env: Record<string, string>, unreliable: ReadonlySet<string>): RemovalPlan {
	const plan: RemovalPlan = { remove: [], lossy: [] };
	for (const name of deselect) {
		const apiKeyEnv = MCP_CATALOG[name]?.apiKeyEnv;
		if (tableOwnership(current, tree, name, variantsOf(definitions, name), apiKeyEnv) !== "setup") continue;
		const table = isRec(tree.mcp_servers) ? tree.mcp_servers[name] : undefined;
		const state = isRec(table) && apiKeyEnv ? keyState(table, name, apiKeyEnv, env, unreliable) : "none";
		plan.remove.push(name);
		if (apiKeyEnv && state !== "none" && state !== "same") plan.lossy.push({ name, variable: apiKeyEnv });
	}
	return plan;
}
