/**
 * mcp-user-tables.test.ts — the MCP step only rewrites what setup wrote. A table is setup's when it
 * matches a definition setup writes or wrote (key value aside), wherever it lies; anything else is the user's: never rewritten, reported by name. Fake keys only.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { clackPromptsMock } from "./clack-prompts-mock";
import { END, PLUGINS, START, cleanHomes, home } from "./config-sanitize-fixtures";

const warnings: string[] = [];
mock.module("@clack/prompts", () =>
	clackPromptsMock({ log: { step() {}, info() {}, success() {}, error() {}, warn: (m: unknown) => void warnings.push(String(m)) } } as never),
);
afterEach(() => {
	cleanHomes();
	warnings.length = 0;
});

const { configureMcpServers } = await import("./mcp-configurator");
type Tree = { mcp_servers: Record<string, Record<string, unknown>> };
const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");

/** Runs the MCP step on `config` with `.env` holding `env` (when given). */
async function run(config: string, names: string[], env?: string) {
	const h = home(config);
	if (env) writeFileSync(join(h, ".env"), env, { mode: 0o600 });
	const result = await configureMcpServers(h, PLUGINS, new Set(names));
	return { h, result, text: cfg(h) };
}

const USER_TABLES: Record<string, [string, string]> = {
	"custom args with --api-key": ["context7", '[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp", "--api-key", "FAKE-ARGKEY", "--debug"]\nstartup_timeout_sec = 20\n'],
	"Authorization header": ["exa", '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\nhttp_headers = { Authorization = "Bearer FAKE-BEARER" }\n'],
	"key in the URL": ["exa", '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?exaApiKey=FAKE-URLKEY"\n'],
	"own server named memory": ["memory", '[mcp_servers.memory]\ncommand = "my-own-memory"\nargs = ["--db", "FAKE-OWNDB"]\n'],
	"other command, same name": ["magic", '[mcp_servers.magic]\ncommand = "npx"\nargs = ["-y", "x"]\n[mcp_servers.magic.env]\nTWENTY_FIRST_API_KEY = "FAKE-21"\n'],
};

for (const [label, [name, table]] of Object.entries(USER_TABLES)) {
	test(`user table (${label}) is never rewritten, reported, and says to remove it first`, async () => {
		const { result, text } = await run(`model = "m"\n${table}`, [name, "sequential-thinking"]);
		expect(text).toContain(table);
		expect(result.kept).toEqual([name]);
		expect(result.written).toContain("sequential-thinking");
		expect(result.written).not.toContain(name);
		const warning = warnings.find((w) => w.includes(name));
		expect(warning).toMatch(/your own|you wrote/i);
		expect(warning).toMatch(/remov/i);
	});
}

test("a setup table (old clear form, outside markers) keeps what Codex added, and its key moves to .env first", async () => {
	const old = '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,deep_researcher_start,deep_researcher_check"\nstartup_timeout_sec = 60\nenabled = false\n[mcp_servers.exa.http_headers]\nx-api-key = "FAKE-XF"\n[mcp_servers.exa.tools.web_search_exa]\napproval_mode = "approve"\n';
	const { sanitizeConfig } = await import("./config-sanitize");
	const h = home(old);
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.migrated).toEqual(["exa"]);
	await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	const text = cfg(h);
	expect(text).not.toContain("FAKE-XF");
	const exa = (parse(text) as Tree).mcp_servers.exa;
	expect(exa?.startup_timeout_sec).toBe(60);
	expect(exa?.enabled).toBe(false);
	expect(exa?.tools).toEqual({ web_search_exa: { approval_mode: "approve" } });
	expect(exa?.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
	expect(readFileSync(join(h, ".env"), "utf8")).toContain("FAKE-XF");
});

test("a table between our markers that matches no definition is the user's (position proves nothing), kept as it is", async () => {
	const block = `${START}\n[mcp_servers.context7]\ncommand = "my-ctx"\nstartup_timeout_sec = 9\n[mcp_servers.context7.tools.resolve]\napproval_mode = "prompt"\n${END}\n`;
	const { result, text } = await run(block, ["context7"]);
	expect(result.written).toEqual([]);
	expect(result.kept).toEqual(["context7"]);
	expect((parse(text) as Tree).mcp_servers.context7?.command).toBe("my-ctx");
});

test("a setup table between our markers keeps its extra fields when rewritten", async () => {
	const block = `${START}\n[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\nenv_vars = ["CONTEXT7_API_KEY"]\nstartup_timeout_sec = 9\n[mcp_servers.context7.tools.resolve]\napproval_mode = "prompt"\n${END}\n`;
	const { result, text } = await run(block, ["context7"]);
	expect(result.written).toEqual(["context7"]);
	const ctx = (parse(text) as Tree).mcp_servers.context7;
	expect(ctx?.startup_timeout_sec).toBe(9);
	expect(ctx?.tools).toEqual({ resolve: { approval_mode: "prompt" } });
});

test("a setup table whose clear key is not in .env is held back, so the key stays in config.toml at the END of the run", async () => {
	const old = '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,crawling_exa,company_research_exa,linkedin_search_exa,deep_researcher_start,deep_researcher_check"\n[mcp_servers.exa.http_headers]\nx-api-key = "FAKE-HELD"\n';
	const { result, text } = await run(old, ["exa"]);
	expect(text).toContain("FAKE-HELD");
	expect(result.written).toEqual([]);
	expect(warnings.join("\n")).toMatch(/EXA_API_KEY|exa/);
	expect(warnings.join("\n")).not.toContain("FAKE-HELD");
});

test("an inline or dotted table skips that server only: it is named, the others are written", async () => {
	for (const src of ['[mcp_servers]\nexa = { url = "https://mcp.exa.ai/mcp", http_headers = { "x-api-key" = "FAKE-IN" } }\n', 'mcp_servers.exa.url = "https://mcp.exa.ai/mcp"\nmcp_servers.exa.http_headers.x-api-key = "FAKE-DOT"\n']) {
		warnings.length = 0;
		const { result, text } = await run(src, ["exa", "context7"]);
		expect(result.written).toEqual(["context7"]);
		expect(result.skipped).toEqual(["exa"]);
		expect(warnings.join("\n")).toContain("exa");
		expect(text).toContain("FAKE-");
		expect(() => parse(text)).not.toThrow();
	}
});

test("running the MCP step twice gives the same file", async () => {
	const { h, text } = await run(`${START}\n[mcp_servers.exa]\nurl = "x"\nenabled = false\n${END}\n`, ["exa", "context7"]);
	await configureMcpServers(h, PLUGINS, new Set(["exa", "context7"]));
	expect(cfg(h)).toBe(text);
});
