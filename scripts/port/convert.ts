/**
 * Claude -> Codex text conversion used before every 3-way merge, so that
 * conversion noise never becomes a conflict. Reuses the repo's own pieces:
 * the skill frontmatter reduction of `scripts/lib/skills.ts` (name +
 * description only), `parseFrontmatter` of `scripts/lib/yaml.ts` and the generic `applyRules` of `scripts/lib/scrub-rules.ts`.
 */
import { applyRules } from "../lib/scrub-rules";
import { parseFrontmatter } from "../lib/yaml";
import { applyPortRules } from "./convert-rules";
import { maskProtected } from "./protect";
import type { Catalog } from "./catalog";

export interface ConvertOptions {
	/** Emit `description: "..."` (match a Codex file that quotes it). */
	quoteDescription?: boolean;
}

const SKIP_RULES = new Set(["robots-saas.txt"]);

function isSkillFile(rel: string): boolean {
	return /(^|\/)skills\/[^/]+\/SKILL\.md$/.test(rel);
}

/** Same reduction as `migrateSingleSkill`: keep `name` and `description`. */
function reduceSkillFrontmatter(src: string, quote: boolean): string {
	if (!src.startsWith("---")) return src;
	const fm = parseFrontmatter(src);
	if (Object.keys(fm.data).length === 0) return src;
	const join = (v: string | string[] | undefined): string => (Array.isArray(v) ? v.join(", ") : (v ?? ""));
	const description = join(fm.data.description).replace(/\n+/g, " ").trim();
	// parseFrontmatter keeps the escapes of a quoted source: only bare quotes need one.
	const shown = quote ? `"${description.replace(/(?<!\\)"/g, '\\"')}"` : description;
	const head = `name: ${join(fm.data.name)}\ndescription: ${shown}`;
	return `---\n${head}\n---\n${fm.body}`;
}

/**
 * Convert Claude text to its Codex form.
 * @param text - Claude file content
 * @param rel - path relative to the plugin folder (Claude layout)
 */
export function convertText(text: string, rel: string, catalog: Catalog, opts: ConvertOptions = {}): string {
	if (SKIP_RULES.has(rel.split("/").pop() ?? "")) return text;
	const reduced = isSkillFile(rel) ? reduceSkillFrontmatter(text, opts.quoteDescription === true) : text;
	const { masked, restore } = maskProtected(reduced);
	return restore(applyRules(applyPortRules(masked, catalog)).content);
}
