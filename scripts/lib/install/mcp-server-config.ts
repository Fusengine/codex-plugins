/**
 * mcp-server-config.ts — shape of one `[mcp_servers.<name>]` table and its TOML text.
 *
 * Secrets are never written: a `${VAR}` placeholder of a plugin definition becomes a Codex
 * REFERENCE to the variable name (`env_vars`, `env_http_headers`, `bearer_token_env_var`);
 * the value stays in $CODEX_HOME/.env, which Codex loads at startup. When a stdio server
 * wants its key under another name than the variable (`API_KEY` <- `MAGIC_API_KEY`), the
 * server is started through `sh -c 'API_KEY="$MAGIC_API_KEY" exec "$@"'`; nothing is interpolated
 * into the file.
 */

import { extrasToToml } from "./mcp-extras";

/** Markers of the block the installer owns inside config.toml. */
export const MCP_BLOCK_START = "# >>> fusengine-codex mcp servers >>>";
export const MCP_BLOCK_END = "# <<< fusengine-codex mcp servers <<<";

/** Whether setup has already written its block in `src` (even an empty one: every box was unchecked). */
export const hasMcpMarkers = (src: string): boolean => src.split("\n").some((line) => line.trim() === MCP_BLOCK_START);

/** One MCP server table (the subset of Codex fields the installer writes). */
export interface ServerCfg {
	command?: string;
	args?: string[];
	env?: Record<string, string>;
	/** NAMES of variables Codex forwards from its own environment to the stdio server. */
	env_vars?: string[];
	url?: string;
	http_headers?: Record<string, string>;
	/** Header name -> NAME of the variable holding its value. */
	env_http_headers?: Record<string, string>;
	/** NAME of an env var holding the bearer token. Written as-is, never resolved to a value. */
	bearer_token_env_var?: string;
}

const PLACEHOLDER = /^\$\{([A-Z_][A-Z0-9_]*)\}$/;

/** Whether a string is a literal `${VAR}` placeholder (a reference, not a secret value). */
export const isPlaceholder = (value: string): boolean => PLACEHOLDER.test(value);
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Drop an empty map so it is not written as an empty table. */
const nonEmpty = <T>(map: Record<string, T>): Record<string, T> | undefined => (Object.keys(map).length > 0 ? map : undefined);

/**
 * Turn a definition holding `${VAR}` placeholders into its reference form (names only).
 *
 * @param cfg - definition from a plugin `mcp.json.bak` or a parsed existing table
 * @returns a copy with no secret value: `env_vars`, `env_http_headers` and, for a renamed key, an `sh` wrapper
 * @throws Error if a renamed key is not a shell identifier or has no command to wrap
 */
export function toReferenceCfg(cfg: ServerCfg): ServerCfg {
	const vars = new Set(cfg.env_vars ?? []);
	const renames: Array<[string, string]> = [];
	const staticEnv: Record<string, string> = {};
	for (const [key, value] of Object.entries(cfg.env ?? {})) {
		const name = PLACEHOLDER.exec(value)?.[1];
		if (name === undefined) {
			staticEnv[key] = value;
			continue;
		}
		vars.add(name);
		if (key === name) continue;
		if (!IDENTIFIER.test(key) || !cfg.command) throw new Error(`cannot wrap MCP env key '${key}': not a shell identifier or no command`);
		renames.push([key, name]);
	}
	const staticHeaders: Record<string, string> = {};
	const refHeaders: Record<string, string> = {};
	for (const [header, value] of Object.entries(cfg.http_headers ?? {})) {
		const name = PLACEHOLDER.exec(value)?.[1];
		if (name === undefined) staticHeaders[header] = value;
		else refHeaders[header] = name;
	}
	for (const [header, value] of Object.entries(cfg.env_http_headers ?? {})) refHeaders[header] = PLACEHOLDER.exec(value)?.[1] ?? value;

	const out: ServerCfg = { ...cfg, env: nonEmpty(staticEnv), http_headers: nonEmpty(staticHeaders), env_http_headers: nonEmpty(refHeaders) };
	out.env_vars = vars.size > 0 ? [...vars] : undefined;
	if (renames.length > 0) {
		const assignments = renames.map(([key, name]) => `${key}="$${name}"`).join(" ");
		out.args = ["-c", `${assignments} exec "$@"`, "sh", cfg.command as string, ...(cfg.args ?? [])];
		out.command = "sh";
	}
	return out;
}

/** Escape a TOML basic-string value: JSON string escapes are valid TOML (DEL is the one JSON leaves raw). */
function esc(s: string): string {
	// a parsed user table can hold anything: refuse rather than write an altered value
	if (typeof s !== "string") throw new TypeError("MCP table value is not a string");
	return JSON.stringify(s).slice(1, -1).replaceAll("\x7f", "\\u007f");
}

/** Render a `key = "value"` table body. */
const entries = (map: Record<string, string>): string[] => Object.entries(map).map(([k, v]) => `"${esc(k)}" = "${esc(v)}"`);

/**
 * Render one `[mcp_servers.<name>]` table (plus its sub-tables) as TOML text.
 *
 * @param name - server name (bare TOML key)
 * @param cfg - definition, normally already passed through {@link toReferenceCfg}
 * @param extras - fields and sub-tables setup does not manage (see mcp-extras.ts), written back unchanged
 */
export function serverToToml(name: string, cfg: ServerCfg, extras: Record<string, unknown> = {}): string {
	const lines = [`[mcp_servers.${name}]`];
	if (cfg.command) lines.push(`command = "${esc(cfg.command)}"`);
	if (cfg.args?.length) lines.push(`args = [${cfg.args.map((a) => `"${esc(a)}"`).join(", ")}]`);
	if (cfg.env_vars?.length) lines.push(`env_vars = [${cfg.env_vars.map((v) => `"${esc(v)}"`).join(", ")}]`);
	if (cfg.url) lines.push(`url = "${esc(cfg.url)}"`);
	if (cfg.bearer_token_env_var) lines.push(`bearer_token_env_var = "${esc(cfg.bearer_token_env_var)}"`);
	const kept = extrasToToml(name, extras);
	lines.push(...kept.fields);
	const tables: Array<[string, Record<string, string> | undefined]> = [["http_headers", cfg.http_headers], ["env_http_headers", cfg.env_http_headers], ["env", cfg.env]];
	for (const [table, map] of tables) {
		if (map && Object.keys(map).length > 0) lines.push(`[mcp_servers.${name}.${table}]`, ...entries(map));
	}
	lines.push(...kept.tables);
	return lines.join("\n");
}
