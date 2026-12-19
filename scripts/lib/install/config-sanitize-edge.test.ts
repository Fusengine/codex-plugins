/**
 * config-sanitize-edge.test.ts — the cases where a key could be lost, altered or shown: special
 * characters, .env lines Codex reads differently, tables that cannot be rewritten, broken links,
 * TOML the line scanner could misread. Fake keys only; temp CODEX_HOME only.
 */
import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { removeUntrustedApproval } from "./approval-sanitize";
import { listClearKeyServers } from "./config-migrate-keys";
import { sanitizeConfig } from "./config-sanitize";
import { CTX, cleanHomes, home } from "./config-sanitize-fixtures";
import { loadEnvFile } from "./env-file";
import { upsertManagedBlock } from "./toml-helpers";
import { getTableKey, setTableKey } from "./toml-table-helpers";

afterEach(cleanHomes);

/** A context7 table; `value` is raw TOML. */
const table = (value: string, extra = ""): string => `[mcp_servers.context7]\ncommand = "npx"\n${extra}[mcp_servers.context7.env]\nCONTEXT7_API_KEY = ${value}\n`;
const config = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");

test("a key holding $ or \\ is migrated between single quotes", async () => {
	const h = home(table("'FAKE$HOME\\d'"));
	expect((await sanitizeConfig(h)).migrated).toEqual(["context7"]);
	expect(readFileSync(join(h, ".env"), "utf8")).toBe("export CONTEXT7_API_KEY='FAKE$HOME\\d'\n");
	expect(config(h)).not.toContain("FAKE");
});

test("a key .env cannot hold unchanged stays in config.toml and is reported by name", async () => {
	for (const value of [`"FAKE'$a"`, `"FAKE #a"`, `"FAKE\\nb"`]) {
		const h = home(table(value));
		const report = await sanitizeConfig(h);
		expect(report.leftInPlace).toEqual(["context7"]);
		expect(report.copied).toEqual([]);
		expect(config(h)).toBe(table(value));
		expect(existsSync(join(h, ".env"))).toBe(false);
	}
});

test("a .env line Codex reads differently is a conflict, never taken as the same value", async () => {
	for (const env of ['CONTEXT7_API_KEY="FAKE$a"\n', 'CONTEXT7_API_KEY = "FAKE$a"\n', 'CONTEXT7_API_KEY="FAKE-b"\r\n']) {
		const h = home(table("'FAKE$a'"));
		writeFileSync(join(h, ".env"), env);
		const report = await sanitizeConfig(h);
		expect(report.conflicts).toEqual(["CONTEXT7_API_KEY"]);
		expect(config(h)).toBe(table("'FAKE$a'"));
		expect(readFileSync(join(h, ".env"), "utf8")).toBe(env);
	}
});

test("a table left in place has its key copied to .env too, once", async () => {
	const src = table(`"${CTX}"`, "startup_timeout_sec = 60\n");
	const h = home(src);
	const report = await sanitizeConfig(h);
	expect([report.changed, report.leftInPlace, report.copied]).toEqual([false, ["context7"], ["CONTEXT7_API_KEY"]]);
	expect(config(h)).toBe(src);
	expect(loadEnvFile(h).CONTEXT7_API_KEY).toBe(CTX);
	expect((await sanitizeConfig(h)).copied).toEqual([]);
});

test("a table with unknown fields but no real key is not reported as holding one", async () => {
	expect((await sanitizeConfig(home(table('""', "startup_timeout_sec = 60\n")))).leftInPlace).toEqual([]);
});

