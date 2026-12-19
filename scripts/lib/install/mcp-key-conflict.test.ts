/**
 * mcp-key-conflict.test.ts — no key is lost silently. A key in clear in the forms of older releases
 * (args / url) is read at the first step and moved to .env like any other; when .env holds ANOTHER value,
 * the table stays and the variable is named; a checked box never swallows a key; an unchecked box still
 * ends absent (the other key stays in the named backup). Fake keys only; no value in any message.
 * The env / http_headers forms, a failing backup and keys .env cannot store: mcp-key-conflict-edge.test.ts.
 */
import { afterEach, expect, mock, setSystemTime, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { clackPromptsMock } from "./clack-prompts-mock";
import { PLUGINS, cleanHomes, home } from "./config-sanitize-fixtures";
import { A, B, EXA_URL, oldForms, setEnv } from "./mcp-key-fixtures";

const logs: string[] = [];
const note = (m: unknown): void => void logs.push(String(m));
mock.module("@clack/prompts", () => clackPromptsMock({ log: { step: note, info: note, success: note, error: note, warn: note } } as never));
afterEach(() => {
	setSystemTime();
	cleanHomes();
	logs.length = 0;
});

const { sanitizeConfig } = await import("./config-sanitize");
const { logSanitizeReport } = await import("./config-sanitize-log");
const { configureMcpServers } = await import("./mcp-configurator");
const { backupConfig } = await import("./backup");
const { loadEnvFile } = await import("./env-file");

const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
const said = (): string => logs.join("\n");
const noValue = (...values: string[]): void => {
	for (const v of values) expect(said()).not.toContain(v);
};

for (const [name, variable, table] of oldForms(A)) {
	test(`1. old ${name} form (key in args/url), absent from .env: moved to .env, table rewritten in today's form`, async () => {
		const h = home(table);
		const report = await sanitizeConfig(h, PLUGINS);
		expect(report.migrated).toEqual([name]);
		expect(cfg(h)).not.toContain(A);
		expect(cfg(h)).toContain(variable);
		expect(loadEnvFile(h)[variable]).toBe(A);
	});
	test(`1. old ${name} form, same value in .env: rewritten`, async () => {
		const h = home(table);
		setEnv(h, `${variable}=${A}`);
		expect((await sanitizeConfig(h, PLUGINS)).migrated).toEqual([name]);
		expect(cfg(h)).not.toContain(A);
		expect(cfg(h)).toContain(variable);
	});
	test(`1. old ${name} form, DIFFERENT value in .env: table left as it is, conflict named by variable only`, async () => {
		const h = home(table);
		setEnv(h, `${variable}=${B}`);
		const report = await sanitizeConfig(h, PLUGINS);
		expect(report.conflicts).toEqual([variable]);
		expect(report.migrated).toEqual([]);
		expect(cfg(h)).toBe(table);
		logSanitizeReport(report);
		expect(said()).toContain(variable);
		noValue(A, B);
	});
	test(`2. checked box, old ${name} form, key different from .env: table untouched and named`, async () => {
		const h = home(table);
		setEnv(h, `${variable}=${B}`);
		const result = await configureMcpServers(h, PLUGINS, new Set([name]));
		expect(result.skipped).toEqual([name]);
		expect(result.written).toEqual([]);
		expect(cfg(h)).toContain(A);
		expect(said()).toContain(variable);
		noValue(A, B);
	});
	test(`3. unchecked box, old ${name} form, key different from .env: removed, the other key only in the named backup`, async () => {
		setSystemTime(new Date("2026-03-04T05:06:07Z"));
		const h = home(table);
		setEnv(h, `${variable}=${B}`);
		await backupConfig(h, "# earlier copy of the same second\n");
		const result = await configureMcpServers(h, PLUGINS, new Set(), new Set([name]));
		expect(result.removed).toEqual([name]);
		expect(cfg(h)).not.toContain(`mcp_servers.${name}`);
		const named = readdirSync(h).filter((f) => f.startsWith("config.toml.bak.") && logs.some((l) => l.endsWith(f) && l.includes(variable)));
		expect(named.length).toBe(1);
		const file = join(h, named[0] as string);
		expect(statSync(file).mode & 0o777).toBe(0o600);
		expect(readFileSync(file, "utf8")).toContain(A);
		expect(loadEnvFile(h)[variable]).toBe(B);
		noValue(A, B);
	});
	test(`3. unchecked box, old ${name} form, same key as .env: removed without a loss warning`, async () => {
		const h = home(table);
		setEnv(h, `${variable}=${A}`);
		const result = await configureMcpServers(h, PLUGINS, new Set(), new Set([name]));
		expect(result.removed).toEqual([name]);
		expect(logs.some((l) => /survives only in the backup/.test(l))).toBe(false);
		noValue(A);
	});
}

test("1. old exa url: the key is read as a URL parameter (percent-decoded)", async () => {
	const h = home(`[mcp_servers.exa]\nurl = "${EXA_URL}&exaApiKey=FAKE%2Bkey%2Fx"\n`);
	expect((await sanitizeConfig(h, PLUGINS)).migrated).toEqual(["exa"]);
	expect(loadEnvFile(h).EXA_API_KEY).toBe("FAKE+key/x");
});

test("1. old form with an empty key: rewritten, nothing to move", async () => {
	const h = home(`[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp", "--api-key", ""]\n`);
	expect((await sanitizeConfig(h, PLUGINS)).migrated).toEqual(["context7"]);
	expect(loadEnvFile(h).CONTEXT7_API_KEY).toBeUndefined();
});

test("1. old url with something after the key: left in place (the key cannot be told from the rest)", async () => {
	const table = `[mcp_servers.exa]\nurl = "${EXA_URL}&exaApiKey=${A}&x=1"\n`;
	const h = home(table);
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.leftInPlace).toEqual(["exa"]);
	expect(cfg(h)).toBe(table);
	logSanitizeReport(report);
	expect(said()).toContain("exa");
	noValue(A);
});
