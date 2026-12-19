/**
 * Spans of Claude text that must never be converted to Codex wording: URLs,
 * domains, package names, model ids, third-party repo paths, environment
 * variables and "Claude"/"Anthropic" used as a model or vendor name.
 * Harness terms (CLAUDE.md, ~/.claude, Claude Code, CLAUDE_PLUGIN_ROOT,
 * the first-party Fusengine/claude-plugins repo) are NOT protected.
 */

const VENDOR_WORDS = "models?|API|Opus|Sonnet|Haiku|Fable|Mythos|Agent SDK|Messages|Developer|Console|Platform|Desktop|apps?|\\d[\\d.]*";
const PORTED_ENV = "PLUGIN_ROOT|PLUGIN_DATA|PROJECT_DIR|HOME";

const SPAN = new RegExp(
	[
		String.raw`https?:\/\/[^\s)>\]` + "`" + String.raw`"'<]+`,
		String.raw`@anthropic-ai\/[\w.-]+|@[\w-]+\/claude[\w.-]*`,
		String.raw`(?:[\w-]+\.)?anthropic\.claude-[\w.:-]+|\bclaude-(?:opus|sonnet|haiku|fable|mythos|instant|\d)[\w.-]*`,
		String.raw`\banthropics?\/[\w.-]+`,
		String.raw`\b(?:[\w-]+\.)*(?:claude|anthropic)\.(?:com|ai)\b`,
		String.raw`\bCLAUDE_(?!(?:${PORTED_ENV})\b)[A-Z0-9_]+\b`,
		String.raw`\bClaude (?:${VENDOR_WORDS})`,
	].join("|"),
	"g",
);

const FIRST_PARTY = /Fusengine\/claude-plugins/i;

function spansOf(text: string): RegExpMatchArray[] {
	return [...text.matchAll(SPAN)].filter((m) => !FIRST_PARTY.test(m[0]));
}

/** Protected spans of a text, in order of appearance. */
export function protectedSpans(text: string): string[] {
	return spansOf(text).map((m) => m[0]);
}

/** Replace every protected span by an inert placeholder; `restore` puts them back. */
export function maskProtected(text: string): { masked: string; restore: (s: string) => string } {
	const spans: string[] = [];
	const hit = new Set(spansOf(text).map((m) => m.index));
	const masked = text.replace(SPAN, (m, offset: number) => {
		if (!hit.has(offset)) return m;
		spans.push(m);
		return `\uE000${spans.length - 1}\uE001`;
	});
	return { masked, restore: (s) => s.replace(/\uE000(\d+)\uE001/g, (_, i: string) => spans[Number(i)] ?? "") };
}
