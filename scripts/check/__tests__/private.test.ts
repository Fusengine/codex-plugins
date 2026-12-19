/**
 * Tests for scripts/check/private.ts in a throwaway git repository whose user is
 * invented. Samples are built from pieces, so this file holds nothing to flag.
 */
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { identityDetectors } from "../lib/identity";
import { HOME_PATH, scanText } from "../lib/private-scan";
import { readSecretPatterns } from "../lib/secret-patterns";

const CLI = join(import.meta.dir, "../private.ts");
const PATTERNS = join(import.meta.dir, "../../../plugins/security-expert/skills/security-scan/references/secrets-patterns.md");
const MANIFEST = ".agents/plugins/marketplace.json";
const TOKEN =["ghp", "a1B2c3D4e5".repeat(4).slice(0, 36)].join("_");
const homePath = (name: string) => ["", "Users", name, "notes.md"].join("/");
let root: string;

beforeEach(() => {
	root = realpathSync(mkdtempSync(join(tmpdir(), "check-private-")));
	git("init", "-q");
	git("config", "user.name", "Zorblat Quennevar");
	git("config", "user.email", "zq.contact@corp.example");
	put(MANIFEST, '{ "author": { "name": "Corp", "email": "hello@corp.example" } }');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function git(...args: string[]): void {
	Bun.spawnSync(["git", ...args], { cwd: root });
}
function put(path: string, text: string | Uint8Array): void {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), text);
}
function cli(args: string[] = [], env: Record<string, string> = {}) {
	const run = Bun.spawnSync(["bun", CLI, ...args], { cwd: root, env: { ...process.env, ...env } });
	return { code: run.exitCode, out: run.stdout.toString() + run.stderr.toString() };
}

describe("detectors", () => {
	const identity = { name: "Zorblat Quennevar", email: "zq.contact@corp.example", account: "zorbq", home: "/x/zqhome", extra: ["Blue Team"], company: ["Corp"] };
	const kinds = (text: string) => scanText(text, identityDetectors(identity)).map((f) => f.kind);

	test.each([
		["by ZORBLAT", ["git name"]], ["quennevar/repo", ["git name"]], ["zq.contact@corp.example", ["git email"]],
		["owner: zorbq", ["account name"]], ["-x-zqhome-", ["home folder"]], ["the blue team", ["extra word"]],
		["zorblatting corp hello@corp.example", []],
	])("%s", (text, expected) => {
		expect(kinds(text)).toEqual(expected);
	});
	test("accents do not hide a name", () => {
		const accented = identityDetectors({ ...identity, name: "Zélor Quennevar" });
		for (const text of ["Zélor", "Zélor".normalize("NFD"), "zelor"]) expect(scanText(text, accented)).toHaveLength(1);
	});
	test.each([
		[homePath("someone"), 1], [["", "Users", "someone"].join("/"), 1], [`-I${homePath("someone")}`, 1],
		[`"a\\n${homePath("someone")}"`, 1], [["C:", "Users", "someone", "x"].join("\\"), 1], [homePath("you"), 0], [homePath("demo"), 0], [homePath("forge"), 0],
		[["", "home", "x", "f"].join("/"), 0], [`"$D"${["", "home", "sessions", "f"].join("/")}`, 0],
		[["", "home", "someone", "x"].join("/"), 1], ["/home/Hero.astro", 0], ["src/home/someone/x", 0],
	])("home path %#", (text, expected) => {
		expect(scanText(text, [HOME_PATH])).toHaveLength(expected);
	});
	test("a company name or address used as git identity is allowed", () => {
		const company = { ...identity, name: "Corp", email: "hello@corp.example", company: ["Corp", "hello@corp.example"] };
		expect(scanText("Corp hello@corp.example", identityDetectors(company))).toEqual([]);
	});
	test("reads the token formats from the security skill", () => {
		const patterns = readSecretPatterns(readFileSync(PATTERNS, "utf8"));
		expect(patterns.map((p) => p.kind)).toContain("token github-token");
		expect(scanText(`a\nkey ${TOKEN}`, patterns)).toEqual([{ line: 2, kind: "token github-token" }]);
	});
	test("leaves example values out, not real-looking ones", () => {
		const patterns = readSecretPatterns(readFileSync(PATTERNS, "utf8"));
		const count = (text: string) => scanText(text, patterns).length;
		const url = (password: string) => ["postgres", "//db", `${password}@host/x`].join(":");
		const key = (body: string) => `-----BEGIN ${"PRIVATE KEY"}-----\n${body}`;
		for (const example of ["mypassword42", "<password>", "[YOUR-PASSWORD]", "$DB_PASSWORD", "test", "__PASSWORD__"]) expect(count(url(example))).toBe(0);
		for (const real of ["gT7q$k2Lw", "Kz9compassQv7x", "Pass8fQ2mZ", "Kz9vQ71234", "K[z9]pQ"]) expect(count(url(real))).toBe(1);
		const azure = "DefaultEndpointsProtocol=https;AccountName=yourstore;AccountKey=";
		expect(count(`${azure}<key>`)).toBe(0);
		expect(count(`${azure}${"aB3+".repeat(20)}`)).toBe(1);
		expect(count(key("..."))).toBe(0);
		expect(count(key("MIIEvQ".repeat(8)))).toBe(1);
		expect(count(key(`Proc-Type: 4,ENCRYPTED\nDEK-Info: AES-128-CBC,00\n\n${"MIIEvQ".repeat(8)}`))).toBe(1);
		expect(count(["ghp", "x".repeat(36)].join("_"))).toBe(0);
	});
});

