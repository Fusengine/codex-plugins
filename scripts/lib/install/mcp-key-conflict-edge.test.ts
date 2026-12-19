/**
 * mcp-key-conflict-edge.test.ts — the env / http_headers form against the same rules as the old forms,
 * a backup that cannot be written (nothing is removed), keys .env cannot store (kept and named), and the
 * listing of suffixed backups. Fake keys only; no value may appear in any message.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clackPromptsMock } from "./clack-prompts-mock";
import { PLUGINS, cleanHomes, home } from "./config-sanitize-fixtures";
import { A, B, ODD, headerForm, oldForms, setEnv } from "./mcp-key-fixtures";

const logs: string[] = [];
const note = (m: unknown): void => void logs.push(String(m));
mock.module("@clack/prompts", () => clackPromptsMock({ log: { step: note, info: note, success: note, error: note, warn: note } } as never));
afterEach(() => {
	cleanHomes();
	logs.length = 0;
});

const { sanitizeConfig } = await import("./config-sanitize");
const { configureMcpServers } = await import("./mcp-configurator");
const { loadEnvFile } = await import("./env-file");

const cfg = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
const said = (): string => logs.join("\n");
const noValue = (...values: string[]): void => {
	for (const v of values) expect(said()).not.toContain(v);
};

test("2. checked box, env/http_headers form, key different from .env: table untouched and named (a checked box never swallows a key)", async () => {
	const h = home(headerForm(A));
	setEnv(h, `EXA_API_KEY=${B}`);
	const result = await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	expect(result.skipped).toEqual(["exa"]);
	expect(cfg(h)).toContain(A);
	expect(said()).toContain("EXA_API_KEY");
	noValue(A, B);
});

test("2. checked box, same value in .env: rewritten as a reference", async () => {
	const h = home(headerForm(A));
	setEnv(h, `EXA_API_KEY=${A}`);
	const result = await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	expect(result.written).toEqual(["exa"]);
	expect(cfg(h)).not.toContain(A);
});

test("3. unchecked box, http_headers form, key different from .env: removed, backup named", async () => {
	const h = home(headerForm(A));
	setEnv(h, `EXA_API_KEY=${B}`);
	const result = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
	expect(result.removed).toEqual(["exa"]);
	expect(logs.some((l) => /config\.toml\.bak\./.test(l) && l.includes("EXA_API_KEY"))).toBe(true);
	noValue(A, B);
});

test("3. the backup cannot be written: nothing is removed, the server is kept and named, the others are still written", async () => {
	const h = home(headerForm(A));
	setEnv(h, `EXA_API_KEY=${B}`);
	mkdirSync(join(h, "config.toml.bak")); // the rolling copy cannot be created
	const result = await configureMcpServers(h, PLUGINS, new Set(["context7"]), new Set(["exa"]));
	expect(result.removed).toEqual([]);
	expect(result.skipped).toEqual(["exa"]);
	expect(result.written).toEqual(["context7"]);
	expect(cfg(h)).toContain(A);
	expect(logs.some((l) => l.includes("exa") && /backup/.test(l))).toBe(true);
	noValue(A, B);
});

/** An unchecked server is removed whatever its key: the warning names the server, the variable and the backup file that holds the key. */
const removedWithBackup = async (table: string, env: string | undefined, key: string): Promise<void> => {
	const h = home(table);
	if (env) setEnv(h, env);
	const result = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
	expect(result.removed).toEqual(["exa"]);
	expect(cfg(h)).not.toContain("exa");
	const files = readdirSync(h).filter((f) => f.startsWith("config.toml.bak."));
	const named = files.filter((f) => logs.some((l) => l.includes(`backup ${f} `) && l.includes("exa") && l.includes("EXA_API_KEY")));
	expect(named.length).toBe(1);
	expect(readFileSync(join(h, named[0] as string), "utf8")).toContain(key);
	expect(loadEnvFile(h).EXA_API_KEY === (env ? B : undefined)).toBe(true); // nothing written to .env at this step
	noValue(key, B);
};

test("5. unchecked box, key .env cannot store, .env holds another: removed, the backup holds the key", () => removedWithBackup(headerForm(ODD), `EXA_API_KEY=${B}`, ODD));
test("5. unchecked box, key .env cannot store, absent from .env: removed, the backup holds the key", () => removedWithBackup(headerForm(ODD), undefined, ODD));
test("5. unchecked box, key absent from .env: removed, the backup holds the key, .env untouched", () => removedWithBackup(headerForm(A), undefined, A));
test("5. unchecked box, two different keys in one table: removed, the backup holds them", () =>
	removedWithBackup(`${headerForm(A)}[mcp_servers.exa.env]\nAPI_KEY = "FAKE-second-C"\n`, undefined, "FAKE-second-C"));

test("5. unchecked box, the backup cannot be written: kept and named, nothing removed", async () => {
	const h = home(headerForm(ODD));
	mkdirSync(join(h, "config.toml.bak"));
	const result = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
	expect(result.removed).toEqual([]);
	expect(result.skipped).toEqual(["exa"]);
	expect(cfg(h)).toContain(ODD);
	noValue(ODD);
});

test("4. checked box, key .env cannot store: left alone and named", async () => {
	const h = home(headerForm(ODD));
	const result = await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	expect(result.skipped).toEqual(["exa"]);
	expect(cfg(h)).toContain(ODD);
	noValue(ODD);
});

test("a .env line Codex reads differently is a conflict for the MCP step too, as the first step announced", async () => {
	const key = "FAKE$x";
	const h = home(headerForm(key));
	setEnv(h, `EXA_API_KEY="${key}"`); // Codex expands `$x` between double quotes
	expect((await sanitizeConfig(h, PLUGINS)).conflicts).toEqual(["EXA_API_KEY"]);
	const checked = await configureMcpServers(h, PLUGINS, new Set(["exa"]));
	expect(checked.skipped).toEqual(["exa"]);
	expect(cfg(h)).toContain(key);
	const unchecked = await configureMcpServers(h, PLUGINS, new Set(), new Set(["exa"]));
	expect(unchecked.removed).toEqual(["exa"]);
	expect(logs.some((l) => /survives only in the backup config\.toml\.bak\./.test(l))).toBe(true);
	noValue(key);
});

test("a timestamped backup with a suffix is still listed when it holds a clear key", async () => {
	const h = home('model = "m"\n');
	const stale = join(h, "config.toml.bak.2026-01-01T00-00-00-1");
	writeFileSync(stale, oldForms(A)[0]?.[2] ?? "");
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.staleBackups.map((b) => b.path)).toEqual([stale]);
	expect(readFileSync(stale, "utf8")).toContain(A); // never rewritten or deleted
});
