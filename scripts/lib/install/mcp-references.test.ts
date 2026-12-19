/**
 * mcp-references.test.ts — the real configurator, run on the plugins of this repository with
 * every offered server selected and FAKE keys in .env / process.env, writes config.toml with
 * variable NAMES only. No fake value may appear in config.toml (nor in what the run returns).
 * Also: the offered list holds only servers that have a real definition.
 */
import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "smol-toml";
import { configureMcpServers } from "./mcp-configurator";
import { MCP_CATALOG } from "./mcp-catalog";
import { offeredMcpServers } from "./mcp-definitions";

const PLUGINS = join(import.meta.dir, "..", "..", "..", "plugins");
const KEYS: Record<string, string> = {
	CONTEXT7_API_KEY: "FAKE-ctx7-0001",
	EXA_API_KEY: "FAKE-exa-0002",
	MAGIC_API_KEY: "FAKE-magic-0003",
	GEMINI_DESIGN_API_KEY: "FAKE-gemini-0004",
	SERPER_API_KEY: "FAKE-serper-0005",
	TREG_TOKEN: "FAKE-treg-0006",
};
const dirs: string[] = [];

function home(): string {
	const dir = mkdtempSync(join(tmpdir(), "codex-refs-"));
	dirs.push(dir);
	return dir;
}

afterEach(() => {
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

test("offered servers are exactly the ones with a real definition (13), the 11 undefined are gone", async () => {
	const offered = await offeredMcpServers(PLUGINS);
	expect(offered.length).toBe(13);
	for (const gone of ["astro-docs", "filesystem", "postgres", "github", "supabase", "slack", "sentry", "stripe", "notion", "brave-search", "replicate"]) {
		expect(offered).not.toContain(gone);
	}
	expect(offered).toContain("treg");
	expect(MCP_CATALOG.treg?.default).toBe(false);
});

test("every offered server, selected, leaves a [mcp_servers.<name>] table and no fake value", async () => {
	const h = home();
	writeFileSync(join(h, ".env"), `${Object.entries(KEYS).map(([k, v]) => `export ${k}="${v}"`).join("\n")}\n`, { mode: 0o600 });
	const offered = await offeredMcpServers(PLUGINS);
	await configureMcpServers(h, PLUGINS, new Set(offered));
	const text = readFileSync(join(h, "config.toml"), "utf8");
	for (const value of Object.values(KEYS)) expect(text).not.toContain(value);
	const tree = parse(text) as { mcp_servers: Record<string, Record<string, unknown>> };
	expect(Object.keys(tree.mcp_servers).sort()).toEqual([...offered].sort());
	expect(tree.mcp_servers.context7?.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(tree.mcp_servers.exa?.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
	expect(tree.mcp_servers.exa?.http_headers).toBeUndefined();
	expect(tree.mcp_servers["serper-search"]?.env_vars).toEqual(["SERPER_API_KEY"]);
	for (const name of ["magic", "gemini-design"]) {
		expect(tree.mcp_servers[name]?.command).toBe("sh");
		expect((tree.mcp_servers[name]?.args as string[])[1]).toContain('API_KEY="$');
	}
	expect(tree.mcp_servers.treg?.bearer_token_env_var).toBe("TREG_TOKEN");
});

test("a key missing from .env still produces a reference (Codex tolerates an unset name)", async () => {
	const h = home();
	await configureMcpServers(h, PLUGINS, new Set(["context7", "exa"]));
	const tree = parse(readFileSync(join(h, "config.toml"), "utf8")) as { mcp_servers: Record<string, Record<string, unknown>> };
	expect(tree.mcp_servers.context7?.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(tree.mcp_servers.exa?.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
});

test("a selected name without any definition is reported, never silently ignored", async () => {
	const h = home();
	const result = await configureMcpServers(h, PLUGINS, new Set(["github", "context7"]));
	expect(result.unavailable).toEqual(["github"]);
});
