/**
 * config-sanitize.test.ts — first step of the installer on an EXISTING config.toml: the
 * `untrusted` approval policy Codex 0.179 refuses is removed, backups are safe, a failing .env
 * write leaves config.toml untouched. Fake keys only; temp CODEX_HOME only.
 */
import { afterEach, expect, test } from "bun:test";
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sanitizeConfig } from "./config-sanitize";
import { ALL, CTX, OLD_BLOCK, cleanHomes, everything, home } from "./config-sanitize-fixtures";

afterEach(cleanHomes);

test("no config.toml: nothing is created", async () => {
	const h = home();
	const report = await sanitizeConfig(h);
	expect(report.changed).toBe(false);
	expect(existsSync(join(h, "config.toml"))).toBe(false);
	expect(existsSync(join(h, ".env"))).toBe(false);
});

test("untrusted is removed in root and profiles, trust_level is kept, a backup precedes the write", async () => {
	const h = home('approval_policy = "untrusted"\n[profiles.p]\napproval_policy = "untrusted"\n[projects."/r"]\ntrust_level = "untrusted"\n');
	const report = await sanitizeConfig(h);
	expect(report.removedUntrusted).toBe(2);
	const text = readFileSync(join(h, "config.toml"), "utf8");
	expect(text).not.toMatch(/approval_policy/);
	expect(text).toContain('trust_level = "untrusted"');
	expect(readdirSync(h).some((f) => f.startsWith("config.toml.bak"))).toBe(true);
});

test("new backups never hold a migrated key and are 0600", async () => {
	const h = home(OLD_BLOCK);
	await sanitizeConfig(h);
	const backups = readdirSync(h).filter((f) => f.startsWith("config.toml.bak"));
	expect(backups.length).toBeGreaterThan(0);
	for (const b of backups) {
		for (const v of ALL) expect(readFileSync(join(h, b), "utf8")).not.toContain(v);
		expect(statSync(join(h, b)).mode & 0o777).toBe(0o600);
	}
	expect(everything(h)).not.toContain(CTX);
});

test("a second run changes nothing", async () => {
	const h = home(OLD_BLOCK);
	await sanitizeConfig(h);
	const first = readFileSync(join(h, "config.toml"), "utf8");
	const report = await sanitizeConfig(h);
	expect(report.changed).toBe(false);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(first);
});

test("a failing .env write leaves config.toml byte-identical and the error names no value", async () => {
	const src = `model = "m"\n\n${OLD_BLOCK}`;
	const h = home(src);
	mkdirSync(join(h, ".env")); // a directory: the write must fail
	let message = "";
	try {
		await sanitizeConfig(h);
	} catch (error) {
		message = (error as Error).message;
	}
	expect(message).not.toBe("");
	for (const v of ALL) expect(message).not.toContain(v);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(src);
	expect(readdirSync(h).filter((f) => f.startsWith("config.toml.bak")).length).toBe(0);
});

test("old timestamped config.toml.bak.* holding a clear key are listed by path, never deleted or rewritten", async () => {
	const h = home(OLD_BLOCK);
	const stale = join(h, "config.toml.bak.2026-01-01T00-00-00");
	writeFileSync(stale, OLD_BLOCK, { mode: 0o644 });
	writeFileSync(join(h, "config.toml.bak.2026-01-02T00-00-00"), 'model = "m"\n');
	chmodSync(stale, 0o644);
	const report = await sanitizeConfig(h);
	expect(report.staleBackups.map((b) => b.path)).toEqual([stale]);
	expect(report.staleBackups[0]?.servers).toContain("context7");
	expect(readFileSync(stale, "utf8")).toBe(OLD_BLOCK);
	expect(statSync(stale).mode & 0o777).toBe(0o644);
	expect(JSON.stringify(report)).not.toContain(CTX);
});

test("the stable config.toml.bak is listed too, then rotated by the normal backup (clean copy)", async () => {
	const h = home(OLD_BLOCK);
	writeFileSync(join(h, "config.toml.bak"), OLD_BLOCK);
	const report = await sanitizeConfig(h);
	expect(report.staleBackups.map((b) => b.path)).toEqual([join(h, "config.toml.bak")]);
	expect(readFileSync(join(h, "config.toml.bak"), "utf8")).not.toContain(CTX);
});

test("a symlinked config.toml stays a symlink and its real target is the file cleaned", async () => {
	const h = home();
	const dotfiles = join(h, "dotfiles");
	mkdirSync(dotfiles);
	const target = join(dotfiles, "codex.toml");
	writeFileSync(target, `approval_policy = "untrusted"\n${OLD_BLOCK}`, { mode: 0o640 });
	symlinkSync(target, join(h, "config.toml"));
	const report = await sanitizeConfig(h);
	expect(report.changed).toBe(true);
	expect(lstatSync(join(h, "config.toml")).isSymbolicLink()).toBe(true);
	expect(readlinkSync(join(h, "config.toml"))).toBe(target);
	const cleaned = readFileSync(target, "utf8");
	for (const v of ALL) expect(cleaned).not.toContain(v);
	expect(cleaned).not.toContain("untrusted");
	expect(statSync(target).mode & 0o777).toBe(0o640);
	expect(readdirSync(dotfiles)).toEqual(["codex.toml"]); // no temp file left behind
});

test("backups end 0600 even under umask 0 and over a pre-existing 0644 backup", async () => {
	const h = home(OLD_BLOCK);
	writeFileSync(join(h, "config.toml.bak"), "old\n");
	chmodSync(join(h, "config.toml.bak"), 0o644);
	const previous = process.umask(0);
	try {
		await sanitizeConfig(h);
	} finally {
		process.umask(previous);
	}
	const baks = readdirSync(h).filter((f) => f.startsWith("config.toml.bak"));
	expect(baks.length).toBeGreaterThanOrEqual(2);
	for (const f of baks) expect(statSync(join(h, f)).mode & 0o777).toBe(0o600);
	expect(readFileSync(join(h, "config.toml.bak"), "utf8")).not.toContain("old");
});

test("keys outside the catalogue and unrelated tables are never touched", async () => {
	const src = '[mcp_servers.mine]\ncommand = "x"\n[mcp_servers.mine.env]\nTOKEN = "FAKE-user-token"\n';
	const h = home(src);
	const report = await sanitizeConfig(h);
	expect(report.changed).toBe(false);
	expect(readFileSync(join(h, "config.toml"), "utf8")).toBe(src);
});