describe("cli", () => {
	test("exit 0 and one line on a clean repository", () => {
		put("a.md", `${homePath("you")} hello@corp.example Corp`);
		const run = cli();
		expect(run.code).toBe(0);
		expect(run.out.trim().split("\n")).toHaveLength(1);
	});
	test("reports tracked and untracked files by line and kind, never the value", () => {
		put("a.md", `x\nby Zorblat\n${homePath("someone")}`);
		git("add", "a.md");
		put("b.ts", `const t = "${TOKEN}";`);
		put(".gitignore", "ignored.md");
		put("ignored.md", "Zorblat");
		const run = cli();
		expect(run.code).toBe(1);
		expect(run.out).toMatch(/git name +a\.md:2\n/);
		expect(run.out).toMatch(/home path +a\.md:3\n/);
		expect(run.out).toMatch(/token github-token +b\.ts:1\n/);
		expect(run.out).not.toMatch(/zorblat|someone|ghp|ignored/i);
	});
	test("vendored upstream docs skip the generic detectors, never the identity ones", () => {
		put("plugins/nextjs-expert/skills/prisma-7/a.md", `${homePath("someone")} ${TOKEN}`);
		expect(cli().code).toBe(0);
		put("plugins/nextjs-expert/skills/prisma-7/b.md", "by Zorblat");
		const run = cli();
		expect(run.code).toBe(1);
		expect(run.out).toMatch(/git name +plugins\/nextjs-expert\/skills\/prisma-7\/b\.md:1\n/);
		expect(run.out).not.toContain("a.md");
	});
	test("extra words come from PRIVATE_WORDS", () => {
		put("a.md", "Blue Team");
		expect(cli().code).toBe(0);
		expect(cli([], { PRIVATE_WORDS: "other, blue team" }).code).toBe(1);
	});
	test("--staged reads the staged content only", () => {
		put("a.md", "Zorblat");
		git("add", "a.md");
		put("a.md", "clean");
		put("b.md", "Zorblat");
		const run = cli(["--staged"]);
		expect(run.code).toBe(1);
		expect(run.out).toContain("a.md:1");
		expect(run.out).not.toContain("b.md");
	});
	test("the whole scan also reads staged content that differs from the disk", () => {
		put("a.md", "Zorblat");
		git("add", "a.md");
		put("a.md", "clean");
		expect(cli().out).toContain("a.md:1");
	});
	test("reads the target of a link, on disk and staged", () => {
		symlinkSync(homePath("someone"), join(root, "link"));
		expect(cli().out).toContain("link:1");
		git("add", "link");
		expect(cli(["--staged"]).out).toContain("link:1");
	});
	test("uses author.name when user.name is not set", () => {
		git("config", "--unset", "user.name");
		git("config", "author.name", "Mirbolax Teveno");
		put("a.md", "Mirbolax");
		expect(cli([], { GIT_CONFIG_GLOBAL: "/dev/null" }).code).toBe(1);
	});
	test("nothing read is an error, nothing staged is clean", () => {
		rmSync(join(root, ".agents"), { recursive: true });
		expect(cli().code).toBe(2);
		expect(cli(["--staged"]).code).toBe(0);
	});
	test("errors do not show the value", () => {
		put(MANIFEST, "{ Zorblat }");
		const run = cli();
		expect(run.code).toBe(2);
		expect(run.out).not.toContain("Zorblat");
		expect(cli([join(homedir(), "no-such-file")]).out).not.toContain(homedir());
	});
	test("paths limit the scan, an unknown path is an error", () => {
		put("docs/a.md", "Zorblat");
		put("src/b.md", "fine");
		expect(cli(["src"]).code).toBe(0);
		expect(cli(["docs/a.md"]).code).toBe(1);
		expect(cli(["nope"]).code).toBe(2);
	});
	test("binary files are counted, not read", () => {
		put("a.bin", new Uint8Array([0, 1, 2]));
		expect(cli().out).toContain("1 binary");
	});
	test("a binary file holding the home folder name is reported", () => {
		put("a.bin", Buffer.concat([Buffer.from([0]), Buffer.from("/x/zqhome/f")]));
		const run = cli([], { HOME: "/x/zqhome" });
		expect(run.code).toBe(1);
		expect(run.out).toMatch(/home folder +a\.bin \(binary\)\n/);
		expect(cli().code).toBe(0);
	});
	test("a generic home folder name is not looked for in binary files", () => {
		put("a.bin", Buffer.concat([Buffer.from([0]), Buffer.from("/root/f")]));
		expect(cli([], { HOME: "/root" }).code).toBe(0);
	});
});
