/**
 * mcp-extras.ts — what a rewritten MCP table must keep. Codex (and the user) add fields setup does
 * not manage to a table it wrote: `startup_timeout_sec`, `enabled`, `tools.<tool>.approval_mode`...
 * Those are the table's EXTRAS: split from the parsed table, written back unchanged on a rewrite.
 */
import { stringify } from "smol-toml";
import type { ServerCfg } from "./mcp-server-config";

/** A parsed TOML table. */
export type Rec = Record<string, unknown>;

/** The fields setup writes itself; everything else in a table is an extra. */
export const KNOWN_FIELDS: ReadonlySet<string> = new Set(["command", "args", "env", "env_vars", "url", "http_headers", "env_http_headers", "bearer_token_env_var"]);

/** Whether `value` is a TOML table (not an array, a date or a scalar). */
export const isRec = (value: unknown): value is Rec => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Date);

/** An array of tables (`[[x]]`): written as sub-tables, not inline. */
const isTableArray = (value: unknown): boolean => Array.isArray(value) && value.length > 0 && value.every(isRec);

/**
 * Split a parsed table into the fields setup manages and its extras.
 *
 * @param table - parsed `[mcp_servers.<name>]`
 */
export function splitTable(table: Rec): { known: ServerCfg; extras: Rec } {
	const known: Rec = {};
	const extras: Rec = {};
	for (const [key, value] of Object.entries(table)) (KNOWN_FIELDS.has(key) ? known : extras)[key] = value;
	return { known: known as ServerCfg, extras };
}

/**
 * TOML text of the extras of one table: `fields` go under its header, `tables` are sub-table sections.
 *
 * @param name - server name
 * @param extras - extras returned by {@link splitTable}
 */
export function extrasToToml(name: string, extras: Rec): { fields: string[]; tables: string[] } {
	const fields: string[] = [];
	const tables: string[] = [];
	for (const [key, value] of Object.entries(extras)) {
		if (isRec(value) || isTableArray(value)) tables.push(stringify({ mcp_servers: { [name]: { [key]: value } } }).trim());
		else fields.push(stringify({ [key]: value }).trim());
	}
	return { fields, tables };
}

/** Header-less entries of a map that setup would carry as a key (the key is never kept). */
const KEY_NAMES = (apiKeyEnv: string | undefined): Set<string> => new Set([apiKeyEnv ?? "", "API_KEY", "x-api-key"]);

/**
 * Merge the entries of an existing table setup does not own into a freshly built definition: extra
 * `env` / `http_headers` / `env_http_headers` entries stay, key-carrying entries and entries the
 * definition sets itself do not.
 *
 * @param existing - parsed existing table
 * @param ours - the definition setup writes (already in reference form)
 * @param apiKeyEnv - variable of the server's key, when it has one
 * @returns the definition with the user's extra entries, and the extras of the table
 */
export function mergeExisting(existing: Rec, ours: ServerCfg, apiKeyEnv?: string): { cfg: ServerCfg; extras: Rec } {
	const cfg: ServerCfg = { ...ours };
	const { known, extras } = splitTable(existing);
	const skip = KEY_NAMES(apiKeyEnv);
	for (const table of ["env", "http_headers", "env_http_headers"] as const) {
		const mine = cfg[table] ?? {};
		const kept = Object.fromEntries(Object.entries(known[table] ?? {}).filter(([key, value]) => typeof value === "string" && !skip.has(key) && !(key in mine)));
		if (Object.keys(kept).length > 0) cfg[table] = { ...kept, ...mine };
	}
	return { cfg, extras };
}
