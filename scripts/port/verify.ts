/**
 * `--verify`: prove no Codex-only line was lost. A Codex-only line is a
 * non-blank line of the Codex file at a ref that is absent from the converted
 * Claude base.
 */
import type { LostLine } from "./interfaces/port.types";

function lineSet(text: string | null): Set<string> {
	const out = new Set<string>();
	for (const l of (text ?? "").split("\n")) if (l.trim() !== "") out.add(l.trimEnd());
	return out;
}

function codexOnly(base: string | null, ref: string): { line: number; text: string }[] {
	const known = lineSet(base);
	const out: { line: number; text: string }[] = [];
	ref.split("\n").forEach((raw, i) => {
		const text = raw.trimEnd();
		if (text.trim() !== "" && !known.has(text)) out.push({ line: i + 1, text });
	});
	return out;
}

/** Number of Codex-only lines of one file. */
export function codexOnlyLineCount(base: string | null, ours: string): number {
	return codexOnly(base, ours).length;
}

/** Number of converted-Claude lines of `base` that are missing from `ours`. */
export function claudeOnlyLineCount(base: string, ours: string): number {
	const have = lineSet(ours);
	let n = 0;
	for (const l of lineSet(base)) if (!have.has(l)) n++;
	return n;
}

/**
 * Codex-only lines of `ref` that are not in `working` (null = file removed).
 * @param file - label used in the report
 */
export function findLostLines(file: string, base: string | null, ref: string, working: string | null): LostLine[] {
	const kept = lineSet(working);
	return codexOnly(base, ref)
		.filter((l) => !kept.has(l.text))
		.map((l) => ({ file, line: l.line, text: l.text }));
}
