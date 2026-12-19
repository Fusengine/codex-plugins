/**
 * mcp-ownership.ts — whose is an `[mcp_servers.<name>]` table? Setup rewrites only what it wrote.
 *
 * A table is SETUP's when it lies between our markers, or when it matches the definition setup writes
 * (the old clear form or the current reference form): same command / args / url (a url may carry the
 * query parameters of the definition only), only the entries and variables the definition knows, key
 * value aside. Extra fields and sub-tables (`enabled`, `startup_timeout_sec`, `tools.*`) do not change
 * that. Anything else is the USER's. A table written as an inline table or dotted keys has no section
 * to rewrite in place: it is `unreachable`.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MCP_CATALOG } from "./mcp-catalog";
import { type McpDefinition, readMcpDefinitions } from "./mcp-definitions";
import { type Rec, isRec } from "./mcp-extras";
import { MCP_BLOCK_END, MCP_BLOCK_START, type ServerCfg, toReferenceCfg } from "./mcp-server-config";
import { parseConfig } from "./toml-guard";
import { ANY_TABLE_HEADER, bareHeaderPath, startsInsideValue } from "./toml-scan";

/** `absent`: no such table; `setup`: ours to rewrite; `user`: theirs; `unreachable`: inline or dotted, cannot be rewritten in place. */
export type Ownership = "absent" | "setup" | "user" | "unreachable";

const VARIABLE = /\$\{([A-Z_][A-Z0-9_]*)\}/;
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether `actual` equals `expected`, a `${VAR}` in `expected` standing for any text. */
function sameText(actual: unknown, expected: string): boolean {
	if (typeof actual !== "string") return false;
	if (!VARIABLE.test(expected)) return actual === expected;
	return new RegExp(`^${expected.split(new RegExp(VARIABLE.source, "g")).map(escapeRe).join(".*")}$`).test(actual);
}

function sameArgs(actual: unknown, expected: string[] = []): boolean {
	const got = actual === undefined ? [] : actual;
	return Array.isArray(got) && got.length === expected.length && expected.every((arg, i) => sameText(got[i], arg));
}

/** Same url, except that the query may only use parameters the definition's url has (a key in the url is not setup's). */
function sameUrl(actual: unknown, expected?: string): boolean {
	if (expected === undefined) return actual === undefined;
	if (typeof actual !== "string") return false;
	if (VARIABLE.test(expected)) return sameText(actual, expected);
	try {
		const [got, want] = [new URL(actual), new URL(expected)];
		if (got.origin !== want.origin || got.pathname !== want.pathname || got.username || got.password || got.hash) return false;
		const allowed = new Set(want.searchParams.keys());
		return [...got.searchParams.keys()].every((key) => allowed.has(key));
	} catch {
		return false;
	}
}

const safeReference = (def: ServerCfg): ServerCfg | undefined => {
	try {
		return toReferenceCfg(def);
	} catch {
		return undefined;
	}
};

/** Whether a parsed table is the definition setup writes in one of its forms, key value aside. */
function matchesDefinition(table: Rec, variants: readonly ServerCfg[], apiKeyEnv?: string): boolean {
	return variants.some((def) => {
		const reference = safeReference(def);
		const forms = reference ? [def, reference] : [def];
		const keyNames = [apiKeyEnv ?? "", "API_KEY", "x-api-key"];
		const maps = forms.flatMap((f) => [f.env, f.http_headers, f.env_http_headers]);
		const allowed = new Set([...keyNames, ...maps.flatMap((m) => Object.keys(m ?? {}))]);
		const variables = new Set([...(apiKeyEnv ? [apiKeyEnv] : []), ...forms.flatMap((f) => f.env_vars ?? []), ...[...JSON.stringify(def).matchAll(new RegExp(VARIABLE.source, "g"))].map((m) => m[1] ?? "")]);
		const mapOk = (value: unknown): boolean => value === undefined || (isRec(value) && Object.entries(value).every(([key, v]) => allowed.has(key) && typeof v === "string"));
		const varsOk = table.env_vars === undefined || (Array.isArray(table.env_vars) && table.env_vars.every((v) => typeof v === "string" && variables.has(v)));
		const identity = forms.some((f) => table.command === f.command && sameArgs(table.args, f.args) && sameUrl(table.url, f.url) && (table.bearer_token_env_var === undefined || table.bearer_token_env_var === f.bearer_token_env_var));
		return identity && varsOk && mapOk(table.env) && mapOk(table.http_headers) && mapOk(table.env_http_headers);
	});
}

/** Line indexes of the header of table `path` and of its sub-tables. */
function headerLines(lines: string[], inValue: boolean[], path: string): number[] {
	return lines.flatMap((line, i) => {
		const header = inValue[i] ? undefined : line.match(ANY_TABLE_HEADER)?.[1];
		const bare = header === undefined ? undefined : bareHeaderPath(header);
		return bare === path || bare?.startsWith(`${path}.`) ? [i] : [];
	});
}

/** `[start, end]` line pairs of every well-formed marker block. */
function markerRegions(lines: string[], inValue: boolean[]): Array<[number, number]> {
	const regions: Array<[number, number]> = [];
	let open = -1;
	for (const [i, line] of lines.entries()) {
		if (inValue[i]) continue;
		const text = line.trim();
		if (text === MCP_BLOCK_START) open = i;
		else if (text === MCP_BLOCK_END && open >= 0) {
			regions.push([open, i]);
			open = -1;
		}
	}
	return regions;
}

/** Definitions an older or current install may have written for `name`: every plugin definition, plus the built-in one. */
export function variantsOf(definitions: ReadonlyMap<string, McpDefinition>, name: string): ServerCfg[] {
	const builtin = MCP_CATALOG[name]?.server;
	return [...(definitions.get(name)?.variants ?? []), ...(builtin ? [builtin] : [])];
}

/**
 * Who owns table `mcp_servers.<name>` of `src`.
 *
 * @param src - config.toml text
 * @param tree - `src` parsed
 * @param name - server name
 * @param variants - definitions setup writes for that name (see {@link variantsOf})
 * @param apiKeyEnv - the variable of the server's key, when it has one
 */
export function tableOwnership(src: string, tree: Rec, name: string, variants: readonly ServerCfg[], apiKeyEnv?: string): Ownership {
	const table = isRec(tree.mcp_servers) ? tree.mcp_servers[name] : undefined;
	if (table === undefined) return "absent";
	const lines = src.split("\n");
	const inValue = startsInsideValue(lines);
	const headers = headerLines(lines, inValue, `mcp_servers.${name}`);
	if (!isRec(table) || headers.length === 0) return "unreachable";
	const regions = markerRegions(lines, inValue);
	if (headers.every((i) => regions.some(([from, to]) => i > from && i < to))) return "setup";
	return matchesDefinition(table, variants, apiKeyEnv) ? "setup" : "user";
}

/**
 * Ownership of several servers in `<codexHome>/config.toml`.
 *
 * @returns undefined when config.toml is not valid TOML (nothing can be told about it)
 */
export async function serverOwnership(codexHome: string, pluginsRoot: string, names: readonly string[]): Promise<Map<string, Ownership> | undefined> {
	const path = join(codexHome, "config.toml");
	const src = existsSync(path) ? readFileSync(path, "utf8") : "";
	const tree = parseConfig(src);
	if (!tree) return undefined;
	const definitions = await readMcpDefinitions(pluginsRoot).catch(() => new Map<string, McpDefinition>());
	return new Map(names.map((name) => [name, tableOwnership(src, tree, name, variantsOf(definitions, name), MCP_CATALOG[name]?.apiKeyEnv)]));
}
