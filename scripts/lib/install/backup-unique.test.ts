/**
 * backup-unique.test.ts — a timestamped backup is never overwritten (exclusive create, a suffix when the
 * name is taken, whatever the clock does), `backupConfig` returns the path it really wrote (the one shown to
 * the user) or undefined when it could not write, and the rolling config.toml.bak stays a rolling copy.
 */
import { afterEach, expect, mock, setSystemTime, test } from "bun:test";
import { chmodSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { clackPromptsMock } from "./clack-prompts-mock";
import { cleanHomes, home } from "./config-sanitize-fixtures";

const logs: string[] = [];
const note = (m: unknown): void => void logs.push(String(m));
mock.module("@clack/prompts", () => clackPromptsMock({ log: { step: note, info: note, success: note, error: note, warn: note } } as never));
afterEach(() => {
	setSystemTime();
	cleanHomes();
	logs.length = 0;
});

const { backupConfig } = await import("./backup");
const stamped = (h: string): string[] => readdirSync(h).filter((f) => f.startsWith("config.toml.bak.")).sort();

test("several backups in one second, with a frozen clock, give distinct files with the right content each", async () => {
	setSystemTime(new Date("2026-03-04T05:06:07Z"));
	const h = home("model = \"m\"\n");
	const first = await backupConfig(h);
	const second = await backupConfig(h, "# second\n");
	const third = await backupConfig(h, "# third\n");
	const paths = [first, second, third];
	expect(new Set(paths).size).toBe(3);
	expect(paths.every((path) => path !== undefined && path.startsWith(join(h, "config.toml.bak.")))).toBe(true);
	expect(readFileSync(first as string, "utf8")).toBe("model = \"m\"\n");
	expect(readFileSync(second as string, "utf8")).toBe("# second\n");
	expect(readFileSync(third as string, "utf8")).toBe("# third\n");
	for (const path of paths) expect(statSync(path as string).mode & 0o777).toBe(0o600);
	expect(readFileSync(join(h, "config.toml.bak"), "utf8")).toBe("# third\n"); // the rolling copy still rolls
	expect(stamped(h).length).toBe(3);
});

test("a clock that goes backwards never overwrites an earlier backup", async () => {
	const h = home("a = 1\n");
	setSystemTime(new Date("2026-03-04T05:06:07Z"));
	const first = await backupConfig(h, "# first\n");
	setSystemTime(new Date("2026-03-04T05:00:00Z"));
	const second = await backupConfig(h, "# second\n");
	setSystemTime(new Date("2026-03-04T05:06:07Z"));
	const third = await backupConfig(h, "# third\n");
	expect(new Set([first, second, third]).size).toBe(3);
	expect(readFileSync(first as string, "utf8")).toBe("# first\n");
	expect(readFileSync(third as string, "utf8")).toBe("# third\n");
});

test("a file already holding the timestamp name is kept as it is", async () => {
	setSystemTime(new Date("2026-03-04T05:06:07Z"));
	const h = home("a = 1\n");
	const taken = join(h, "config.toml.bak.2026-03-04T05-06-07");
	writeFileSync(taken, "old\n");
	const path = await backupConfig(h);
	expect(path).not.toBe(taken);
	expect(readFileSync(taken, "utf8")).toBe("old\n");
	expect(readFileSync(path as string, "utf8")).toBe("a = 1\n");
});

test("the path returned is the one shown to the user", async () => {
	const h = home("a = 1\n");
	const path = await backupConfig(h);
	expect(logs.some((l) => l.includes(path as string))).toBe(true);
	expect(basename(path as string).startsWith("config.toml.bak.")).toBe(true);
});

test("no config.toml: nothing written, undefined, no warning", async () => {
	const h = home();
	expect(await backupConfig(h)).toBeUndefined();
	expect(readdirSync(h)).toEqual([]);
	expect(logs).toEqual([]);
});

test("a copy that cannot be written (read-only folder) returns undefined and says so", async () => {
	const h = home("a = 1\n");
	chmodSync(h, 0o500);
	try {
		expect(await backupConfig(h)).toBeUndefined();
	} finally {
		chmodSync(h, 0o700);
	}
	expect(logs.some((l) => /backup failed/.test(l))).toBe(true);
	expect(stamped(h)).toEqual([]);
});

test("a rolling copy that cannot be written returns undefined too (the named copy is not trusted alone)", async () => {
	const h = home("a = 1\n");
	mkdirSync(join(h, "config.toml.bak"));
	expect(await backupConfig(h)).toBeUndefined();
	expect(logs.some((l) => /backup failed/.test(l))).toBe(true);
});
