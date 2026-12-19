/**
 * mcp-key-state.ts — what a setup table's clear key means for the MCP step.
 *
 * The first step (config-migrate-keys.ts) moves clear keys to .env; what is still in a table when the MCP
 * step runs is a key it could not move. Compared with the value in .env:
 *   - `none`: no clear key in the table;
 *   - `same`: .env holds that very key: the table can be rewritten or dropped without a loss;
 *   - `absent`: .env has no value for the variable: a rewrite or a removal would lose the key;
 *   - `different`: .env holds ANOTHER key, or a line Codex does not read the same way (the first step's
 *     "conflict"): neither side may be overwritten silently;
 *   - `unstorable`: .env cannot hold that key (or it cannot be told from what follows it in a url).
 * Values are compared, never returned: nothing here can reach a message.
 */
import { clearKeysOf, hasAmbiguousKey } from "./config-migrate-keys";
import { isEnvStorable } from "./env-file";
import type { Rec } from "./mcp-extras";

/** How a table's clear key stands against `.env`. */
export type KeyState = "none" | "same" | "absent" | "different" | "unstorable";

/**
 * @param table - parsed `[mcp_servers.<name>]`
 * @param name - server name
 * @param apiKeyEnv - variable of the server's key
 * @param env - parsed `.env`
 * @param unreliable - names whose .env line Codex reads differently (`unreliableEnvNames`): never the same key
 */
export function keyState(table: Rec, name: string, apiKeyEnv: string, env: Record<string, string>, unreliable: ReadonlySet<string>): KeyState {
	const keys = clearKeysOf(table, apiKeyEnv, name);
	if (keys.length === 0) return "none";
	if (hasAmbiguousKey(table, apiKeyEnv, name) || !keys.every(isEnvStorable)) return "unstorable";
	if (unreliable.has(apiKeyEnv)) return "different";
	const inEnv = env[apiKeyEnv];
	if (!inEnv) return "absent";
	return keys.every((key) => key === inEnv) ? "same" : "different";
}
