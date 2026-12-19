/** Shared types of the Claude -> Codex 3-way port tool. */

export type Status =
	| "unchanged"
	| "already-present"
	| "clean"
	| "conflict"
	| "new"
	| "added-both"
	| "deleted-upstream"
	| "missing-in-codex"
	| "binary"
	| "listed";

/** Files of every category but `file` are only listed, never merged. */
export type Category = "file" | "agent" | "command" | "hook-config" | "manifest" | "cartographer";

export interface LineDelta {
	added: number;
	removed: number;
}

export interface FileEntry {
	claudePath: string;
	codexPath: string;
	category: Category;
	status: Status;
	/** Sub-kind: `safe-delete`, `review`, `absent`, `identical-to-ours`, ... */
	detail?: string;
	conflicts?: number;
	/** Claude-only terms the merged text would introduce (clean/new). */
	leaks?: string[];
	/** Raw Claude delta (base -> head) line counts. */
	delta?: LineDelta;
}

/** Payload an `--apply` may write; kept out of the JSON report. */
export interface PlannedWrite {
	codexPath: string;
	content: Buffer;
	mode: string;
	kind: "clean" | "new";
}

export interface PlannedConflict {
	codexPath: string;
	content: string;
}

export interface PluginPlan {
	claudeName: string;
	codexName: string;
	missingInCodex: boolean;
	entries: FileEntry[];
	writes: PlannedWrite[];
	conflictFiles: PlannedConflict[];
	deletes: string[];
	/** Codex-only lines (in ours, absent from converted base) of files with a Claude twin. */
	codexOnlyLines: number;
	/** Lines of Codex files that have no Claude twin at all. */
	codexOnlyFileLines: number;
	/** Converted base lines missing from Codex (with `codexOnlyLines`: the base fit distance). */
	claudeOnlyLines: number;
	/** Never applied automatically (owner-accepted baseline). */
	reviewOnly: boolean;
}

export interface PluginSummary {
	claudeName: string;
	codexName: string;
	missingInCodex: boolean;
	reviewOnly: boolean;
	codexOnlyFileLines: number;
	claudeOnlyLines: number;
	counts: Partial<Record<Status, number>>;
	files: number;
	/** Files with a non-empty Claude delta that exist in Codex. */
	mergeable: number;
	conflictRate: number;
	codexOnlyLines: number;
}

export interface BaseComparison {
	base: string;
	conflict: number;
	clean: number;
	conflictRate: number;
	/** codexOnlyLines + claudeOnlyLines: lower = the base fits the Codex text better. */
	distance: number;
}

export interface Options {
	source: string;
	repo: string;
	base: string;
	head: string;
	plugins: string[];
	skip: string[];
	apply: boolean;
	deleteSafe: boolean;
	conflictsDir: string | null;
	json: string | null;
	md: string | null;
	verify: boolean;
	verifyRef: string;
	/** `auto`, `off` or an explicit list of Claude refs. */
	compare: "auto" | "off" | string[];
	/** `--apply` may touch review-only plugins only with this flag. */
	allowReviewOnly: boolean;
}

/** One Codex-only line that disappeared from the working tree. */
export interface LostLine {
	file: string;
	line: number;
	text: string;
}