test("tables that cannot be rewritten never stop the setup nor change", async () => {
	const url = `[mcp_servers.exa]\nurl = "https://x.invalid"\n[mcp_servers.exa.env]\nAPI_KEY = "${CTX}"\n`;
	const number = `[mcp_servers.context7]\ncommand = "npx"\nenv = { CONTEXT7_API_KEY = "${CTX}", PORT = 1 }\n`;
	const inline = `[mcp_servers]\ncontext7 = { command = "npx", env = { CONTEXT7_API_KEY = "${CTX}" } }\n`;
	const dotted = `mcp_servers.context7.command = "npx"\nmcp_servers.context7.env.CONTEXT7_API_KEY = "${CTX}"\n`;
	for (const src of [url, number, inline, dotted]) {
		const h = home(src);
		expect((await sanitizeConfig(h)).leftInPlace.length).toBe(1);
		expect(config(h)).toBe(src);
	}
});

test("CRLF, header comments, multi-line strings and arrays of tables around a migrated table survive", async () => {
	const around = { a: 'note = """\n[mcp_servers.context7]\n"""\n[[list]] # one\nx = [\n  ["a"],\n]\n', b: "[after] # two\ny = 1\n" };
	const h = home(`${around.a}${table(`"${CTX}"`).replace("context7]\n", "context7] # mine\n")}${around.b}`.replaceAll("\n", "\r\n"));
	expect((await sanitizeConfig(h)).migrated).toEqual(["context7"]);
	const { mcp_servers: servers, ...rest } = parse(config(h));
	expect(rest).toEqual(parse(`${around.a}${around.b}`.replaceAll("\n", "\r\n")));
	expect(servers as unknown).toEqual({ context7: { command: "npx", env_vars: ["CONTEXT7_API_KEY"] } });
});

test("other env values of a migrated table keep their exact content", async () => {
	const h = home(`[mcp_servers.context7]\ncommand = "npx"\nenv = { CONTEXT7_API_KEY = "${CTX}", M = "a\\nb\\t\\"c\\"\\\\" }\n`);
	await sanitizeConfig(h);
	expect((parse(config(h)) as { mcp_servers: { context7: { env: unknown } } }).mcp_servers.context7.env).toEqual({ M: 'a\nb\t"c"\\' });
});

test("a config.toml that is a broken symbolic link gives a clear error and creates nothing", async () => {
	const h = home();
	symlinkSync(join(h, "gone.toml"), join(h, "config.toml"));
	await expect(sanitizeConfig(h)).rejects.toThrow(/symbolic link to a file that does not exist/);
	expect(existsSync(join(h, "gone.toml"))).toBe(false);
});

test("an unparsable config holding a key is reported; a folder named like a backup is ignored", async () => {
	const h = home(`${table(`"${CTX}"`)}bad = = 1\n`);
	mkdirSync(join(h, "config.toml.bak.dir"));
	const report = await sanitizeConfig(h);
	expect(report.leftInPlace).toEqual(["(unparsable)"]);
	expect(report.staleBackups).toEqual([]);
	expect(listClearKeyServers('[shell_environment_policy.set]\nMY_API_KEY = "FAKE-x"\n')).toEqual([]);
});

test("the write guard's error never quotes the file content", () => {
	let message = "";
	try {
		upsertManagedBlock("a = 1\n", "# s", "# e", `k = "${CTX}"\nbad = = 1`, []);
	} catch (error) {
		message = (error as Error).message;
	}
	expect(message).toContain("not valid TOML");
	expect(message).not.toContain(CTX);
});

test("untrusted is removed under quoted keys and quoted dotted paths", () => {
	const src = '"approval_policy" = "untrusted"\nprojects."/a b".approval_policy = "untrusted"\r\nprofiles . p . approval_policy = \'untrusted\'\nmodel = "m"\n';
	expect(removeUntrustedApproval(src)).toEqual({ text: 'model = "m"\n', removed: 3, remaining: 0 });
});

test("a CRLF table header with a comment is found, not duplicated", () => {
	const src = "[features] # mine\r\nmulti_agent = true # old\r\nhooks = false\r\n";
	expect(getTableKey(src, "features", "multi_agent")).toBe("true");
	expect(setTableKey(src, "features", "hooks", "true").match(/\[features\]/g)?.length).toBe(1);
});
