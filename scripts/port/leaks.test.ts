import { expect, test } from "bun:test";
import { findLeaks } from "./leaks";

test("only NEW lines are scanned, each Claude-only term is listed once", () => {
	const ours = "old CLAUDE.md line kept\n";
	const merged = "old CLAUDE.md line kept\nnew ~/.claude/x and fuse-ai-pilot:sniper\nClaude says hi\n";
	expect(findLeaks(ours, merged, "docs/a.md")).toEqual(["claude", "~/.claude", "fuse-*:"]);
});

test("mcp__ in skill frontmatter is a leak, in the body it is not", () => {
	const fm = "---\nname: s\nallowed-tools: mcp__x__y\n---\nbody mcp__ok\n";
	expect(findLeaks(null, fm, "skills/s/SKILL.md")).toEqual(["mcp__ frontmatter"]);
	expect(findLeaks(null, "text mcp__ok\n", "docs/a.md")).toEqual([]);
});

test("clean text has no leaks", () => {
	expect(findLeaks("a\n", "a\nAGENTS.md and $ai-pilot:sniper-check\n", "docs/a.md")).toEqual([]);
});
