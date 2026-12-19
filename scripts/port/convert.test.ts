import { expect, test } from "bun:test";
import { buildCatalog } from "./catalog";
import { convertText } from "./convert";
import { codexRelPath, categorize, codexPluginName, claudePluginName } from "./plugin-map";

const catalog = buildCatalog(
	[
		"plugins/ai-pilot/skills/sniper-check/SKILL.md",
		"plugins/ai-pilot/agents/sniper.md",
		"plugins/ai-pilot/agents/commit.md",
		"plugins/commit-pro/skills/git-flow/SKILL.md",
		"plugins/commit-pro/commands/commit.md",
	],
	{ "ai-pilot": "fuse-ai-pilot", "commit-pro": "fuse-commit-pro" },
);

test("plugin name map", () => {
	expect(codexPluginName("claude-rules")).toBe("codex-rules");
	expect(codexPluginName("fuse-lessons")).toBe("lessons");
	expect(codexPluginName("seo")).toBe("seo");
	expect(claudePluginName("codex-rules")).toBe("claude-rules");
	expect(claudePluginName("lessons")).toBe("fuse-lessons");
});

test("categories and path mapping", () => {
	expect(categorize(".claude-plugin/plugin.json")).toBe("manifest");
	expect(categorize("agents/x.md")).toBe("agent");
	expect(categorize("commands/x.md")).toBe("command");
	expect(categorize("hooks/hooks.json")).toBe("hook-config");
	expect(categorize(".cartographer/index.md")).toBe("cartographer");
	expect(categorize("skills/a/SKILL.md")).toBe("file");
	expect(codexRelPath(".claude-plugin/plugin.json")).toBe(".codex-plugin/plugin.json");
	expect(codexRelPath("templates/CLAUDE.md.template")).toBe("templates/AGENTS.md.template");
	expect(codexRelPath("agents/x.md")).toBe("agents/x.toml");
});

test("skill frontmatter is reduced to name and description", () => {
	const src = '---\nname: s\ndescription: "Use when X."\nuser-invocable: false\nreferences: a.md\n---\n\nbody\n';
	const out = convertText(src, "skills/s/SKILL.md", catalog);
	expect(out).toBe("---\nname: s\ndescription: Use when X.\n---\n\nbody\n");
});

test("Claude paths and terms become Codex ones", () => {
	const out = convertText("see CLAUDE.md and ~/.claude/x and ${CLAUDE_PLUGIN_ROOT}/a, .claude-plugin", "a.md", catalog);
	expect(out).toBe("see AGENTS.md and ~/.codex/x and ${PLUGIN_ROOT}/a, .codex-plugin");
});

test("qualified skill and agent references", () => {
	const out = convertText(
		"run **fuse-ai-pilot:sniper** then fuse-ai-pilot:sniper-check and /fuse-commit-pro:commit, fuse-commit-pro:git-flow",
		"a.md",
		catalog,
	);
	expect(out).toBe("run **sniper** then $ai-pilot:sniper-check and /prompts:commit, $commit-pro:git-flow");
});

test("tool names", () => {
	const out = convertText("one `Agent` call each with a `name`; SendMessage then TaskStop", "a.md", catalog);
	expect(out).toBe("one `spawn_agent` call each; send_message then interrupt_agent");
});
