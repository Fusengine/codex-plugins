/**
 * toml-span.ts — replace one TOML table (header, body and its sub-tables) inside a text, wherever
 * it sits, using the multi-line-aware scanner so value content is never read as a header.
 */
import { ANY_TABLE_HEADER, BLANK_OR_COMMENT, bareHeaderPath, startsInsideValue } from "./toml-scan";

/**
 * Replace every section of table `path` (and its sub-tables) by `replacement`, placed where the
 * first section was. The blank/comment lines trailing a section belong to what follows and are
 * kept (so a managed-block END marker survives). Other tables are kept verbatim.
 *
 * @param src - TOML text
 * @param path - dotted table path without brackets, e.g. `mcp_servers.exa`
 * @param replacement - new TOML text for the table
 * @returns the new text, or `undefined` when no section of `path` exists in `src`
 */
export function replaceTables(src: string, path: string, replacement: string): string | undefined {
	const lines = src.split("\n");
	const inValue = startsInsideValue(lines);
	const owned: boolean[] = [];
	let inside = false;
	for (const [i, line] of lines.entries()) {
		const header = inValue[i] ? undefined : line.match(ANY_TABLE_HEADER)?.[1];
		if (header !== undefined) {
			const bare = bareHeaderPath(header);
			inside = bare === path || bare.startsWith(`${path}.`);
		}
		owned.push(inside);
	}
	const runEnds = lines.map((_, i) => i).filter((i) => owned[i] && (i === lines.length - 1 || !owned[i + 1]));
	for (const end of runEnds) {
		// trailing blank/comment lines of a section are not part of it
		for (let j = end; j >= 0 && owned[j] && !inValue[j] && BLANK_OR_COMMENT.test(lines[j] ?? ""); j--) owned[j] = false;
	}
	const first = owned.indexOf(true);
	if (first < 0) return undefined;
	const out: string[] = [];
	for (const [i, line] of lines.entries()) {
		if (i === first) out.push(replacement);
		if (!owned[i]) out.push(line);
	}
	return out.join("\n");
}
