/**
 * mcp-configurator.ts — Turn the plugins' mcp.json.bak definitions into static
 * [mcp_servers.<name>] blocks in ~/.codex/config.toml between idempotent markers.
 * config.toml is the single MCP source Codex loads (learn.chatgpt.com/docs/extend/mcp).
 *
 * API keys are NEVER written: `${VAR}` placeholders become references to the variable name
 * (see mcp-server-config.ts); the values stay in $CODEX_HOME/.env, which Codex loads at startup.
 * Only non-secret placeholders (url, args) are still resolved here.
 *
 * Only tables setup wrote are rewritten (see mcp-ownership.ts): a table the user wrote is kept as it
 * is and named, and what Codex added to a setup table (`tools.*`, timeouts...) is carried over.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as p from "@clack/prompts";
import { writeFileAtomic } from "./atomic-write";
import { clearKeysOf } from "./config-migrate-keys";
import { loadEnvFile } from "./env-file";
import { MCP_CATALOG } from "./mcp-catalog";
import { readMcpDefinitions } from "./mcp-definitions";
import { type Rec, isRec, mergeExisting } from "./mcp-extras";
import { tableOwnership, variantsOf } from "./mcp-ownership";
import { MCP_BLOCK_END, MCP_BLOCK_START, type ServerCfg, serverToToml, toReferenceCfg } from "./mcp-server-config";
import { parseConfig } from "./toml-guard";
import { upsertManagedBlock } from "./toml-helpers";

/** Outcome of {@link configureMcpServers}. */
export interface ConfigureResult {
	written: string[];
	/** Selected names that have no definition anywhere: nothing could be written for them. */
	unavailable: string[];
	/** Selected servers whose table is the user's: kept as it is. */
	kept: string[];
	/** Selected servers left as they are because their table cannot be rewritten safely (named in a warning). */
	skipped: string[];
}

function resolveStr(s: string, env: Record<string, string>): string {
	return s.replace(/\$\{([A-Z_][A-Z0-9_]*)\}/g, (_, v) => env[v] ?? "");
}

function resolveCfg(srv: ServerCfg, env: Record<string, string>): ServerCfg {
	const out: ServerCfg = { ...srv };
	if (out.args) out.args = out.args.map((a) => resolveStr(a, env));
	if (out.url) out.url = resolveStr(out.url, env);
	// Optional bearer: keep the variable NAME only when a token exists. Measured on Codex 0.179: a server
	// whose bearer_token_env_var names an unset variable is never contacted, so the line would break it.
	const bearer = out.bearer_token_env_var;
	if (bearer && !env[bearer] && !process.env[bearer]) delete out.bearer_token_env_var;
	return toReferenceCfg(out);
}

/** Text of one server's table (extras carried over), or the reason it must be left alone. */
function planServer(name: string, ours: ServerCfg, owner: string, existing: Rec | undefined, env: Record<string, string>): { text?: string; skip?: string } {
	if (owner === "user") return { skip: `the [mcp_servers.${name}] table in config.toml is your own (setup did not write it): setup keeps it as it is. To use setup's definition, remove that table first, then run setup again` };
	if (owner === "unreachable") return { skip: `its table is an inline table or dotted keys, which setup cannot rewrite in place: turn it into a [mcp_servers.${name}] section (or remove it) first` };
	const apiKeyEnv = MCP_CATALOG[name]?.apiKeyEnv;
	if (existing && apiKeyEnv && clearKeysOf(existing, apiKeyEnv).length > 0 && !env[apiKeyEnv]) {
		return { skip: `its table still holds an API key in clear that is not in .env: add ${apiKeyEnv} to .env (the table is kept as it is, so the key is not lost)` };
	}
	const merged = existing ? mergeExisting(existing, ours, apiKeyEnv) : { cfg: ours, extras: {} };
	return { text: serverToToml(name, merged.cfg, merged.extras) };
}

/**
 * Write the selected servers into `<codexHome>/config.toml` (names only, no key value).
 *
 * @param codexHome - Codex home directory
 * @param pluginsRoot - directory holding the plugins (their mcp.json.bak)
 * @param selected - names to write; all definitions when omitted
 */
export async function configureMcpServers(codexHome: string, pluginsRoot: string, selected?: Set<string>): Promise<ConfigureResult> {
	const env = loadEnvFile(codexHome);
	const definitions = await readMcpDefinitions(pluginsRoot);
	const servers = new Map<string, ServerCfg>();
	for (const [name, { cfg }] of definitions) {
		if (selected && !selected.has(name)) continue;
		const resolved = resolveCfg(cfg, env);
		if (cfg.url && !resolved.url) {
			p.log.warn(`Skip MCP '${name}': url placeholder unresolved (missing env var)`);
			continue;
		}
		servers.set(name, resolved);
	}
	// Servers no plugin ships (e.g. treg) come from the catalog's built-in definition.
	for (const name of selected ?? []) {
		const builtin = MCP_CATALOG[name]?.server;
		if (builtin && !servers.has(name)) servers.set(name, resolveCfg({ ...builtin }, env));
	}
	const unavailable = [...(selected ?? [])].filter((name) => !servers.has(name));
	if (unavailable.length > 0) p.log.warn(`No definition to install for: ${unavailable.join(", ")}`);
	const result: ConfigureResult = { written: [], unavailable, kept: [], skipped: [] };
	if (servers.size === 0) {
		p.log.info("No MCP servers selected");
		return result;
	}
	const path = join(codexHome, "config.toml");
	const current = existsSync(path) ? readFileSync(path, "utf8") : "";
	const tree = parseConfig(current);
	if (!tree) {
		p.log.warn("MCP step skipped: config.toml is not valid TOML. Fix it (Codex cannot read it either), then run setup again");
		result.skipped = [...servers.keys()];
		return result;
	}
	const texts = new Map<string, string>();
	for (const [name, ours] of servers) {
		const owner = tableOwnership(current, tree, name, variantsOf(definitions, name), MCP_CATALOG[name]?.apiKeyEnv);
		const table = isRec(tree.mcp_servers) ? tree.mcp_servers[name] : undefined;
		const plan = planServer(name, ours, owner, isRec(table) ? table : undefined, env);
		if (plan.text !== undefined) texts.set(name, plan.text);
		else {
			(owner === "user" ? result.kept : result.skipped).push(name);
			p.log.warn(`MCP '${name}' not written: ${plan.skip}`);
		}
	}
	const build = (names: string[]): string => upsertManagedBlock(current, MCP_BLOCK_START, MCP_BLOCK_END, names.map((n) => texts.get(n)).join("\n\n"), names.map((n) => `mcp_servers.${n}`));
	let names = [...texts.keys()];
	let next: string | undefined;
	try {
		next = names.length > 0 ? build(names) : undefined;
	} catch (error) {
		// one server's table breaks the file (a mix of dotted keys and sections...): leave that one out, write the others
		const good = names.filter((n) => {
			try {
				build([n]);
				return true;
			} catch {
				return false;
			}
		});
		for (const n of names.filter((x) => !good.includes(x))) p.log.warn(`MCP '${n}' not written: its table in config.toml cannot be rewritten without breaking the file (${(error as Error).message.split("\n")[0]})`);
		result.skipped.push(...names.filter((x) => !good.includes(x)));
		names = good;
		next = names.length > 0 ? build(names) : undefined;
	}
	if (next === undefined) return result;
	writeFileAtomic(path, next, { label: "config.toml" });
	p.log.success(`Wrote ${names.length} [mcp_servers.*] blocks → ${path}`);
	result.written = names;
	return result;
}
