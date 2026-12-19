/** Claude-only terms and wrong conversions that a merge would put in the Codex text. */
import { applyRules } from "../lib/scrub-rules";
import { applyPortRules } from "./convert-rules";
import { maskProtected, protectedSpans } from "./protect";

const TERMS: [string, RegExp][] = [
	["claude", /claude/i],
	["~/.claude", /~\/\.claude|\.claude\//],
	["fuse-*:", /\bfuse-[a-z][a-z0-9-]*:[a-z]/],
];

export interface Altered {
	line: number;
	/** Wrong text found in the Codex line. */
	bad: string;
	/** Text that the Claude source has (and Codex must keep). */
	good: string;
}

function frontmatter(text: string): string {
	const m = text.match(/^---\n([\s\S]*?)\n---/);
	return m?.[1] ?? "";
}

/** What a naive (unprotected) conversion would turn a span into. */
function naive(span: string): string {
	return applyRules(applyPortRules(span, new Map())).content;
}

/**
 * Codex lines that contain the naive conversion of a protected span (URL,
 * domain, package, model id, env var, "Claude models"...) found in the Claude
 * source of the same file: a conversion that must not have happened.
 */
export function findAltered(claudeText: string, codex: { line: number; text: string }[]): Altered[] {
	const pairs = [...new Set(protectedSpans(claudeText))]
		.map((good) => ({ good, bad: naive(good) }))
		.filter((p) => p.bad !== p.good);
	const out: Altered[] = [];
	for (const l of codex) {
		for (const p of pairs) if (l.text.includes(p.bad) && !l.text.includes(p.good)) out.push({ line: l.line, ...p });
	}
	return out;
}

/**
 * Leaked terms found in the lines of `merged` that are not in `ours`
 * (so Codex wording that already existed is never reported). With
 * `claudeText`, wrong conversions of protected spans are reported too.
 */
export function findLeaks(ours: string | null, merged: string, rel: string, claudeText?: string): string[] {
	const known = new Set((ours ?? "").split("\n"));
	const added = merged.split("\n").filter((l) => !known.has(l));
	const text = maskProtected(added.join("\n")).masked;
	const found = TERMS.filter(([, re]) => re.test(text)).map(([name]) => name);
	const fmLeak = frontmatter(merged).split("\n").some((l) => !known.has(l) && l.includes("mcp__"));
	if (rel.endsWith("SKILL.md") && fmLeak) found.push("mcp__ frontmatter");
	if (claudeText) {
		const lines = added.map((t, i) => ({ line: i + 1, text: t }));
		for (const a of findAltered(claudeText, lines)) found.push(`altered: ${a.bad} -> ${a.good}`);
	}
	return found;
}
