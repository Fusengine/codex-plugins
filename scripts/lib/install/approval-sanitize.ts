/**
 * approval-sanitize.ts — remove `approval_policy = "untrusted"` from a config.toml text.
 * Codex 0.179 refuses to load a config holding it ("no longer supported; remove this setting"),
 * and the installer itself runs the Codex CLI, so the value must go before anything else.
 *
 * Only real keys are removed (root, `[profiles.*]`, project tables, dotted keys): the line
 * scanner skips multi-line string and array content, comments never match, and
 * `trust_level = "untrusted"` is another key that stays valid and is never touched.
 */
import { parse } from "smol-toml";
import { startsInsideValue } from "./toml-scan";

const UNTRUSTED_LINE = /^\s*(?:(?:[\w-]+|"[^"]*"|'[^']*')\s*\.\s*)*(["']?)approval_policy\1\s*=\s*(?:"untrusted"|'untrusted')\s*(?:#.*)?\s*$/;

/** Result of {@link removeUntrustedApproval}. */
export interface ApprovalCleanResult {
	text: string;
	/** Lines removed. */
	removed: number;
	/** `untrusted` values still present (e.g. inside an inline table) that a line removal cannot reach. */
	remaining: number;
}

/** Counts `approval_policy = "untrusted"` values anywhere in a parsed TOML tree. */
function countUntrusted(node: unknown): number {
	if (Array.isArray(node)) return node.reduce<number>((sum, item) => sum + countUntrusted(item), 0);
	if (node === null || typeof node !== "object") return 0;
	return Object.entries(node).reduce((sum, [key, value]) => sum + (key === "approval_policy" && value === "untrusted" ? 1 : countUntrusted(value)), 0);
}

/**
 * Remove every `approval_policy = "untrusted"` key line from `src`.
 *
 * @param src - config.toml text
 * @returns the cleaned text, the number of removed lines, and the number of values left
 */
export function removeUntrustedApproval(src: string): ApprovalCleanResult {
	const lines = src.split("\n");
	const inValue = startsInsideValue(lines);
	const kept = lines.filter((line, i) => inValue[i] || !UNTRUSTED_LINE.test(line));
	const text = kept.join("\n");
	let remaining = 0;
	try {
		remaining = countUntrusted(parse(text));
	} catch {
		remaining = 0; // unparsable input: nothing reliable to report
	}
	return { text, removed: lines.length - kept.length, remaining };
}
