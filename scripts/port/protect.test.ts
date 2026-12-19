import { expect, test } from "bun:test";
import { buildCatalog } from "./catalog";
import { convertText } from "./convert";
import { findAltered } from "./leaks";
import { protectedSpans } from "./protect";

const catalog = buildCatalog([], {});
const conv = (s: string): string => convertText(s, "docs/a.md", catalog);

test("URLs, domains, packages, model ids and repo paths are never converted", () => {
	const keep = [
		"https://code.claude.com/docs/en/hooks",
		"see claude.ai and docs.claude.com today",
		"npm i @anthropic-ai/claude-agent-sdk",
		"model claude-sonnet-4-5 or us.anthropic.claude-opus-4 or claude-mythos-5-2",
		"clone anthropics/claude-code and anthropics/skills",
		"the ANTHROPIC_API_KEY and CLAUDE_CODE_OAUTH_TOKEN variables",
	];
	for (const s of keep) expect(conv(s)).toBe(s);
});

test("Claude as a model or vendor stays", () => {
	for (const s of ["current Claude models", "the Claude API", "Claude Opus 5 and Claude Sonnet", "Claude 4.5 by Anthropic", "Claude Mythos 5.2"]) {
		expect(conv(s)).toBe(s);
	}
});

test("harness-specific terms are still converted", () => {
	expect(conv("Claude Code reads CLAUDE.md in ~/.claude via ${CLAUDE_PLUGIN_ROOT}")).toBe(
		"Codex CLI reads AGENTS.md in ~/.codex via ${PLUGIN_ROOT}",
	);
	expect(conv("https://github.com/Fusengine/claude-plugins/tree/main")).toBe("https://github.com/Fusengine/codex-plugins/tree/main");
	expect(conv("ask Claude to run it")).toBe("ask Codex to run it");
});

test("protectedSpans lists what must not change", () => {
	expect(protectedSpans("a https://x.claude.com/p b claude-sonnet-4 c")).toEqual(["https://x.claude.com/p", "claude-sonnet-4"]);
});

test("findAltered reports a wrong conversion with the correct text", () => {
	const claude = "see https://code.claude.com/docs and the current Claude models\n";
	const codex = [
		{ line: 7, text: "see https://code.codex.com/docs here" },
		{ line: 9, text: "the current Codex models" },
		{ line: 11, text: "nothing wrong" },
	];
	const found = findAltered(claude, codex);
	expect(found).toEqual([
		{ line: 7, bad: "https://code.codex.com/docs", good: "https://code.claude.com/docs" },
		{ line: 9, bad: "Codex models", good: "Claude models" },
	]);
});
