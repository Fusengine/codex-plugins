/**
 * mcp-ownership-position.test.ts — position between our markers proves nothing: `codex mcp add` writes the
 * user's own tables INSIDE the block (measured on Codex 0.179.0). A table is setup's only when it matches a
 * definition setup writes or wrote (key value aside, extra fields allowed). Fake keys, temp homes only.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { clackPromptsMock } from "./clack-prompts-mock";
import { END, PLUGINS, START, cleanHomes, home } from "./config-sanitize-fixtures";

interface Multi { options: Array<{ value: string }>; initialValues: string[] }
const calls: Multi[] = [];
let answer: (asked: Multi) => unknown = (asked) => asked.initialValues;
mock.module("@clack/prompts", () =>
	clackPromptsMock({
		multiselect: async (...args: unknown[]) => {
			calls.push(args[0] as Multi);
			return answer(args[0] as Multi);
		},
		isCancel: () => false,
	}),
);
afterEach(() => {
	cleanHomes();
	calls.length = 0;
	answer = (asked) => asked.initialValues;
});

const { runMcpStep } = await import("./runner-finalize");
const { MCP_CATALOG } = await import("./mcp-catalog");
const { saveEnvFile, loadEnvFile } = await import("./env-file");
const { configureMcpServers } = await import("./mcp-configurator");
const { sanitizeConfig } = await import("./config-sanitize");
const { tableOwnership, variantsOf } = await import("./mcp-ownership");
const { readMcpDefinitions } = await import("./mcp-definitions");

const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
const MEMORY = '[mcp_servers.memory]\ncommand = "my-own-memory"\n';
const INSIDE = `model = "m"\n\n${START}\n[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\nenv_vars = ["CONTEXT7_API_KEY"]\n\n${MEMORY}${END}\n`;
const allKeys = Object.fromEntries(Object.values(MCP_CATALOG).flatMap((m) => (m.apiKeyEnv ? [[m.apiKeyEnv, "FAKE-key"]] : [])));
const owner = async (src: string, name: string): Promise<string> => {
	const defs = await readMcpDefinitions(PLUGINS);
	return tableOwnership(src, parse(src) as never, name, variantsOf(defs, name), MCP_CATALOG[name]?.apiKeyEnv);
};

for (const [label, pick] of [["Enter", (a: Multi) => a.initialValues], ["every box unchecked", () => []]] as const) {
	test(`a user's own memory table between our markers survives untouched (${label}) and is not offered`, async () => {
		const h = home(INSIDE);
		saveEnvFile(h, allKeys);
		answer = pick;
		await runMcpStep(h, PLUGINS);
		expect(calls[0]?.options.map((o) => o.value)).not.toContain("memory");
		expect(cfg(h)).toContain(MEMORY);
		expect((parse(cfg(h)) as { mcp_servers: Record<string, unknown> }).mcp_servers.memory).toEqual({ command: "my-own-memory" });
	});
}

test("a table between the markers that matches no definition is the user's, whatever its position", async () => {
	expect(await owner(INSIDE, "memory")).toBe("user");
	expect(await owner(INSIDE, "context7")).toBe("setup");
});

test("a setup table with extra fields (between the markers or not) is still setup's", async () => {
	const extra = `${START}\n[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\nenv_vars = ["CONTEXT7_API_KEY"]\nstartup_timeout_sec = 60\nenabled = false\n[mcp_servers.context7.tools.resolve]\napproval_mode = "approve"\n${END}\n`;
	expect(await owner(extra, "context7")).toBe("setup");
	expect(await owner(extra.replace(START, "").replace(END, ""), "context7")).toBe("setup");
});

test("an old setup form is still setup's: its clear key in env is migrated (gemini-design, GEMINI_API_KEY)", async () => {
	const old = '[mcp_servers.gemini-design]\ncommand = "npx"\nargs = ["-y", "gemini-design-mcp@latest"]\n[mcp_servers.gemini-design.env]\nGEMINI_API_KEY = "FAKE-old-gem"\n';
	const h = home(old);
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.migrated).toEqual(["gemini-design"]);
	expect(cfg(h)).not.toContain("FAKE-old-gem");
	expect(loadEnvFile(h).GEMINI_DESIGN_API_KEY).toBe("FAKE-old-gem");
});

const OLD_ARGS: Array<[string, string, string]> = [
	["context7", '[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp", "--api-key", "FAKE-old-ctx"]\n', "CONTEXT7_API_KEY"],
	["magic", '[mcp_servers.magic]\ncommand = "npx"\nargs = ["-y", "@21st-dev/magic@latest", "API_KEY=FAKE-old-mag"]\n', "MAGIC_API_KEY"],
	["exa", '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,deep_researcher_start,deep_researcher_check&exaApiKey=FAKE-old-exa"\n', "EXA_API_KEY"],
];
for (const [name, table, variable] of OLD_ARGS) {
	test(`an old ${name} form with the key in args/url is setup's: rewritten as a reference when .env holds that same key`, async () => {
		expect(await owner(table, name)).toBe("setup");
		const h = home(table);
		saveEnvFile(h, { [variable]: /FAKE-old-\w+/.exec(table)?.[0] ?? "" });
		const result = await configureMcpServers(h, PLUGINS, new Set([name]));
		expect(result.written).toEqual([name]);
		expect(cfg(h)).not.toContain("FAKE-old");
	});
	test(`...and is kept, named, when .env holds ANOTHER key (${name}): a checked box never swallows a key`, async () => {
		const h = home(table);
		saveEnvFile(h, { [variable]: "FAKE-in-env" });
		const result = await configureMcpServers(h, PLUGINS, new Set([name]));
		expect(result.skipped).toEqual([name]);
		expect(cfg(h)).toContain("FAKE-old");
	});
	test(`...and is kept, named, when .env does not hold the key (${name}): the key is not lost`, async () => {
		const h = home(table);
		const result = await configureMcpServers(h, PLUGINS, new Set([name]));
		expect(result.skipped).toEqual([name]);
		expect(cfg(h)).toContain("FAKE-old");
	});
}

const OLD_GEMINI = '[mcp_servers.gemini-design]\ncommand = "npx"\nargs = ["-y", "gemini-design-mcp@latest"]\n[mcp_servers.gemini-design.env]\nGEMINI_API_KEY = "FAKE-old-gem"\n';

test("the old gemini form is migrated to today's form: still setup's afterwards, so it can be unchecked", async () => {
	const h = home(OLD_GEMINI);
	await sanitizeConfig(h, PLUGINS);
	expect(await owner(cfg(h), "gemini-design")).toBe("setup");
	expect((await configureMcpServers(h, PLUGINS, new Set(), new Set(["gemini-design"]))).removed).toEqual(["gemini-design"]);
});

test("the MCP step never carries the old GEMINI_API_KEY entry over as an extra", async () => {
	const h = home(OLD_GEMINI);
	saveEnvFile(h, { GEMINI_DESIGN_API_KEY: "FAKE-old-gem" });
	expect((await configureMcpServers(h, PLUGINS, new Set(["gemini-design"]))).written).toEqual(["gemini-design"]);
	expect(cfg(h)).not.toContain("FAKE-old-gem");
});

const OWN: Array<[string, string, string]> = [
	["exa added by hand (`codex mcp add exa --url ...`)", "exa", '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\n'],
	["exa with the user's own tools", "exa", '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?tools=my_own_tool"\n'],
	["a key on a server that has none in the catalogue", "memory", '[mcp_servers.memory]\ncommand = "npx"\nargs = ["-y", "@modelcontextprotocol/server-memory"]\n[mcp_servers.memory.env]\nAPI_KEY = "FAKE-mine"\n'],
];
for (const [label, name, table] of OWN) {
	test(`the user's: ${label} is neither rewritten nor removed`, async () => {
		const h = home(table);
		expect((await configureMcpServers(h, PLUGINS, new Set([name]))).kept).toEqual([name]);
		expect((await configureMcpServers(h, PLUGINS, new Set(), new Set([name]))).removed).toEqual([]);
		expect(cfg(h)).toContain(table);
	});
}

test("an old form with a key in args is removed when unchecked, even if .env lacks the key: the backup holds it", async () => {
	const h = home(OLD_ARGS[0]?.[1]);
	const result = await configureMcpServers(h, PLUGINS, new Set(), new Set(["context7"]));
	expect(result.removed).toEqual(["context7"]);
	expect(cfg(h)).not.toContain("FAKE-old-ctx");
	const backups = readdirSync(h).filter((f) => f.startsWith("config.toml.bak."));
	expect(backups.some((f) => readFileSync(join(h, f), "utf8").includes("FAKE-old-ctx"))).toBe(true);
	expect(existsSync(join(h, ".env"))).toBe(false);
});
