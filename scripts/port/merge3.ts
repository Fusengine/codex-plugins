/**
 * 3-way text merge through `git merge-file -p --diff3`.
 * Temp files live in one per-process OS temp dir, removed on exit.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export interface MergeResult {
	content: string;
	conflicts: number;
}

let workDir: string | null = null;

function dir(): string {
	if (workDir) return workDir;
	const created = mkdtempSync(join(tmpdir(), "three-way-"));
	workDir = created;
	process.on("exit", () => rmSync(created, { recursive: true, force: true }));
	return created;
}

/**
 * Merge `theirs` into `ours` relative to `base`.
 * @returns merged text (with diff3 markers when `conflicts > 0`)
 * @throws Error when git itself fails
 */
export function merge3(base: string, ours: string, theirs: string): MergeResult {
	const d = dir();
	writeFileSync(join(d, "ours"), ours);
	writeFileSync(join(d, "base"), base);
	writeFileSync(join(d, "theirs"), theirs);
	const r = Bun.spawnSync(
		["git", "merge-file", "-p", "--diff3", "-L", "codex", "-L", "claude-base", "-L", "claude-head", "ours", "base", "theirs"],
		{ cwd: d },
	);
	if (r.exitCode === null || r.exitCode >= 128) {
		throw new Error(`git merge-file failed: ${r.stderr.toString().trim()}`);
	}
	const content = r.stdout.toString();
	const conflicts = r.exitCode === 0 ? 0 : (content.match(/^<<<<<<< /gm) ?? []).length;
	return { content, conflicts };
}
