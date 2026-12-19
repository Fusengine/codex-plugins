/**
 * Port-specific rewrites that the repo's scripts (scrub-rules, migrate) do not
 * cover but the Codex port applies: Claude home paths, qualified skill/agent
 * references and tool names. Run BEFORE `applyRules` (generic fallback).
 */
import { codexPluginName } from "./plugin-map";
import type { Catalog } from "./catalog";

type Rule = [RegExp, string];

const PATH_RULES: Rule[] = [
	[/\.claude-plugin\b/g, ".codex-plugin"],
	[/\.claude\b/g, ".codex"],
];

const TOOL_RULES: Rule[] = [
	[/(`Agent` calls?(?: each)?, each with a )`name`/g, "$1`task_name`"],
	[/one `Agent` call each with a `name`/g, "one `spawn_agent` call each"],
	[/`Agent` call/g, "`spawn_agent` call"],
	[/\bSendMessage\b/g, "send_message"],
	[/\bTaskStop\b/g, "interrupt_agent"],
];

const QUALIFIED = /(\/)?\bfuse-([a-z][a-z0-9-]*):([a-z][a-z0-9-]*)/g;

/** `fuse-x:name` -> `$x:skill` (skill), `name` (agent); a `/fuse-x:name` command reference -> `$x:skill` when that skill exists, else `name` in backticks (Codex has no custom prompts). */
export function rewriteQualified(text: string, catalog: Catalog): string {
	return text.replace(QUALIFIED, (whole, slash: string | undefined, plugin: string, id: string) => {
		const entry = catalog.get(`fuse-${plugin}`);
		if (!entry) return whole;
		if (slash) return entry.skills.has(id) ? `$${codexPluginName(entry.dir)}:${id}` : `\`${id}\``;
		if (entry.skills.has(id)) return `$${codexPluginName(entry.dir)}:${id}`;
		if (entry.agents.has(id)) return id;
		return `$${codexPluginName(entry.dir)}:${id}`;
	});
}

/** Apply path and tool-name rules, then qualified references. */
export function applyPortRules(text: string, catalog: Catalog): string {
	let out = text;
	for (const [pattern, replacement] of [...PATH_RULES, ...TOOL_RULES]) out = out.replace(pattern, replacement);
	return rewriteQualified(out, catalog);
}
