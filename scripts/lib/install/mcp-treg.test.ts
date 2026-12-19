/**
 * mcp-treg.test.ts — Treg is offered unchecked, with an optional key, and the
 * token VALUE never reaches config.toml: only the variable NAME is written
 * (`bearer_token_env_var`, learn.chatgpt.com/docs/extend/mcp). Runs on a temp
 * CODEX_HOME, never the real one.
 */
import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { configureMcpServers } from "./mcp-configurator";
import { MCP_CATALOG } from "./mcp-catalog";

const FAKE_TOKEN = "treg-FAKE-token-0123456789";
const dirs: string[] = [];

function temp(): string {
	const dir = mkdtempSync(join(tmpdir(), "codex-treg-"));
	dirs.push(dir);
	return dir;
}

afterEach(() => {
	delete process.env.TREG_TOKEN;
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

test("catalog: treg is optional-key, never preselected even with a token", () => {
	const meta = MCP_CATALOG.treg;
	expect(meta?.default).toBe(false);
	expect(meta?.requiresApiKey).toBe(false);
	expect(meta?.optionalApiKey).toBe(true);
	expect(meta?.apiKeyEnv).toBe("TREG_TOKEN");
	expect(meta?.server?.url).toBe("https://treg.to/mcp/");
	expect(JSON.stringify(meta)).not.toContain(FAKE_TOKEN);
});

test("with a token in .env: config.toml holds the variable name, never the value", async () => {
	const home = temp();
	writeFileSync(join(home, ".env"), `export TREG_TOKEN="${FAKE_TOKEN}"\n`, { mode: 0o600 });
	await configureMcpServers(home, temp(), new Set(["treg"]));
	const toml = readFileSync(join(home, "config.toml"), "utf8");
	expect(toml).toContain("[mcp_servers.treg]");
	expect(toml).toContain('url = "https://treg.to/mcp/"');
	expect(toml).toContain('bearer_token_env_var = "TREG_TOKEN"');
	expect(toml).not.toContain(FAKE_TOKEN);
});

test("with a token only in process.env: still the name, never the value", async () => {
	const home = temp();
	process.env.TREG_TOKEN = FAKE_TOKEN;
	await configureMcpServers(home, temp(), new Set(["treg"]));
	const toml = readFileSync(join(home, "config.toml"), "utf8");
	expect(toml).toContain('bearer_token_env_var = "TREG_TOKEN"');
	expect(toml).not.toContain(FAKE_TOKEN);
});

test("without a token: no bearer line (browser sign-in), url only", async () => {
	const home = temp();
	await configureMcpServers(home, temp(), new Set(["treg"]));
	const toml = readFileSync(join(home, "config.toml"), "utf8");
	expect(toml).toContain('url = "https://treg.to/mcp/"');
	expect(toml).not.toContain("bearer_token_env_var");
});

test("not selected: treg is not written", async () => {
	const home = temp();
	await configureMcpServers(home, temp(), new Set(["context7"]));
	expect(() => readFileSync(join(home, "config.toml"), "utf8")).toThrow();
});
