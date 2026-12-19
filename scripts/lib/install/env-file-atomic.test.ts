/**
 * env-file-atomic.test.ts — saveEnvFile writes through a temp file beside the REAL target (symlink
 * resolved), mode 0600, then renames: a failed write leaves the old file whole and names `.env`.
 * A value ending with an odd number of backslashes is not storable (it corrupts the next line for Codex).
 */
import { afterEach, expect, test } from "bun:test";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isEnvStorable, loadEnvFile, saveEnvFile } from "./env-file";

const dirs: string[] = [];
const tmp = (): string => {
	const dir = mkdtempSync(join(tmpdir(), "codex-envatomic-"));
	dirs.push(dir);
	return dir;
};
afterEach(() => {
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

test("a symlinked .env stays a link, its target is rewritten (0600), no temp file is left", () => {
	const h = tmp();
	const dot = join(h, "dotfiles");
	mkdirSync(dot);
	const target = join(dot, "codex-env");
	writeFileSync(target, 'export OTHER="keep"\n', { mode: 0o644 });
	symlinkSync(target, join(h, ".env"));
	saveEnvFile(h, { OTHER: "keep", EXA_API_KEY: "FAKE-1" });
	expect(lstatSync(join(h, ".env")).isSymbolicLink()).toBe(true);
	expect(readFileSync(target, "utf8")).toContain('export EXA_API_KEY="FAKE-1"');
	expect(statSync(target).mode & 0o777).toBe(0o600);
	expect(readdirSync(dot)).toEqual(["codex-env"]);
});

test("a failed write leaves the previous .env whole and the error names .env, never a value", () => {
	const h = tmp();
	writeFileSync(join(h, ".env"), 'export OTHER="keep"\n', { mode: 0o600 });
	mkdirSync(join(h, `.env.${process.pid}.tmp`)); // the temp path is taken by a folder: the write cannot happen
	let message = "";
	try {
		saveEnvFile(h, { OTHER: "keep", EXA_API_KEY: "FAKE-SECRET-VALUE" });
	} catch (error) {
		message = (error as Error).message;
	}
	expect(message).toContain(".env");
	expect(message).not.toContain("FAKE-SECRET-VALUE");
	expect(readFileSync(join(h, ".env"), "utf8")).toBe('export OTHER="keep"\n');
});

test("an odd number of trailing backslashes is not storable, an even number is", () => {
	expect(isEnvStorable("FAKE\\")).toBe(false);
	expect(isEnvStorable("FAKE\\\\\\")).toBe(false);
	expect(isEnvStorable("FAKE\\\\")).toBe(true);
	expect(isEnvStorable("FAKE\\mid")).toBe(true);
	const h = tmp();
	expect(() => saveEnvFile(h, { EXA_API_KEY: "FAKE\\" })).toThrow(/EXA_API_KEY/);
	saveEnvFile(h, { EXA_API_KEY: "FAKE\\\\" });
	expect(loadEnvFile(h).EXA_API_KEY).toBe("FAKE\\\\");
});
