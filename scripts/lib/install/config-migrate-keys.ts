/**
 * config-migrate-keys.ts — move clear API keys out of config.toml (pure, text in / text out).
 *
 * For every catalogue server that needs a key (`MCP_CATALOG[*].apiKeyEnv`), a table found ANYWHERE
 * in the file (managed block or a stale table of a server no longer selected) that carries the key in
 * clear (`env.<KEY>`, `env.API_KEY`, `http_headers.x-api-key`) is rewritten as a reference to the
 * variable name; the value goes to `envUpdates` (for $CODEX_HOME/.env). Rules:
 *   - same value already in .env, or absent from .env: migrate;
 *   - a DIFFERENT value in .env: neither side is overwritten, the table stays, the variable NAME is reported;
 *   - a table with fields the installer never writes, or that cannot be rewritten (inline table...): left
 *     as it is and reported by name; its key is ALSO copied to .env when absent there, because the MCP
 *     step replaces the table of a selected server;
 *   - a key .env cannot store unchanged, two different keys in one table, an unparsable file: left, reported.
 * No value is ever put in an error, a report or a log.
 */
import { isDeepStrictEqual } from "node:util";
import { parse } from "smol-toml";
import { isEnvStorable } from "./env-file";
import { MCP_CATALOG, type McpMeta } from "./mcp-catalog";
import { type ServerCfg, isPlaceholder, serverToToml, toReferenceCfg } from "./mcp-server-config";
import { replaceTables } from "./toml-span";

/** Result of {@link migrateClearKeys}. */
export interface KeyMigration {
	text: string;
	/** Variable -> value to add to .env (only variables absent from .env). */
	envUpdates: Record<string, string>;
	/** Server names whose table was rewritten. */
	migrated: string[];
	/** Variable NAMES whose value in .env differs from the one in config.toml. */
	conflicts: string[];
	/** Server names whose clear key is still in the text (conflict, unknown fields, inline table...). */
	leftInPlace: string[];
	/** Variable NAMES of `envUpdates` whose table was left in place. */
	copied: string[];
}

type Rec = Record<string, unknown>;
type Carrier = { table: "env" | "http_headers"; key: string; value: string };

const KNOWN_FIELDS = new Set(["command", "args", "env", "env_vars", "url", "http_headers", "env_http_headers", "bearer_token_env_var"]);
const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);

/** Catalogue servers whose key a table can carry. */
function keyServers(): Array<[string, McpMeta & { apiKeyEnv: string }]> {
	return Object.entries(MCP_CATALOG).filter((e): e is [string, McpMeta & { apiKeyEnv: string }] => e[1].requiresApiKey && e[1].apiKeyEnv !== undefined);
}

/** `env` / `http_headers` entries of a parsed table that hold the server's key (clear or empty). */
function carriers(server: Rec, meta: McpMeta): Carrier[] {
	const names = new Set([meta.apiKeyEnv, "API_KEY", "x-api-key"]);
	const out: Carrier[] = [];
	for (const table of ["env", "http_headers"] as const) {
		const map = server[table];
		if (!isRec(map)) continue;
		for (const [key, value] of Object.entries(map)) if (names.has(key) && typeof value === "string") out.push({ table, key, value });
	}
	return out;
}

/** Distinct real values among carriers (empty strings and `${VAR}` placeholders are not keys). */
function clearValues(found: Carrier[]): string[] {
	return [...new Set(found.map((c) => c.value).filter((v) => v !== "" && !isPlaceholder(v)))];
}

/** Parsed `mcp_servers` (empty when the file has none), or undefined when the text is not valid TOML. */
function parseServers(src: string): Rec | undefined {
	try {
		const tree = parse(src) as Rec;
		return isRec(tree.mcp_servers) ? tree.mcp_servers : {};
	} catch {
		return undefined;
	}
}

/**
 * Names of catalogue servers whose key sits in clear in `src` (a config or one of its backups).
 * An unparsable text is scanned line-wise and reported as `["(unparsable)"]` when a key-like line holds a value.
 */
export function listClearKeyServers(src: string): string[] {
	const servers = parseServers(src);
	if (!servers) {
		return /^\s*(?:API_KEY|[A-Z0-9_]*_API_KEY|"x-api-key")\s*=\s*["'][^"']+["']/m.test(src) ? ["(unparsable)"] : [];
	}
	return keyServers().filter(([name, meta]) => isRec(servers[name]) && clearValues(carriers(servers[name] as Rec, meta)).length > 0).map(([name]) => name);
}

/** The table with every carrier turned into a `${variable}` placeholder. */
function withPlaceholders(server: Rec, found: Carrier[], variable: string): ServerCfg {
	const cfg = { ...server } as ServerCfg;
	for (const { table, key } of found) cfg[table] = { ...cfg[table], [key]: `\${${variable}}` };
	return cfg;
}

/** `src` with one table rewritten as references, or undefined when that cannot be done without altering anything else. */
function rewriteTable(src: string, name: string, cfg: ServerCfg): string | undefined {
	if (Object.keys(cfg).some((field) => !KNOWN_FIELDS.has(field))) return undefined;
	try {
		const next = replaceTables(src, `mcp_servers.${name}`, serverToToml(name, toReferenceCfg(cfg)));
		if (next === undefined) return undefined;
		const trees = [parse(src), parse(next)] as Rec[];
		for (const tree of trees) delete (tree.mcp_servers as Rec)[name];
		return isDeepStrictEqual(trees[0], trees[1]) ? next : undefined;
	} catch {
		return undefined; // e.g. a value that is not a string, or a renamed key without a command to wrap
	}
}

/**
 * Rewrite clear-key tables as references.
 *
 * @param src - config.toml text
 * @param env - current $CODEX_HOME/.env content
 * @param unreliable - names whose .env line Codex reads differently: never taken as the same value
 */
export function migrateClearKeys(src: string, env: Record<string, string>, unreliable: ReadonlySet<string> = new Set()): KeyMigration {
	const result: KeyMigration = { text: src, envUpdates: {}, migrated: [], conflicts: [], leftInPlace: [], copied: [] };
	const servers = parseServers(src);
	if (!servers) return { ...result, leftInPlace: listClearKeyServers(src) };
	for (const [name, meta] of keyServers()) {
		const server = servers[name];
		if (!isRec(server)) continue;
		const found = carriers(server, meta);
		if (found.length === 0) continue;
		const variable = meta.apiKeyEnv;
		const values = clearValues(found);
		const [value] = values;
		const inEnv = env[variable] || result.envUpdates[variable];
		if (value !== undefined && (unreliable.has(variable) || (inEnv && !values.includes(inEnv)))) {
			result.conflicts.push(variable);
			result.leftInPlace.push(name);
			continue;
		}
		if (values.length > 1 || (value !== undefined && !inEnv && !isEnvStorable(value))) {
			result.leftInPlace.push(name);
			continue;
		}
		const next = rewriteTable(result.text, name, withPlaceholders(server, found, variable));
		if (value !== undefined && !inEnv) result.envUpdates[variable] = value;
		if (next !== undefined) {
			result.text = next;
			result.migrated.push(name);
		} else if (value !== undefined) {
			result.leftInPlace.push(name);
			if (!inEnv) result.copied.push(variable);
		}
	}
	return result;
}
