/**
 * mcp-deselect.ts — which unchecked servers lose their table, which are kept (and why).
 *
 * An unchecked box means "absent from config.toml", but only for a table setup wrote. A table the user
 * wrote (or an inline / dotted one) is never touched. A setup table whose clear key is not in .env, or
 * which .env cannot store, is kept and named: removing it would lose the key. A key that differs from the
 * one in .env does not keep the table: it goes, and the key survives in the backup (see `lossy`).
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
	/** Setup tables that stay, with the reason to show. */
	held: Array<{ name: string; reason: string }>;
	/** Dropped tables whose key differs from the one in .env: it survives only in the backup. Names and variables, never values. */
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
 * @returns the tables to drop, the setup tables kept with their reason, and the drops that lose a key from config.toml
 */
export function planRemovals(current: string, tree: Rec, deselect: ReadonlySet<string>, definitions: ReadonlyMap<string, McpDefinition>, env: Record<string, string>, unreliable: ReadonlySet<string>): RemovalPlan {
	const plan: RemovalPlan = { remove: [], held: [], lossy: [] };
	for (const name of deselect) {
		const apiKeyEnv = MCP_CATALOG[name]?.apiKeyEnv;
		if (tableOwnership(current, tree, name, variantsOf(definitions, name), apiKeyEnv) !== "setup") continue;
		const table = isRec(tree.mcp_servers) ? tree.mcp_servers[name] : undefined;
		const state = isRec(table) && apiKeyEnv ? keyState(table, name, apiKeyEnv, env, unreliable) : "none";
		if (state === "absent") {
			plan.held.push({ name, reason: `its table still holds an API key in clear that is not in .env: add ${apiKeyEnv} to .env, then run setup again (the table is kept, so the key is not lost)` });
		} else if (state === "unstorable") {
			plan.held.push({ name, reason: `its table holds an API key in clear that .env cannot store as it is: put ${apiKeyEnv} in .env by hand (or remove the table if you no longer need that key), then run setup again (the table is kept, so the key is not lost)` });
		} else {
			plan.remove.push(name);
			if (state === "different" && apiKeyEnv) plan.lossy.push({ name, variable: apiKeyEnv });
		}
	}
	return plan;
}
