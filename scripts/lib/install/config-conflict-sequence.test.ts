/**
 * config-conflict-sequence.test.ts — the whole runner sequence when config.toml and .env hold
 * DIFFERENT values for one key: sanitize (table stays, name reported) → backup → MCP step
 * (server selected: table rewritten as a reference). The .env value is the one used afterwards;
 * the config.toml value survives only in the timestamped backup; the log says exactly that.
 * Fake keys only; temp CODEX_HOME only.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clackPromptsMock } from "./clack-prompts-mock";
import { CTX, OLD_BLOCK, cleanHomes, home } from "./config-sanitize-fixtures";

const warnings: string[] = [];
mock.module("@clack/prompts", () =>
	clackPromptsMock({ log: { step() {}, info() {}, success() {}, error() {}, warn: (m: unknown) => void warnings.push(String(m)) } } as never),
);
afterEach(() => {
	cleanHomes();
	warnings.length = 0;
	mock.restore();
});

const { sanitizeConfig } = await import("./config-sanitize");
const { logSanitizeReport } = await import("./config-sanitize-log");
const { backupConfig } = await import("./backup");
const { configureMcpServers } = await import("./mcp-configurator");
const { loadEnvFile } = await import("./env-file");
const PLUGINS = join(import.meta.dir, "..", "..", "..", "plugins");

test("conflict: .env wins once selected, the other value stays only in the timestamped backup, the log says so", async () => {
	const h = home(OLD_BLOCK);
	writeFileSync(join(h, ".env"), 'export CONTEXT7_API_KEY="FAKE-env-wins-9999"\n', { mode: 0o600 });
	const report = await sanitizeConfig(h);
	logSanitizeReport(report);
	await backupConfig(h); // the runner's own snapshot, before the MCP step
	await configureMcpServers(h, PLUGINS, new Set(["context7", "exa", "magic", "gemini-design"]));

	const final = readFileSync(join(h, "config.toml"), "utf8");
	expect(final).not.toContain(CTX);
	expect(final).toContain('env_vars = ["CONTEXT7_API_KEY"]');
	expect(loadEnvFile(h).CONTEXT7_API_KEY).toBe("FAKE-env-wins-9999");
	const stamped = readdirSync(h).filter((f) => /^config\.toml\.bak\.\d/.test(f));
	expect(stamped.length).toBeGreaterThan(0);
	expect(stamped.some((f) => readFileSync(join(h, f), "utf8").includes(CTX))).toBe(true);

	const message = warnings.join("\n");
	expect(message).toContain("CONTEXT7_API_KEY");
	expect(message).toContain(".env");
	expect(message).toMatch(/timestamped backup/);
	expect(message).toMatch(/put it in \.env/i);
	expect(message).not.toContain("stays in clear");
	expect(message).not.toContain(CTX);
	expect(message).not.toContain("FAKE-env-wins-9999");
});
