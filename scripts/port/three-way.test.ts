import { afterAll, beforeAll, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { GitRepo } from "./git-source";
import { run } from "./three-way";

let root: string;
let claude: string;
let codex: string;

function put(dir: string, rel: string, text: string, mode = 0o644): void {
	const p = join(dir, rel);
	mkdirSync(dirname(p), { recursive: true });
	writeFileSync(p, text, { mode });
}

function git(dir: string, ...args: string[]): void {
	const r = Bun.spawnSync(["git", "-C", dir, "-c", "user.email=t@t", "-c", "user.name=t", ...args]);
	if (r.exitCode !== 0) throw new Error(r.stderr.toString());
}

const lines = (n: number): string => Array.from({ length: n }, (_, i) => `line ${i + 1}`).join("\n") + "\n";
const SKILL = (extra: string, body: string): string => `---\nname: s\ndescription: "Use when X."\n${extra}---\n\n${body}\n`;

beforeAll(() => {
	root = mkdtempSync(join(tmpdir(), "port-test-"));
	claude = join(root, "claude");
	codex = join(root, "codex");
	for (const p of ["demo", "ai-pilot"]) {
		const c = join(claude, "plugins", p);
		put(c, ".claude-plugin/plugin.json", `{"name":"fuse-${p}"}\n`);
		put(c, "skills/s/SKILL.md", SKILL("user-invocable: false\n", "body one"));
		put(c, "docs/a.md", lines(8));
		put(c, "docs/gone.md", "going away\n");
		put(c, "docs/same.md", "same\n");
		put(c, "docs/conf.md", lines(5));
		put(c, "agents/x.md", "agent v1\n");
		put(c, "bin/old.bin", "\u0000\u0001\u0002");
	}
	git(claude, "init", "-q", "-b", "main");
	git(claude, "add", "-A");
	git(claude, "commit", "-q", "-m", "base");
	git(claude, "tag", "base");
	for (const p of ["demo", "ai-pilot"]) {
		const c = join(claude, "plugins", p);
		put(c, "skills/s/SKILL.md", SKILL("user-invocable: false\n", "body one\nbody two from claude"));
		put(c, "docs/a.md", `${lines(8).replace("line 7", "line 7 updated by claude")}see https://code.claude.com/docs\n`);
		rmSync(join(c, "docs/gone.md"));
		rmSync(join(c, "bin/old.bin"));
		put(c, "docs/new.md", "brand new\n");
		put(c, "docs/conf.md", lines(5).replace("line 3", "CLAUDE line 3"));
		put(c, "bin/run.sh", "#!/bin/sh\necho hi\n", 0o755);
		put(c, "agents/x.md", "agent v2\n");
	}
	git(claude, "add", "-A");
	git(claude, "commit", "-q", "-m", "head");
	for (const p of ["demo", "ai-pilot"]) {
		const k = join(codex, "plugins", p);
		put(k, ".codex-plugin/plugin.json", `{"name":"${p}"}\n`);
		put(k, "skills/s/SKILL.md", "---\nname: s\ndescription: Use when X.\n---\n\nCODEX-TUNED line\n\nbody one\n");
		put(k, "docs/a.md", lines(8).replace("line 2", "line 2\nCODEX-ONLY line"));
		put(k, "docs/gone.md", "going away\n");
		put(k, "bin/old.bin", "\u0000\u0001\u0002");
		put(k, "docs/same.md", "same\n");
		put(k, "docs/conf.md", lines(5).replace("line 3", "CODEX line 3"));
	}
	git(codex, "init", "-q", "-b", "main");
	git(codex, "add", "-A");
	git(codex, "commit", "-q", "-m", "codex");
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

const base = (): string[] => ["--source", claude, "--base", "base", "--head", "main", "--repo", codex, "--compare", "off"];

async function dry(plugin: string): Promise<Record<string, { status: string }>> {
	const json = join(root, `${plugin}.json`);
	await run([...base(), "--plugin", plugin, "--json", json], codex, () => {});
	const doc = JSON.parse(readFileSync(json, "utf8")) as { plugins: { entries: { claudePath: string; status: string }[] }[] };
	return Object.fromEntries((doc.plugins[0]?.entries ?? []).map((e) => [e.claudePath, e]));
}

test("dry run classifies every file", async () => {
	const e = await dry("demo");
	expect(e["docs/a.md"]?.status).toBe("clean");
	expect(e["docs/conf.md"]?.status).toBe("conflict");
	expect(e["docs/new.md"]?.status).toBe("new");
	expect(e["docs/gone.md"]?.status).toBe("deleted-upstream");
	expect(e["docs/same.md"]).toBeUndefined();
	expect(e["bin/old.bin"]?.status).toBe("deleted-upstream");
	expect(e["bin/run.sh"]?.status).toBe("new");
	expect(e["agents/x.md"]?.status).toBe("listed");
	expect(e["skills/s/SKILL.md"]?.status).toBe("clean");
	expect(existsSync(join(codex, "plugins/demo/docs/new.md"))).toBe(false);
});

test("--apply keeps Codex-only lines, writes clean+new, never conflicts, keeps exec bit", async () => {
	const conflicts = join(root, "conflicts");
	await run([...base(), "--plugin", "demo", "--apply", "--conflicts-dir", conflicts], codex, () => {});
	const a = readFileSync(join(codex, "plugins/demo/docs/a.md"), "utf8");
	expect(a).toContain("CODEX-ONLY line");
	expect(a).toContain("line 7 updated by codex"); // Claude delta, converted
	expect(readFileSync(join(codex, "plugins/demo/skills/s/SKILL.md"), "utf8")).toContain("CODEX-TUNED line");
	expect(readFileSync(join(codex, "plugins/demo/skills/s/SKILL.md"), "utf8")).toContain("body two from codex");
	expect(readFileSync(join(codex, "plugins/demo/docs/new.md"), "utf8")).toBe("brand new\n");
	expect(statSync(join(codex, "plugins/demo/bin/run.sh")).mode & 0o111).toBeGreaterThan(0);
	expect(readFileSync(join(codex, "plugins/demo/docs/conf.md"), "utf8")).toContain("CODEX line 3");
	expect(readFileSync(join(conflicts, "demo/docs/conf.md"), "utf8")).toContain("<<<<<<< codex");
	expect(existsSync(join(codex, "plugins/demo/docs/gone.md"))).toBe(true);
});

test("--delete-safe removes only unmodified upstream deletions", async () => {
	await run([...base(), "--plugin", "demo", "--apply", "--delete-safe"], codex, () => {});
	expect(existsSync(join(codex, "plugins/demo/docs/gone.md"))).toBe(false);
	expect(existsSync(join(codex, "plugins/demo/bin/old.bin"))).toBe(false);
});

test("review-only plugins are never applied", async () => {
	await run([...base(), "--plugin", "ai-pilot", "--apply"], codex, () => {});
	expect(existsSync(join(codex, "plugins/ai-pilot/docs/new.md"))).toBe(false);
});

test("--verify: kept Codex line passes, one lost line fails with file:line", async () => {
	const out: string[] = [];
	const args = [...base(), "--plugin", "demo", "--verify", "--verify-ref", "HEAD"];
	expect(await run(args, codex, (l) => out.push(l))).toBe(0);
	const f = join(codex, "plugins/demo/docs/a.md");
	writeFileSync(f, readFileSync(f, "utf8").replace("CODEX-ONLY line\n", ""));
	out.length = 0;
	expect(await run(args, codex, (l) => out.push(l))).toBe(1);
	expect(out.join("\n")).toContain("plugins/demo/docs/a.md:3: CODEX-ONLY line");
	expect(out.join("\n")).not.toContain("CODEX-TUNED");
});

test("the merge keeps a URL; --verify reports a wrongly converted one with the correct text", async () => {
	const f = join(codex, "plugins/demo/docs/a.md");
	expect(readFileSync(f, "utf8")).toContain("see https://code.claude.com/docs");
	writeFileSync(f, readFileSync(f, "utf8").replace("code.claude.com", "code.codex.com"));
	const out: string[] = [];
	const args = [...base(), "--plugin", "demo", "--verify", "--verify-ref", "HEAD"];
	expect(await run(args, codex, (l) => out.push(l))).toBe(1);
	expect(out.join("\n")).toContain("docs/a.md:9: https://code.codex.com/docs -> https://code.claude.com/docs");
	expect(out.join("\n")).toContain("scan: 1 altered conversion(s): demo=1");
});

test("addedLines reads any file name, whatever the user's git diff configuration", () => {
	const repo = join(root, "added");
	put(repo, "plugins/é a.md", "one\n");
	git(repo, "init", "-q", "-b", "main");
	git(repo, "add", "-A");
	git(repo, "commit", "-q", "-m", "one");
	put(repo, "plugins/é a.md", "one\n++ b/two\nthree\n");
	put(repo, "plugins/ü.md", "new\n");
	const source = new GitRepo(repo);
	for (const key of ["diff.noprefix", "diff.mnemonicPrefix"]) {
		git(repo, "config", key, "true");
		expect([...source.addedLines("HEAD", "plugins")]).toEqual([
			["plugins/é a.md", [{ line: 2, text: "++ b/two" }, { line: 3, text: "three" }]],
		]);
		git(repo, "config", "--unset", key);
	}
	expect(source.untracked("plugins")).toEqual(["plugins/ü.md"]);
});

test("a --plugin name that matches nothing, or is skipped, is an error, never an OK", async () => {
	for (const mode of [["--verify", "--verify-ref", "HEAD"], ["--apply"], []]) {
		await expect(run([...base(), "--plugin", "demo,typo", ...mode], codex, () => {})).rejects.toThrow("typo");
		await expect(run([...base(), "--plugin", "demo", "--skip", "demo", ...mode], codex, () => {})).rejects.toThrow("demo");
	}
});
