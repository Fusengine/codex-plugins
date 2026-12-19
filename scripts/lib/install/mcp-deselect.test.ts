/**
 * mcp-deselect.test.ts — an unchecked MCP server has no table in config.toml; the checkboxes show what
 * config.toml holds; a table the user wrote is never touched; nothing is removed without an answer.
 * One block per numbered rule of the mandate. Fake keys only, temp CODEX_HOME only.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { clackPromptsMock } from "./clack-prompts-mock";
import { END, PLUGINS, START, cleanHomes, home } from "./config-sanitize-fixtures";

interface Multi { message: string; options: Array<{ value: string; label: string }>; initialValues: string[] }
const CANCEL = Symbol("cancel");
const calls: Multi[] = [];
const logs: string[] = [];
let answer: (asked: Multi) => unknown = (asked) => asked.initialValues;
const note = (m: unknown): void => void logs.push(String(m));
mock.module("@clack/prompts", () =>
	clackPromptsMock({
		multiselect: async (...args: unknown[]) => {
			const asked = args[0] as Multi;
			calls.push(asked);
			return answer(asked);
		},
		isCancel: (v: unknown) => v === CANCEL,
		log: { step: note, info: note, success: note, error: note, warn: note },
	} as never),
);
afterEach(() => {
	cleanHomes();
	calls.length = 0;
	logs.length = 0;
	answer = (asked) => asked.initialValues;
});

const { runMcpStep } = await import("./runner-finalize");
const { MCP_CATALOG } = await import("./mcp-catalog");
const { saveEnvFile } = await import("./env-file");
const { selectMcpServers } = await import("./mcp-select");

const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
const servers = (h: string): string[] => Object.keys((parse(cfg(h)) as { mcp_servers?: Record<string, unknown> }).mcp_servers ?? {}).sort();
const step = (h: string, pick: (asked: Multi) => unknown): Promise<void> => {
	answer = pick;
	return runMcpStep(h, PLUGINS);
};
/** A home whose .env holds a key for every server (so no key prompt) except `without`. */
function homeWithKeys(config?: string, without: string[] = []): string {
	const h = home(config);
	const keys = Object.fromEntries(Object.values(MCP_CATALOG).flatMap((m) => (m.apiKeyEnv && !without.includes(m.apiKeyEnv) ? [[m.apiKeyEnv, `FAKE-${m.apiKeyEnv}`]] : [])));
	saveEnvFile(h, keys);
	return h;
}

test("1. an unchecked server loses its table and sub-tables, its key stays in .env, and it is named", async () => {
	const h = homeWithKeys();
	await step(h, () => ["context7", "exa", "memory"]);
	writeFileSync(join(h, "config.toml"), `${cfg(h)}\n[mcp_servers.exa.tools.web_search_exa]\napproval_mode = "approve"\n`);
	await step(h, () => ["context7"]);
	expect(servers(h)).toEqual(["context7"]);
	expect(cfg(h)).not.toContain("mcp_servers.exa");
	expect(readFileSync(join(h, ".env"), "utf8")).toContain("EXA_API_KEY");
	expect(logs.some((l) => /removed/i.test(l) && l.includes("exa") && l.includes("memory"))).toBe(true);
});

test("2. first install: today's defaults; later run: checked iff the setup table is present", async () => {
	const h = homeWithKeys();
	await step(h, () => ["context7", "memory"]);
	expect(calls[0]?.message).not.toMatch(/current/i);
	expect(calls[0]?.initialValues.length).toBeGreaterThan(0);
	await step(h, () => ["context7", "memory"]);
	expect([...(calls[1]?.initialValues ?? [])].sort()).toEqual(["context7", "memory"]);
	expect(calls[1]?.message).toMatch(/current/i);
	expect(calls[1]?.options.map((o) => o.value)).toContain("exa");
});

test("2. everything unchecked last time stays unchecked (markers kept around an empty block)", async () => {
	const h = homeWithKeys();
	await step(h, () => []);
	expect(cfg(h)).toContain(START);
	expect(cfg(h)).toContain(END);
	expect(servers(h)).toEqual([]);
	await step(h, (asked) => asked.initialValues);
	expect(calls[1]?.initialValues).toEqual([]);
});

test("2. an install without markers (older setup) is a later run: its tables are the checked boxes", async () => {
	const h = homeWithKeys('[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\nenv_vars = ["CONTEXT7_API_KEY"]\n');
	await step(h, (asked) => asked.initialValues);
	expect(calls[0]?.initialValues).toEqual(["context7"]);
});

