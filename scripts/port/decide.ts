/** Status decision for one text file, from its three converted sides. */
import { merge3 } from "./merge3";
import type { Status } from "./interfaces/port.types";

export interface Decision {
	status: Status;
	detail?: string;
	/** Merged text for `clean`/`new`; marker text for `conflict`. */
	merged?: string;
	conflicts?: number;
}

/**
 * @param base - converted Claude text at the base commit (null = absent)
 * @param theirs - converted Claude text at head (null = absent)
 * @param ours - Codex text (null = absent)
 */
export function decide(base: string | null, theirs: string | null, ours: string | null): Decision {
	if (base === null && theirs === null) return { status: "unchanged" };
	if (base === null) return decideAdded(theirs as string, ours);
	if (theirs === null) return decideDeleted(base, ours);
	if (base === theirs) return { status: "unchanged" };
	if (ours === null) return { status: "missing-in-codex" };
	if (ours === theirs) return { status: "already-present" };
	if (ours === base) return { status: "clean", merged: theirs, detail: "codex-untouched" };
	const r = merge3(base, ours, theirs);
	if (r.conflicts > 0) return { status: "conflict", merged: r.content, conflicts: r.conflicts };
	return r.content === ours ? { status: "already-present", detail: "merge-noop" } : { status: "clean", merged: r.content };
}

function decideAdded(theirs: string, ours: string | null): Decision {
	if (ours === null) return { status: "new", merged: theirs };
	return ours === theirs ? { status: "already-present" } : { status: "added-both" };
}

function decideDeleted(base: string, ours: string | null): Decision {
	if (ours === null) return { status: "deleted-upstream", detail: "absent" };
	return { status: "deleted-upstream", detail: ours === base ? "safe-delete" : "review" };
}
