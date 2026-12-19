/**
 * config-migrate-keys.ts — move clear API keys out of config.toml (pure, text in / text out).
 *
 * For every catalogue server that needs a key (`MCP_CATALOG[*].apiKeyEnv`), a table SETUP wrote (see
 * mcp-ownership.ts) found ANYWHERE in the file (managed block or a stale table of a server no longer
 * selected) that carries the key in clear (`env.<KEY>`, `env.API_KEY`, `http_headers.x-api-key`, or in
 * `args` / `url` for the forms of older releases, mcp-legacy.ts) is rewritten in today's form, as a
 * reference to the variable name, keeping its extra fields and sub-tables; the value goes
 * to `envUpdates` (for $CODEX_HOME/.env). Rules:
 *   - same value already in .env, or absent from .env: migrate;
 *   - a DIFFERENT value in .env: neither side is overwritten, the table stays, the variable NAME is reported;
 *   - a table the USER wrote, or an inline / dotted one: never touched, reported by name (`userKeys` for the first);
 *   - a key .env cannot store unchanged, two different keys in one table, an unparsable file: left, reported.
 * No value is ever put in an error, a report or a log.
 */
import { isDeepStrictEqual } from "node:util";
import { isEnvStorable } from "./env-file";
import { MCP_CATALOG, type McpMeta } from "./mcp-catalog";
import { type Rec, isRec, mergeExisting, splitTable } from "./mcp-extras";
import { LEGACY_DEFINITIONS, keyNames } from "./mcp-legacy";
import { legacyKeysOf, tableOwnership } from "./mcp-ownership";
import { type ServerCfg, isPlaceholder, serverToToml, toReferenceCfg } from "./mcp-server-config";
import { parseConfig } from "./toml-guard";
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
	/** Server names whose clear key is still in the text (conflict, user table, inline table, unstorable...). */
	leftInPlace: string[];
	/** The part of `leftInPlace` that is the user's own table: setup never rewrites it. */
	userKeys: string[];
}

/** What a key place holds. `ambiguous`: a url key that cannot be told from what follows it. */
type Carrier = { value: string; ambiguous?: boolean };

/** Catalogue servers whose key a table can carry. */
function keyServers(): Array<[string, McpMeta & { apiKeyEnv: string }]> {
	return Object.entries(MCP_CATALOG).filter((e): e is [string, McpMeta & { apiKeyEnv: string }] => e[1].requiresApiKey && e[1].apiKeyEnv !== undefined);
}

/** Entries of a parsed table that hold the server's key (clear or empty): `env`, `http_headers`, and the old `args` / `url` forms. */
function carriers(server: Rec, apiKeyEnv: string, name: string): Carrier[] {
	const names = keyNames(name, apiKeyEnv);
	const out: Carrier[] = [...legacyKeysOf(server, name)];
	for (const table of ["env", "http_headers"] as const) {
		const map = server[table];
		if (!isRec(map)) continue;
		for (const [key, value] of Object.entries(map)) if (names.has(key) && typeof value === "string") out.push({ value });
	}
	return out;
}

/** Distinct real values among carriers (empty strings and `${VAR}` placeholders are not keys). */
function clearValues(found: Carrier[]): string[] {
	return [...new Set(found.map((c) => c.value).filter((v) => v !== "" && !isPlaceholder(v)))];
}

/** Distinct key values written in clear in a parsed table of server `name` whose key variable is `apiKeyEnv`. */
export const clearKeysOf = (server: Rec, apiKeyEnv: string, name: string): string[] => clearValues(carriers(server, apiKeyEnv, name));

/** Whether a key of the table cannot be told from what surrounds it (a url parameter followed by others). */
export const hasAmbiguousKey = (server: Rec, apiKeyEnv: string, name: string): boolean => carriers(server, apiKeyEnv, name).some((c) => c.ambiguous === true && c.value !== "");

/**
 * Names of catalogue servers whose key sits in clear in `src` (a config or one of its backups).
 * An unparsable text is scanned line-wise and reported as `["(unparsable)"]` when a key-like line holds a value.
 */
export function listClearKeyServers(src: string): string[] {
	const tree = parseConfig(src);
	if (!tree) return /^\s*(?:API_KEY|[A-Z0-9_]*_API_KEY|"x-api-key")\s*=\s*["'][^"']+["']/m.test(src) ? ["(unparsable)"] : [];
	const servers = isRec(tree.mcp_servers) ? tree.mcp_servers : {};
	return keyServers().filter(([name, meta]) => isRec(servers[name]) && clearKeysOf(servers[name] as Rec, meta.apiKeyEnv, name).length > 0).map(([name]) => name);
}

/**
 * `src` with one setup table rewritten in today's form (the `current` definition as references, with the table's own
 * extra entries and extras), or undefined when that cannot be done without altering anything else.
 */
function rewriteTable(src: string, name: string, server: Rec, variable: string, current: ServerCfg): string | undefined {
	try {
		const { cfg, extras } = mergeExisting(server, toReferenceCfg(current), keyNames(name, variable));
		const next = replaceTables(src, `mcp_servers.${name}`, serverToToml(name, cfg, extras));
		const [before, after] = [parseConfig(src), next === undefined ? undefined : parseConfig(next)];
		if (next === undefined || !before || !after) return undefined;
		const written = (after.mcp_servers as Rec)[name];
		for (const tree of [before, after]) delete (tree.mcp_servers as Rec)[name];
		return isDeepStrictEqual(before, after) && isRec(written) && isDeepStrictEqual(splitTable(written).extras, extras) ? next : undefined;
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
 * @param variants - definitions setup writes for a server name (decides whose a table is)
 */
export function migrateClearKeys(src: string, env: Record<string, string>, unreliable: ReadonlySet<string>, variants: (name: string) => readonly ServerCfg[]): KeyMigration {
	const result: KeyMigration = { text: src, envUpdates: {}, migrated: [], conflicts: [], leftInPlace: [], userKeys: [] };
	const tree = parseConfig(src);
	if (!tree) return { ...result, leftInPlace: listClearKeyServers(src) };
	const servers = isRec(tree.mcp_servers) ? tree.mcp_servers : {};
	for (const [name, meta] of keyServers()) {
		const server = servers[name];
		if (!isRec(server)) continue;
		const found = carriers(server, meta.apiKeyEnv, name);
		const values = clearValues(found);
		const [value] = values;
		if (found.length === 0) continue;
		const owner = tableOwnership(src, tree, name, variants(name), meta.apiKeyEnv);
		if (owner !== "setup") {
			if (value === undefined) continue;
			result.leftInPlace.push(name);
			if (owner === "user") result.userKeys.push(name);
			continue;
		}
		const variable = meta.apiKeyEnv;
		const inEnv = env[variable] || result.envUpdates[variable];
		if (value !== undefined && (unreliable.has(variable) || (inEnv && !values.includes(inEnv)))) {
			result.conflicts.push(variable);
			result.leftInPlace.push(name);
			continue;
		}
		if (values.length > 1 || hasAmbiguousKey(server, variable, name) || (value !== undefined && !inEnv && !isEnvStorable(value))) {
			result.leftInPlace.push(name);
			continue;
		}
		const legacy = LEGACY_DEFINITIONS[name] ?? [];
		const current = variants(name).find((def) => !legacy.includes(def));
		const next = current && rewriteTable(result.text, name, server, variable, current);
		if (next === undefined) {
			if (value !== undefined) result.leftInPlace.push(name);
			continue;
		}
		if (value !== undefined && !inEnv) result.envUpdates[variable] = value;
		result.text = next;
		result.migrated.push(name);
	}
	return result;
}