test("3. a table the user wrote leaves the list, is named before the prompt, and is never touched", async () => {
	const own = '[mcp_servers.memory]\ncommand = "my-own-memory"\nargs = ["--db", "FAKE-OWNDB"]\n';
	const h = homeWithKeys(`model = "m"\n${own}`);
	await step(h, () => ["context7"]);
	expect(calls[0]?.options.map((o) => o.value)).not.toContain("memory");
	expect(logs.some((l) => l.includes("memory") && /already configured by you/i.test(l))).toBe(true);
	expect(cfg(h)).toContain(own);
});

test("4. cancel leaves the MCP tables exactly as they are", async () => {
	const h = homeWithKeys();
	await step(h, () => ["context7", "exa"]);
	const before = cfg(h);
	await step(h, () => CANCEL);
	expect(cfg(h)).toBe(before);
});

test("4. config.toml that is not valid TOML: no prompt, nothing removed", async () => {
	const src = `foo = = 1\n${START}\n[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\n${END}\n`;
	const h = homeWithKeys(src);
	await step(h, () => []);
	expect(calls.length).toBe(0);
	expect(cfg(h)).toBe(src);
	expect(logs.some((l) => /not valid TOML/i.test(l))).toBe(true);
});

test("4. an inline or dotted table is named with what to do by hand, and kept", async () => {
	const inline = '[mcp_servers]\nexa = { url = "https://mcp.exa.ai/mcp" }\n';
	const h = homeWithKeys(inline);
	await step(h, () => ["context7"]);
	expect(calls[0]?.options.map((o) => o.value)).not.toContain("exa");
	expect(logs.some((l) => l.includes("exa") && /section/i.test(l))).toBe(true);
	expect(cfg(h)).toContain('exa = { url = "https://mcp.exa.ai/mcp" }');
});

test("4. no option shown: nothing is asked and nothing removed", async () => {
	expect(await selectMcpServers("/nonexistent-codex-home", [])).toBeUndefined();
	expect(calls.length).toBe(0);
});

test("5. a setup table that still holds a clear key absent from .env goes too: the warning names the backup that holds the key", async () => {
	const old = `[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,crawling_exa,company_research_exa,linkedin_search_exa,deep_researcher_start,deep_researcher_check"\n[mcp_servers.exa.http_headers]\nx-api-key = "FAKE-CLEAR-EXA"\n`;
	const h = homeWithKeys(old, ["EXA_API_KEY"]);
	await step(h, () => ["context7"]);
	expect(servers(h)).not.toContain("exa");
	const said = logs.filter((l) => l.includes("exa"));
	const file = readdirSync(h).find((f) => f.startsWith("config.toml.bak.") && said.some((l) => l.includes(f) && l.includes("EXA_API_KEY")));
	expect(file).toBeDefined();
	expect(readFileSync(join(h, file as string), "utf8")).toContain("FAKE-CLEAR-EXA");
	expect(said.some((l) => l.includes("FAKE-CLEAR-EXA"))).toBe(false);
});

test("6. every box unchecked: all setup tables go, the rest of the file is untouched", async () => {
	const h = homeWithKeys();
	await step(h, () => ["context7", "exa"]);
	writeFileSync(join(h, "config.toml"), `model = "m"\n\n[projects."/a"]\ntrust_level = "trusted"\n\n${cfg(h)}`);
	const before = parse(cfg(h)) as Record<string, unknown>;
	await step(h, () => []);
	const { mcp_servers: gone, ...rest } = before;
	expect(gone).toBeDefined();
	expect(parse(cfg(h)) as Record<string, unknown>).toEqual(rest);
	expect(cfg(h)).toContain('[projects."/a"]\ntrust_level = "trusted"\n');
});

test("7. user tables between our markers stay byte for byte, and a backup holds the removed table", async () => {
	const h = homeWithKeys();
	await step(h, () => ["context7", "exa"]);
	const user = '[projects."/b"]\ntrust_level = "trusted"\n';
	writeFileSync(join(h, "config.toml"), cfg(h).replace(`${START}\n`, `${START}\n${user}\n`));
	await step(h, () => ["context7"]);
	expect(cfg(h)).toContain(user);
	expect(servers(h)).toEqual(["context7"]);
	const backups = readdirSync(h).filter((f) => f.startsWith("config.toml.bak"));
	expect(backups.some((f) => readFileSync(join(h, f), "utf8").includes("[mcp_servers.exa]"))).toBe(true);
	expect(existsSync(join(h, "config.toml.tmp"))).toBe(false);
});

test("8. a second run answered with Enter changes nothing", async () => {
	const h = homeWithKeys();
	await step(h, (asked) => asked.initialValues);
	const first = cfg(h);
	await step(h, (asked) => asked.initialValues);
	expect(cfg(h)).toBe(first);
	await step(h, () => ["context7"]);
	const narrowed = cfg(h);
	await step(h, (asked) => asked.initialValues);
	expect(cfg(h)).toBe(narrowed);
});
