/**
 * env-file-quoting.test.ts — a value written to .env must be read back unchanged by loadEnvFile and
 * by every shell that loads the file (bash and zsh source it, fish goes through our own loader).
 * Codex reads it with dotenvy: same rules for `$` and `\` as a shell. Fake values, temp homes only.
 */
import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isEnvStorable, loadEnvFile, saveEnvFile, unreliableEnvNames } from "./env-file";

const dirs: string[] = [];
const FISH_LOADER = join(import.meta.dir, "..", "..", "env-shell", "codex-env.fish");

function home(content?: string): string {
	const dir = mkdtempSync(join(tmpdir(), "codex-env-quoting-"));
	dirs.push(dir);
	if (content !== undefined) writeFileSync(join(dir, ".env"), content, { mode: 0o600 });
	return dir;
}
const raw = (dir: string): string => readFileSync(join(dir, ".env"), "utf8");

afterEach(() => {
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const STORABLE = ["FAKE-simple_1", "FAKE$HOME", "FAKE\\d\\n", 'FAKE"q', "FAKE`id`", "FAKE'q", "FAKE#1", "FAKE a b", "FAKE=x&y;z|(!)*~", "~FAKE", '"FAKE"', "FAKE\\\\"];
// a trailing odd run of backslashes escapes the closing quote or the newline for Codex's reader (measured by the challenger)
const NOT_STORABLE = ["FAKE'$a", "FAKE'\\", "FAKE #1", "'FAKE'", "FAKE\nb", "FAKE\tb", "FAKE\\", "FAKE\\\\\\"];

const SHELLS: Array<[string, string[]]> = [
	["bash", ["--noprofile", "--norc", "-c", '. "$CODEX_HOME/.env"; printf %s "$FAKE_KEY"']],
	["zsh", ["-f", "-c", '. "$CODEX_HOME/.env"; printf %s "$FAKE_KEY"']],
	["fish", ["--no-config", "-c", `source "${FISH_LOADER}"; printf %s "$FAKE_KEY"`]],
];

test("loadEnvFile reads back every storable value, new line or existing line of any style", () => {
	for (const value of STORABLE) {
		expect(isEnvStorable(value)).toBe(true);
		for (const line of [undefined, 'export FAKE_KEY="old"\n', "FAKE_KEY='old'\n", "FAKE_KEY=old\n"]) {
			const h = home(line);
			saveEnvFile(h, { FAKE_KEY: value });
			expect(loadEnvFile(h).FAKE_KEY).toBe(value);
			expect(unreliableEnvNames(h).size).toBe(0);
		}
	}
});

for (const [shell, args] of SHELLS) {
	test.skipIf(Bun.which(shell) === null)(`${shell} reads back every storable value`, () => {
		for (const value of STORABLE) {
			const h = home();
			saveEnvFile(h, { FAKE_KEY: value });
			const run = Bun.spawnSync([Bun.which(shell) as string, ...args], { env: { PATH: process.env.PATH ?? "", HOME: h, CODEX_HOME: h } });
			expect(run.stdout.toString()).toBe(value);
		}
	});
}

test("values some reader would alter are not storable", () => {
	for (const value of NOT_STORABLE) expect(isEnvStorable(value)).toBe(false);
});

test("a value no quoting can hold is refused before any write, the error names the variable only", () => {
	const h = home('export A="1"\n');
	expect(() => saveEnvFile(h, { A: "1", FAKE_KEY: "FAKE'$a" })).toThrow(/^FAKE_KEY holds characters/);
	expect(raw(h)).toBe('export A="1"\n');
});

test("simple values keep the form written so far; a line whose value does not change is kept byte for byte", () => {
	const before = `# c\r\nexport CRLF="x"\r\nOLD="FAKE$a\\d"\n  indented="y"\nBARE=z # note\n`;
	const h = home(before);
	saveEnvFile(h, { ...loadEnvFile(h), NEW: "simple" });
	expect(raw(h)).toBe(`${before}export NEW="simple"\n`);
});

test("CRLF lines are read without the \\r, and updated in place", () => {
	const h = home('export A="1"\r\nB=2\r\n');
	expect(loadEnvFile(h)).toEqual({ A: "1", B: "2" });
	saveEnvFile(h, { A: "1", B: "3" });
	expect(raw(h)).toBe('export A="1"\r\nB=3\n');
});

test("names Codex reads differently are listed, the last line of a name wins", () => {
	const h = home('A="FAKE$a"\nB = "x"\nC="ok"\nD="a\\d"\nD=\'a\\d\'\nE=x y\n# F="$f"\n');
	expect([...unreliableEnvNames(h)].sort()).toEqual(["A", "B", "E"]);
});
