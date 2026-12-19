/**
 * mcp-remove-whole.test.ts — an unchecked server leaves config.toml ENTIRELY, whatever the spelling of its
 * header; a table declared partly by dotted keys is unreachable (untouched, named); the result is checked
 * before it is written; a url with anything after the key is the user's. Fake keys only.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { clackPromptsMock } from "./clack-prompts-mock";
import { PLUGINS, cleanHomes, home } from "./config-sanitize-fixtures";
import { A, EXA_URL } from "./mcp-key-fixtures";

const logs: string[] = [];
const note = (m: unknown): void => void logs.push(String(m));
mock.module("@clack/prompts", () => clackPromptsMock({ log: { step: note, info: note, success: note, error: note, warn: note } } as never));
afterEach(() => {
	cleanHomes();
	logs.length = 0;
});

const { configureMcpServers } = await import("./mcp-configurator");
const { readMcpState } = await import("./mcp-state");
const { sanitizeConfig } = await import("./config-sanitize");
const { logSanitizeReport } = await import("./config-sanitize-log");
const { bareHeaderPath } = await import("./toml-scan");
const { dropTables } = await import("./toml-helpers");
const { settles } = await import("./mcp-write-guard");

const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
const servers = (text: string): string[] => Object.keys((parse(text) as { mcp_servers?: Record<string, unknown> }).mcp_servers ?? {});
const exa = (sub: string): string => `[mcp_servers.exa]\nurl = "${EXA_URL}"\n${sub}\nx-api-key = "EXA_API_KEY"\n`;
const SPELLINGS = ["[mcp_servers . exa . env_http_headers]", '[mcp_servers."exa"."env_http_headers"]', "[ mcp_servers.'exa' .env_http_headers ]", "[mcp_servers.exa.env_http_headers] # c"];

test("a header path is the same whatever the spaces and quotes", () => {
	for (const s of SPELLINGS) expect(bareHeaderPath(s.replace(/^\[\s*|\s*\](\s*#.*)?$/g, ""))).toBe("mcp_servers.exa.env_http_headers");
	expect(bareHeaderPath('a."b c".d')).toBe('a."b c".d');
	expect(dropTables(exa(SPELLINGS[0] as string), ["mcp_servers.exa"]).trim()).toBe("");
});

for (const spelling of SPELLINGS) {
	test(`E2. unchecked: the whole server goes with the header ${spelling}`, async () => {
		const h = home(exa(spelling));
		const result = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
		expect(result.removed).toEqual(["exa"]);
		expect(servers(cfg(h))).toEqual([]);
		expect(cfg(h)).not.toContain("exa");
	});
}

test("E2. migration: a clear key under a spaced sub-table header is rewritten without leaving a duplicate", async () => {
	const h = home(`[mcp_servers.exa]\nurl = "${EXA_URL}"\n[mcp_servers . exa . http_headers]\nx-api-key = "${A}"\n`);
	expect((await sanitizeConfig(h, PLUGINS)).migrated).toEqual(["exa"]);
	expect(servers(cfg(h))).toEqual(["exa"]);
	expect(cfg(h)).not.toContain(A);
});

const DOTTED = `[mcp_servers]\nexa.url = "${EXA_URL}"\n[mcp_servers.exa.env_http_headers]\nx-api-key = "EXA_API_KEY"\n`;
test("E1. a table declared partly by dotted keys is unreachable: named, untouched, never offered", async () => {
	const h = home(DOTTED);
	expect((await readMcpState(h, PLUGINS, ["exa"])).unreachable).toEqual(["exa"]);
	const off = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
	expect(off.removed).toEqual([]);
	expect(cfg(h)).toContain(DOTTED); // setup's markers may be added around an empty block, the table is byte for byte there
	const on = await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	expect(on.skipped).toEqual(["exa"]);
	expect(cfg(h)).toContain(DOTTED);
});

test("the guard: a removal that leaves the server, a table that is not what was meant, or any other change, is refused", () => {
	const before = `model = "m"\n\n[mcp_servers.exa]\nurl = "https://a.example"\n`;
	const written = new Map([["ctx", '[mcp_servers.ctx]\ncommand = "npx"']]);
	expect(settles(before, `model = "m"\n\n[mcp_servers.ctx]\ncommand = "npx"\n`, written, ["ctx"], ["exa"])).toBe(true);
	expect(settles(before, before, new Map(), [], ["exa"])).toBe(false); // announced as removed, still there
	expect(settles(before, `model = "x"\n`, new Map(), [], ["exa"])).toBe(false); // another part changed
	expect(settles(before, `model = "m"\n\n[mcp_servers.ctx]\ncommand = "other"\n`, written, ["ctx"], ["exa"])).toBe(false); // not what was meant
	expect(settles(before, "model = [", new Map(), [], ["exa"])).toBe(false); // not TOML
});

for (const tail of ["&exaApiKey=&numResults=5", `&exaApiKey=${A}&numResults=5`, `&exaApiKey=${A}#x`]) {
	test(`H2. a url with anything after the key (${tail.replace(A, "KEY")}) is the user's: never rewritten, never removed`, async () => {
		const table = `[mcp_servers.exa]\nurl = "${EXA_URL}${tail}"\n`;
		const h = home(table);
		expect((await readMcpState(h, PLUGINS, ["exa"])).user).toEqual(["exa"]);
		expect((await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]))).removed).toEqual([]);
		expect((await configureMcpServers(h, PLUGINS, new Set(["exa"]))).kept).toEqual(["exa"]);
		expect(cfg(h)).toContain(table);
		expect((await sanitizeConfig(h, PLUGINS)).migrated).toEqual([]);
		expect(logs.join("\n")).not.toContain(A);
		expect(logs.join("\n")).not.toMatch(/add EXA_API_KEY/);
	});
}

test("an empty key is not announced as moved to .env", async () => {
	const h = home(`[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp", "--api-key", ""]\n`);
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.migrated).toEqual(["context7"]);
	logSanitizeReport(report);
	expect(logs.join("\n")).not.toMatch(/moved to \.env/);
});
