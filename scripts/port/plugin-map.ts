/**
 * Plugin naming and path mapping between the Claude repo and the Codex repo.
 * Only the mappings the Codex port really applies live here.
 */
import type { Category } from "./interfaces/port.types";

const RENAMES: Readonly<Record<string, string>> = {
	"claude-rules": "codex-rules",
	"fuse-lessons": "lessons",
};

/** Plugins being created by other agents: skipped unless `--skip` overrides. */
export const DEFAULT_SKIP: readonly string[] = ["science-expert", "marketing-expert", "motion-expert"];

/** Owner-accepted baseline: reported, never applied automatically. */
export const REVIEW_ONLY: readonly string[] = ["ai-pilot", "design-expert"];

/** Codex folder name of a Claude plugin folder. */
export function codexPluginName(claude: string): string {
	return RENAMES[claude] ?? claude;
}

/** Claude folder name of a Codex plugin folder. */
export function claudePluginName(codex: string): string {
	for (const [claude, mapped] of Object.entries(RENAMES)) if (mapped === codex) return claude;
	return codex;
}

/** Category of a file, from its path relative to the plugin folder. */
export function categorize(rel: string): Category {
	if (rel.startsWith(".claude-plugin/") || rel.startsWith(".codex-plugin/")) return "manifest";
	if (rel.startsWith(".cartographer/")) return "cartographer";
	if (rel.startsWith("agents/") && rel.endsWith(".md")) return "agent";
	if (rel.startsWith("commands/")) return "command";
	if (rel === "hooks/hooks.json") return "hook-config";
	return "file";
}

/** Path of a Claude file inside the Codex plugin folder. */
export function codexRelPath(rel: string): string {
	if (rel.startsWith(".claude-plugin/")) return `.codex-plugin/${rel.slice(".claude-plugin/".length)}`;
	if (rel === "templates/CLAUDE.md.template") return "templates/AGENTS.md.template";
	if (rel.startsWith("agents/") && rel.endsWith(".md")) return `${rel.slice(0, -3)}.toml`;
	return rel;
}

/** Inverse of {@link codexRelPath}; used by `--verify` to find the Claude twin. */
export function claudeRelPath(rel: string): string {
	if (rel.startsWith(".codex-plugin/")) return `.claude-plugin/${rel.slice(".codex-plugin/".length)}`;
	if (rel === "templates/AGENTS.md.template") return "templates/CLAUDE.md.template";
	if (rel.startsWith("agents/") && rel.endsWith(".toml")) return `${rel.slice(0, -5)}.md`;
	return rel;
}
