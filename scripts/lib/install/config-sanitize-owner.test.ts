/**
 * config-sanitize-owner.test.ts — the key cleanup only touches tables setup wrote. A user's table
 * (other command, other args...) keeps its key and is reported; a setup table with extra fields is
 * migrated and keeps them; a value that .env cannot store is left and named. Fake keys only.
 */
import { afterEach, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { sanitizeConfig } from "./config-sanitize";
import { CTX, PLUGINS, cleanHomes, home } from "./config-sanitize-fixtures";

afterEach(cleanHomes);

type Tree = { mcp_servers: Record<string, Record<string, unknown>> };
const CTX_TABLE = (extra: string, command = "npx", args = '["-y", "@upstash/context7-mcp"]'): string =>
	`[mcp_servers.context7]\ncommand = "${command}"\nargs = ${args}\n${extra}[mcp_servers.context7.env]\nCONTEXT7_API_KEY = "${CTX}"\n`;

test("a user table with its own command keeps its key, is reported as the user's, and nothing goes to .env", async () => {
	const src = CTX_TABLE("", "my-ctx");
	const h = home(src);
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.userKeys).toEqual(["context7"]);
	expect(report.migrated).toEqual([]);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(src);
	expect(existsSync(join(h, ".env"))).toBe(false);
});

test("a setup table with extra fields and sub-tables is migrated and keeps them", async () => {
	const h = home(CTX_TABLE('startup_timeout_sec = 60\n[mcp_servers.context7.tools.resolve]\napproval_mode = "prompt"\n'));
	const report = await sanitizeConfig(h, PLUGINS);
	expect(report.migrated).toEqual(["context7"]);
	const text = readFileSync(join(h, "config.toml"), "utf8");
	expect(text).not.toContain(CTX);
	const ctx = (parse(text) as Tree).mcp_servers.context7;
	expect(ctx?.startup_timeout_sec).toBe(60);
	expect(ctx?.tools).toEqual({ resolve: { approval_mode: "prompt" } });
	expect(ctx?.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(readFileSync(join(h, ".env"), "utf8")).toContain(CTX);
});

test("a key ending with an odd number of backslashes stays in the table and the server is named", async () => {
	const h = home(CTX_TABLE("").replace(CTX, "FAKE\\\\\\\\\\\\\\\\\\\\"));
	const before = readFileSync(join(h, "config.toml"), "utf8");
	const report = await sanitizeConfig(h, PLUGINS);
	expect(parse(before)).toBeDefined();
	expect(report.leftInPlace).toEqual(["context7"]);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(before);
	expect(existsSync(join(h, ".env"))).toBe(false);
});
