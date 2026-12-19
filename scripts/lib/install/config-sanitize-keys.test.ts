/**
 * config-sanitize-keys.test.ts — clear API keys of catalogue servers move to $CODEX_HOME/.env
 * and their tables become references (names only). Same value or absent from .env: migrate;
 * a different value: neither side is overwritten. Fake keys only; temp CODEX_HOME only.
 */
import { afterEach, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { sanitizeConfig } from "./config-sanitize";
import { configureMcpServers } from "./mcp-configurator";
import { ALL, CTX, END, EXA, GEM, MAGIC, OLD_BLOCK, SERPER, START, cleanHomes, home } from "./config-sanitize-fixtures";
import { loadEnvFile } from "./env-file";

afterEach(cleanHomes);

type Tree = { model?: string; mcp_servers: Record<string, Record<string, unknown>> };

test("clear keys move to .env, tables become references, no fake value remains anywhere", async () => {
	const h = home(`model = "m"\n\n${OLD_BLOCK}`);
	const report = await sanitizeConfig(h);
	expect(report.migrated.sort()).toEqual(["context7", "exa", "gemini-design", "magic", "serper-search"]);
	const text = readFileSync(join(h, "config.toml"), "utf8");
	for (const v of ALL) expect(text).not.toContain(v);
	const env = loadEnvFile(h);
	expect([env.CONTEXT7_API_KEY, env.EXA_API_KEY, env.MAGIC_API_KEY, env.GEMINI_DESIGN_API_KEY, env.SERPER_API_KEY]).toEqual([CTX, EXA, MAGIC, GEM, SERPER]);
	expect(statSync(join(h, ".env")).mode & 0o777).toBe(0o600);
	const tree = parse(text) as Tree;
	expect(tree.model).toBe("m");
	expect(tree.mcp_servers.context7?.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(tree.mcp_servers.exa?.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
	expect(tree.mcp_servers.magic?.command).toBe("sh");
	expect(tree.mcp_servers["gemini-design"]?.env_vars).toEqual(["GEMINI_DESIGN_API_KEY"]);
	expect(text).toContain(START);
	expect(text).toContain(END);
	for (const v of ALL) expect(JSON.stringify(report)).not.toContain(v);
});

test("same value already in .env: migrated, the .env line is untouched", async () => {
	const h = home(OLD_BLOCK);
	writeFileSync(join(h, ".env"), `# mine\nexport CONTEXT7_API_KEY="${CTX}"\n`, { mode: 0o600 });
	await sanitizeConfig(h);
	expect(readFileSync(join(h, ".env"), "utf8")).toContain(`# mine\nexport CONTEXT7_API_KEY="${CTX}"`);
	expect(readFileSync(join(h, "config.toml"), "utf8")).not.toContain(CTX);
});

test("different value in .env: neither is overwritten, that table stays, the variable NAME is reported", async () => {
	const h = home(OLD_BLOCK);
	writeFileSync(join(h, ".env"), 'export CONTEXT7_API_KEY="FAKE-other-9999"\n', { mode: 0o600 });
	const report = await sanitizeConfig(h);
	expect(report.conflicts).toEqual(["CONTEXT7_API_KEY"]);
	expect(report.leftInPlace).toContain("context7");
	const text = readFileSync(join(h, "config.toml"), "utf8");
	expect(text).toContain(CTX);
	expect(loadEnvFile(h).CONTEXT7_API_KEY).toBe("FAKE-other-9999");
	for (const v of [EXA, MAGIC, GEM, SERPER]) expect(text).not.toContain(v);
	expect(JSON.stringify(report)).not.toContain(CTX);
	expect(JSON.stringify(report)).not.toContain("FAKE-other-9999");
});

test("a stale table of a server no longer selected (outside the markers) is migrated too", async () => {
	const h = home(`[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\n[mcp_servers.exa.http_headers]\n"x-api-key" = "${EXA}"\n\n[projects."/r"]\ntrust_level = "trusted"\n`);
	const report = await sanitizeConfig(h);
	expect(report.migrated).toEqual(["exa"]);
	const text = readFileSync(join(h, "config.toml"), "utf8");
	expect(text).not.toContain(EXA);
	expect(text).toContain('[projects."/r"]');
	expect(loadEnvFile(h).EXA_API_KEY).toBe(EXA);
});

test("a server unselected on a later run keeps its (clear) table: known gap, sanitize still migrates it next run", async () => {
	const h = home(OLD_BLOCK);
	await configureMcpServers(h, join(import.meta.dir, "..", "..", "..", "plugins"), new Set(["context7"]));
	const after = readFileSync(join(h, "config.toml"), "utf8");
	expect(after).toContain("[mcp_servers.exa]"); // the stale table is not dropped by the configurator
	expect(after).toContain(EXA);
	const report = await sanitizeConfig(h);
	expect(report.migrated).toContain("exa");
	expect(readFileSync(join(h, "config.toml"), "utf8")).not.toContain(EXA);
});

test("empty key entries written by an earlier run become references too", async () => {
	const h = home('[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp"]\n[mcp_servers.context7.env]\nCONTEXT7_API_KEY = ""\n');
	await sanitizeConfig(h);
	const tree = parse(readFileSync(join(h, "config.toml"), "utf8")) as Tree;
	expect(tree.mcp_servers.context7?.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(tree.mcp_servers.context7?.env).toBeUndefined();
	expect(existsSync(join(h, ".env"))).toBe(false);
});

test("a literal ${VAR} placeholder is not a value: never copied to .env, the table still becomes a reference", async () => {
	const h = home('[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\n[mcp_servers.exa.http_headers]\n"x-api-key" = "${EXA_API_KEY}"\n');
	const report = await sanitizeConfig(h);
	expect(report.migrated).toEqual(["exa"]);
	expect(existsSync(join(h, ".env"))).toBe(false);
	const tree = parse(readFileSync(join(h, "config.toml"), "utf8")) as Tree;
	expect(tree.mcp_servers.exa?.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
	expect(tree.mcp_servers.exa?.http_headers).toBeUndefined();
});

test("a placeholder next to a different .env value is no conflict, and a backup holding only a placeholder is not stale", async () => {
	const src = '[mcp_servers.exa]\nurl = "https://mcp.exa.ai/mcp"\n[mcp_servers.exa.http_headers]\n"x-api-key" = "${EXA_API_KEY}"\n';
	const h = home(src);
	writeFileSync(join(h, ".env"), 'export EXA_API_KEY="FAKE-env-exa"\n', { mode: 0o600 });
	writeFileSync(join(h, "config.toml.bak.2026-01-01T00-00-00"), src);
	const report = await sanitizeConfig(h);
	expect(report.conflicts).toEqual([]);
	expect(report.staleBackups).toEqual([]);
	expect(loadEnvFile(h).EXA_API_KEY).toBe("FAKE-env-exa");
});

test("a table with fields the installer never writes is left as it is and reported by name", async () => {
	const src = `[mcp_servers.context7]\ncommand = "npx"\nstartup_timeout_sec = 60\n[mcp_servers.context7.env]\nCONTEXT7_API_KEY = "${CTX}"\n`;
	const h = home(src);
	const report = await sanitizeConfig(h);
	expect(report.leftInPlace).toEqual(["context7"]);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(src);
});
