/**
 * `--apply`: writes only `clean` and `new` files, never conflicts, deletes
 * `safe-delete` files only with `--delete-safe`. Conflict files with markers
 * go to `--conflicts-dir`, which must be outside the repo.
 */
import { chmodSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import type { PluginPlan } from "./interfaces/port.types";

export interface ApplyResult {
	plugin: string;
	written: string[];
	deleted: string[];
	conflictFiles: string[];
	skipped: string | null;
}

export interface ApplyOptions {
	repo: string;
	deleteSafe: boolean;
	conflictsDir: string | null;
	allowReviewOnly: boolean;
	/** false = only conflict files (outside the repo) may be written. */
	apply: boolean;
}

function inside(parent: string, child: string): boolean {
	const rel = relative(resolve(parent), resolve(child));
	return rel === "" || (!rel.startsWith("..") && !rel.startsWith("/"));
}

function put(path: string, content: Buffer | string, mode?: string): void {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, content);
	if (mode) chmodSync(path, mode === "100755" ? 0o755 : 0o644);
}

/** Apply one plugin plan. Returns what was written; never throws on a skipped plugin. */
export function applyPlan(plan: PluginPlan, o: ApplyOptions): ApplyResult {
	const result: ApplyResult = { plugin: plan.codexName, written: [], deleted: [], conflictFiles: [], skipped: null };
	if (o.conflictsDir) {
		if (inside(o.repo, o.conflictsDir)) throw new Error(`--conflicts-dir must be outside the repo: ${o.conflictsDir}`);
		for (const c of plan.conflictFiles) {
			put(join(o.conflictsDir, plan.codexName, c.codexPath), c.content);
			result.conflictFiles.push(c.codexPath);
		}
	}
	if (!o.apply) return result;
	if (plan.reviewOnly && !o.allowReviewOnly) {
		result.skipped = "review-only plugin: nothing written";
		return result;
	}
	const root = join(o.repo, "plugins", plan.codexName);
	for (const w of plan.writes) {
		put(join(root, w.codexPath), w.content, w.mode);
		result.written.push(w.codexPath);
	}
	if (o.deleteSafe) {
		for (const d of plan.deletes) {
			rmSync(join(root, d), { force: true });
			result.deleted.push(d);
		}
	}
	return result;
}
