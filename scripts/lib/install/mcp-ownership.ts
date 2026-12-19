/**
 * mcp-ownership.ts — whose is an `[mcp_servers.<name>]` table? Setup rewrites only what it wrote.
 *
 * A table is SETUP's when it matches a definition setup writes or wrote (the current reference form, the
 * old clear form, or an old form of mcp-legacy.ts): same command / args / url (query included), only the
 * entries and variables the definition knows, key value aside. Extra fields and
 * sub-tables (`enabled`, `startup_timeout_sec`, `tools.*`) do not change that.
 * Position proves nothing: `codex mcp add` writes the user's own tables INSIDE our marker block (measured on
 * Codex 0.179.0), so a table between the markers that matches nothing is the USER's. A table written as an
 * inline table or dotted keys has no section to rewrite in place: it is `unreachable`.
 */
import { MCP_CATALOG } from "./mcp-catalog";
import type { McpDefinition } from "./mcp-definitions";
import { type Rec, isRec } from "./mcp-extras";
import { LEGACY_DEFINITIONS, keyNames } from "./mcp-legacy";
import { type ServerCfg, toReferenceCfg } from "./mcp-server-config";
import { ANY_TABLE_HEADER, bareHeaderPath, startsInsideValue } from "./toml-scan";

/** `absent`: no such table; `setup`: ours to rewrite; `user`: theirs; `unreachable`: inline or dotted, cannot be rewritten in place. */
export type Ownership = "absent" | "setup" | "user" | "unreachable";

/** A `${VAR}` of a definition. No capture group: `split` would keep the captured name as a literal piece. */
const PLACEHOLDERS = /\$\{[A-Z_][A-Z0-9_]*\}/g;
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Match of `actual` against `expected`, each `${VAR}` in `expected` standing for `wild` (captured): any text by default. */
function matchText(actual: unknown, expected: string, wild = ".*"): RegExpExecArray | null {
	if (typeof actual !== "string") return null;
	return new RegExp(`^${expected.split(PLACEHOLDERS).map(escapeRe).join(`(${wild})`)}$`).exec(actual);
}

function sameArgs(actual: unknown, expected: string[] = []): boolean {
	const got = actual === undefined ? [] : actual;
	return Array.isArray(got) && got.length === expected.length && expected.every((arg, i) => matchText(got[i], arg) !== null);
}

/**
 * Same url, query included: `codex mcp add exa --url https://mcp.exa.ai/mcp` or another `tools=` list is the user's.
 * A key in a url ends at `&` or `#`: anything after it makes the url the user's.
 */
const sameUrl = (actual: unknown, expected?: string): boolean => (expected === undefined ? actual === undefined : matchText(actual, expected, "[^&#]*") !== null);

const safeReference = (def: ServerCfg): ServerCfg | undefined => {
	try {
		return toReferenceCfg(def);
	} catch {
		return undefined;
	}
};

/** Whether a parsed table is the definition setup writes in one of its forms, key value aside. */
function matchesDefinition(table: Rec, name: string, variants: readonly ServerCfg[], apiKeyEnv?: string): boolean {
	return variants.some((def) => {
		const reference = safeReference(def);
		const forms = reference ? [def, reference] : [def];
		const maps = forms.flatMap((f) => [f.env, f.http_headers, f.env_http_headers]);
		const allowed = new Set([...keyNames(name, apiKeyEnv), ...maps.flatMap((m) => Object.keys(m ?? {}))]);
		const variables = new Set([...(apiKeyEnv ? [apiKeyEnv] : []), ...forms.flatMap((f) => f.env_vars ?? []), ...(JSON.stringify(def).match(PLACEHOLDERS) ?? []).map((v) => v.slice(2, -1))]);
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

/** Definitions an older or current install may have written for `name`: every plugin definition, the built-in one, and the old forms. */
export function variantsOf(definitions: ReadonlyMap<string, McpDefinition>, name: string): ServerCfg[] {
	const builtin = MCP_CATALOG[name]?.server;
	return [...(definitions.get(name)?.variants ?? []), ...(builtin ? [builtin] : []), ...(LEGACY_DEFINITIONS[name] ?? [])];
}

/**
 * The keys a parsed table holds in clear in `args` or `url`, as the old forms of {@link LEGACY_DEFINITIONS} wrote them
 * (the key sits where the old plugin file had a `${VAR}`). A url key is read as a URL parameter (percent-decoded).
 */
export function legacyKeysOf(table: Rec, name: string): Array<{ value: string }> {
	const found: Array<{ value: string }> = [];
	for (const def of LEGACY_DEFINITIONS[name] ?? []) {
		if (table.command !== def.command || !sameArgs(table.args, def.args) || !sameUrl(table.url, def.url)) continue;
		for (const [i, expected] of (def.args ?? []).entries()) {
			const value = matchText((table.args as unknown[])[i], expected)?.[1]; // undefined without a `${VAR}`
			if (value !== undefined) found.push({ value });
		}
		const raw = def.url === undefined ? undefined : matchText(table.url, def.url, "[^&#]*")?.[1];
		if (raw !== undefined) found.push({ value: new URLSearchParams(`k=${raw}`).get("k") ?? raw });
	}
	return found;
}

const KEY_PATH = /^\s*((?:[A-Za-z0-9_-]+|"[^"]*"|'[^']*')(?:\s*\.\s*(?:[A-Za-z0-9_-]+|"[^"]*"|'[^']*'))*)\s*=/;

/**
 * Whether the table `path` is declared by dotted keys or an inline table inside another section
 * (`[mcp_servers]` + `exa.url = ...`): it has no section of its own to edit in place.
 */
function declaredByKeys(lines: string[], inValue: boolean[], path: string): boolean {
	let section = "";
	return lines.some((line, i) => {
		if (inValue[i]) return false;
		const header = line.match(ANY_TABLE_HEADER)?.[1];
		if (header !== undefined) {
			section = bareHeaderPath(header);
			return false;
		}
		if (section === path || section.startsWith(`${path}.`)) return false;
		const key = line.match(KEY_PATH)?.[1];
		const full = key === undefined ? undefined : [section, bareHeaderPath(key)].filter((s) => s !== "").join(".");
		return full === path || full?.startsWith(`${path}.`) === true;
	});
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
	if (!isRec(table) || headers.length === 0 || declaredByKeys(lines, inValue, `mcp_servers.${name}`)) return "unreachable";
	return matchesDefinition(table, name, variants, apiKeyEnv) ? "setup" : "user";
}
