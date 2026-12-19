/** Plan of one file: converts the three sides, decides, builds the write. */
import type { Catalog } from "./catalog";
import type { CodexFile } from "./codex-fs";
import { isBinary } from "./codex-fs";
import { convertText } from "./convert";
import { decide } from "./decide";
import { findLeaks } from "./leaks";
import type { TreeEntry } from "./git-source";
import type { FileEntry, LineDelta, PlannedConflict, PlannedWrite } from "./interfaces/port.types";
import { categorize, codexRelPath } from "./plugin-map";
import { claudeOnlyLineCount, codexOnlyLineCount } from "./verify";

export interface FileInput {
	rel: string;
	codexRoot: string;
	base: TreeEntry | undefined;
	head: TreeEntry | undefined;
	baseBuf: Buffer | undefined;
	headBuf: Buffer | undefined;
	ours: CodexFile | null;
	delta: LineDelta | undefined;
	catalog: Catalog;
}

export interface FileOutcome {
	entry: FileEntry;
	write?: PlannedWrite;
	conflict?: PlannedConflict;
	deletePath?: string;
	codexOnly: number;
	claudeOnly: number;
}

const kind = (i: FileInput): string => (!i.base ? "added" : !i.head ? "deleted" : "modified");

/** Entry of a listed-only category (agents, commands, hooks.json, manifests, cartographer). */
function listed(i: FileInput, codexPath: string, category: FileEntry["category"]): FileOutcome {
	const same = i.base && i.head && i.base.sha === i.head.sha;
	const entry: FileEntry = {
		claudePath: i.rel,
		codexPath,
		category,
		status: same ? "unchanged" : "listed",
		detail: same ? undefined : `${kind(i)}${i.ours ? "" : ", absent in codex"}`,
		delta: i.delta,
	};
	return { entry, codexOnly: 0, claudeOnly: 0 };
}

function toText(buf: Buffer | undefined): string | null {
	return buf ? buf.toString("utf8") : null;
}

function executableMode(i: FileInput): string {
	if (i.ours && i.base?.mode === i.head?.mode) return i.ours.mode;
	return i.head?.mode === "100755" ? "100755" : "100644";
}

/** Binary files are never merged; a byte-identical upstream deletion is a safe delete. */
function planBinary(i: FileInput, base: FileEntry, codexPath: string, unchanged: boolean): FileOutcome {
	if (unchanged) return { entry: base, codexOnly: 0, claudeOnly: 0 };
	const safe = !i.head && i.baseBuf && i.ours?.content.equals(i.baseBuf);
	if (safe) {
		const entry: FileEntry = { ...base, status: "deleted-upstream", detail: "safe-delete" };
		return { entry, deletePath: codexPath, codexOnly: 0, claudeOnly: 0 };
	}
	return { entry: { ...base, status: "binary", detail: kind(i) }, codexOnly: 0, claudeOnly: 0 };
}

/** Plan one file of a plugin. */
export function planFile(i: FileInput): FileOutcome {
	const category = categorize(i.rel);
	const codexPath = codexRelPath(i.rel);
	if (category !== "file") return listed(i, codexPath, category);
	const unchanged = i.base && i.head && i.base.sha === i.head.sha;
	const binary = [i.baseBuf, i.headBuf, i.ours?.content].some((b) => b && isBinary(b));
	const base: FileEntry = { claudePath: i.rel, codexPath, category, status: "unchanged", delta: i.delta };
	if (binary) return planBinary(i, base, codexPath, Boolean(unchanged));
	const oursText = i.ours ? i.ours.content.toString("utf8") : null;
	const quote = oursText !== null && /^description:\s*"/m.test(oursText.slice(0, 2000));
	const conv = (b: Buffer | undefined): string | null =>
		toText(b) === null ? null : convertText(toText(b) as string, i.rel, i.catalog, { quoteDescription: quote });
	const baseText = conv(i.baseBuf);
	const headText = unchanged ? baseText : conv(i.headBuf);
	const d = decide(baseText, headText, oursText);
	const counts =
		oursText !== null && baseText !== null
			? { codexOnly: codexOnlyLineCount(baseText, oursText), claudeOnly: claudeOnlyLineCount(baseText, oursText) }
			: { codexOnly: 0, claudeOnly: 0 };
	const entry: FileEntry = { ...base, status: d.status, detail: d.detail, conflicts: d.conflicts };
	const out: FileOutcome = { entry, ...counts };
	if (d.status === "clean" || d.status === "new") {
		const leaks = findLeaks(oursText, d.merged ?? "", i.rel, toText(i.headBuf) ?? undefined);
		if (leaks.length > 0) entry.leaks = leaks;
		const content = Buffer.from(d.merged ?? "", "utf8");
		out.write = { codexPath, content, mode: executableMode(i), kind: d.status };
	} else if (d.status === "conflict") out.conflict = { codexPath, content: d.merged ?? "" };
	else if (d.status === "deleted-upstream" && d.detail === "safe-delete") out.deletePath = codexPath;
	return out;
}
